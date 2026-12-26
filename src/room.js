let room = null;
const RECOVERY_GRACE = 15000;
const SILENT_AFTER = 6500;
const HANDSHAKE_TIMEOUT = 15000;

async function withTimeout(task, timeout) {
    let timer;
    try {
        return await Promise.race([task, new Promise((_, reject) => {
            timer = setTimeout(() => reject(new Error('Spotify timed out')), timeout);
        })]);
    } finally {
        clearTimeout(timer);
    }
}

function live(link) {
    return !!link && room === link.owner && room.links.has(link);
}

function ready(link) {
    return live(link) && link.approved && !link.recovering && link.channel?.readyState === 'open';
}

function hostLink() {
    return room && !room.host ? room.links.values().next().value : null;
}

function hasListeners() {
    return room && [...room.links].some(ready);
}

function newRoom(host) {
    leave();
    const owner = {
        host, links: new Set(), timers: createTimerRegistry(), serial: 0,
        name: spotifyName || (host ? 'Host' : 'Guest'), invite: null,
        revision: 0, queue: null, progress: null, queuedEdits: 0, queueTail: Promise.resolve(),
        queuedControls: 0, controlTail: Promise.resolve(), changingTrack: null
    };
    room = owner;
    owner.heartbeat = setInterval(() => {
        if (room !== owner) return;
        for (const link of owner.links) {
            if (!link.approved) continue;
            if (now() - link.lastRx > SILENT_AFTER) recover(link);
            if (!host && now() - link.lastProbe >= PROBE_INTERVAL - 50) {
                link.lastProbe = now();
                probe(link);
            }
        }
        if (host && room === owner) {
            if (hasListeners()) syncHost();
            refreshQueue();
        }
        if ($('spotify-p2p-panel').classList.contains('open')) refreshVolume();
    }, HEARTBEAT_INTERVAL);
    // Spicetify's onprogress only fires during playback. Sample paused seeks too.
    owner.pausedPoll = setInterval(() => {
        if (room === owner && hasListeners() && Spicetify.Player.data?.item && !Spicetify.Player.isPlaying()) onProgress();
    }, 150);
    if (host) {
        view('host');
        refreshQueue();
    }
    return owner;
}

function newLink(friend, id = createSessionId()) {
    const link = {
        owner: room, serial: ++room.serial, friend,
        id, timers: createTimerRegistry(),
        opened: false, approved: false, verified: !friend, recovering: false,
        profile: null, rtt: null, drift: null, samples: [], probes: new Map(),
        seq: 0, lastRx: now(), lastProbe: 0,
        recent: new Map(), windowStart: now(), messageCount: 0
    };
    room.links.add(link);
    return link;
}

function release(link) {
    // Invalidate before close. PeerJS can emit synchronously during destroy.
    const owner = link.owner;
    if (!owner.links.delete(link)) return;
    link.timers.clearAll();
    link.pending = null;
    try { link.connection?.close(); } finally { disposeUnusedPeer(owner, link.peer); }
}

function endRoom() {
    const owner = room;
    if (!owner) return;
    room = null;
    clearInterval(owner.heartbeat);
    clearInterval(owner.pausedPoll);
    owner.timers.clearAll();
    stopInviting(owner);
    for (const link of owner.links) release(link);
}

function leave() {
    endRoom();
    if ($('home')) resetPanel();
}

function failLink(link, reason) {
    if (!live(link)) return;
    const owner = room;
    release(link);
    if (owner.host) {
        if (link.approved) updateListeners();
        renderRoom();
        $('host-note').textContent = reason;
    } else if (link.opened) {
        endRoom();
        resetPanel();
        view('session');
        $('connection-label2').textContent = reason;
        $('session-reconnect').onclick = () => {
            leave();
            if (link.friend && prefs.friends.includes(link.friend)) startQuick(null, link.friend, false);
            else $('pin').focus();
        };
        $('session-reconnect').textContent = link.friend ? 'Rejoin saved friend' : 'Reconnect';
        visible('session-reconnect', true);
    } else {
        leave();
        $('quick-status').textContent = reason;
    }
    toast(reason, 'warning');
}

function disconnect(link) {
    failLink(link, room?.host ? (link.profile?.name || 'Guest') + ' disconnected.' : 'Disconnected from host.');
}

function recover(link) {
    if (!live(link) || !link.opened || link.recovering) return;
    link.recovering = true;
    link.pending = null;
    link.lastDelta = null;
    link.requested = null;
    link.rtt = link.drift = null;
    link.samples = [];
    link.probes.clear();
    link.timers.schedule('recovery', RECOVERY_GRACE, () => failLink(link, 'Connection lost. Rejoin to resume.'));
    renderRoom();
}

function restored(link) {
    if (!live(link) || !link.recovering) return;
    link.recovering = false;
    link.lastRx = now();
    link.timers.clear('recovery');
    renderRoom();
    if (!link.approved) return;
    if (room.host) {
        syncHost(link, true);
        refreshQueue(link);
        updateListeners();
    } else {
        room.progress = null;
        probe(link);
        manualSync();
    }
}

function observeConnection(link, pc) {
    if (!pc) return;
    const changed = () => {
        if (!live(link)) return;
        if (['closed', 'failed'].includes(pc.connectionState) || ['failed', 'closed'].includes(pc.iceConnectionState)) {
            failLink(link, 'Direct connection failed. Rejoin to resume.');
        } else if (pc.connectionState === 'disconnected' || pc.iceConnectionState === 'disconnected') {
            link.transportDown = true;
            recover(link);
        } else if (pc.connectionState === 'connected' || ['completed', 'connected'].includes(pc.iceConnectionState)) {
            link.transportDown = false;
            restored(link);
        }
    };
    pc.addEventListener('connectionstatechange', changed);
    pc.addEventListener('iceconnectionstatechange', changed);
}

function send(link, payload) {
    if (!live(link) || link.channel?.readyState !== 'open') return false;
    if (link.recovering && !['ping', 'pong'].includes(payload.type)) return false;
    const raw = JSON.stringify(createPeerMessage(payload, link.id));
    if (raw.length > MAX_DATA_MESSAGE_LENGTH || link.channel.bufferedAmount > 256 * 1024) return false;
    try {
        link.channel.send(raw);
        return true;
    } catch {
        recover(link);
        return false;
    }
}

function broadcast(payload) {
    if (!room?.host) return;
    for (const link of room.links) if (ready(link)) send(link, payload);
}

function updateListeners() {
    const names = [...room.links].filter(l => l.approved).map(l => l.profile.name);
    broadcast({ type: 'listeners', names });
}

function channelOpened(link) {
    if (!live(link) || link.opened) return;
    link.opened = true;
    link.timers.clearAll();
    if (room.host) {
        if (room.invite?.friend && room.invite.peer === link.peer) closeInvites();
    } else {
        link.peer.disconnect();
        $('pin').value = '';
        view('session');
    }
    renderRoom();
    link.timers.schedule('hello', HANDSHAKE_TIMEOUT, () => failLink(link, 'The other client did not finish pairing.'));
    if (link.friend) {
        link.challenge = createSessionId();
        send(link, { type: 'challenge', nonce: link.challenge });
    } else beginProfile(link);
}

function beginProfile(link) {
    if (!room.host) {
        link.timers.clear('hello');
        send(link, { type: 'profile', profile: { name: room.name } });
        renderRoom();
    } else if (link.earlyProfile) {
        receiveProfile(link, link.earlyProfile);
    }
}

function receiveProfile(link, profile) {
    if (link.profile) return;
    // A saved peer's signature may still be in Web Crypto when its profile arrives.
    if (!link.verified) {
        link.earlyProfile = profile;
        return;
    }
    if (room.host && profile.name === 'Guest') profile.name = 'Guest ' + link.serial;
    link.profile = profile;
    link.timers.clear('hello');
    if (room.host) {
        if ($('host-approval').hidden) $('spotify-p2p-panel').scrollTop = 0;
        toast(profile.name + ' wants to join.');
    }
    renderRoom();
}

function reject(link) {
    if (!live(link) || !room.host || link.approved) return;
    send(link, { type: 'declined' });
    failLink(link, 'Rejected ' + link.profile.name + '.');
}

function approve(link) {
    if (!live(link) || !room.host || link.approved || !link.verified || !link.profile || link.recovering) return;
    if (!send(link, { type: 'profile', profile: { name: room.name } }) ||
        !send(link, { type: 'approved' })) return failLink(link, 'Could not approve guest.');
    link.approved = true;
    link.request = null;
    const state = playerState();
    if (state && !room.progress) sampleProgress(state.pos, state.playing, state.uri);
    link.lastRx = now();
    $('host-note').textContent = '';
    if (room.links.size === MAX_GUESTS && [...room.links].every(other => other.approved)) {
        closeInvites('Session full. Invitations closed.');
    }
    updateListeners();
    refreshQueue(link);
    syncHost(link, true);
    renderRoom();
}

function approvedByHost(link) {
    if (link.approved || !link.profile || !link.verified) return;
    link.approved = true;
    link.lastRx = link.lastProbe = now();
    probe(link);
    renderRoom();
    toast('Joined ' + link.profile.name);
}

function receive(link, raw) {
    if (!live(link) || !link.opened || typeof raw !== 'string' || raw.length > MAX_DATA_MESSAGE_LENGTH) return;
    const at = now();
    if (at - link.windowStart >= 1000) {
        link.messageCount = 0;
        link.windowStart = at;
    }
    if (++link.messageCount > 100) return;
    let data;
    try { data = validatePeerMessage(JSON.parse(raw), room.host ? 'host' : 'guest', link.id); }
    catch { return; }
    if (!data) return;
    if (data.type === 'challenge' || data.type === 'proof') return void verifyFriend(link, data);
    if (data.type === 'profile') return receiveProfile(link, data.profile);
    if (data.type === 'declined' && !link.approved) return failLink(link, 'The host declined your request.');
    if (data.type === 'full' && !link.approved) return failLink(link, 'All guest spots are taken. Try again when a spot opens.');
    if (!link.verified) return;
    if (data.type === 'approved') return approvedByHost(link);
    if (!link.approved) return;
    link.lastRx = at;
    if (link.recovering) {
        // Resume on real traffic, but never replay queued edits or player controls.
        if (link.transportDown || !['ping', 'pong'].includes(data.type)) return;
        if (data.type === 'pong' && !link.probes.has(data.seq)) return;
        restored(link);
    }
    if (['save-request', 'save-decline', 'save-accept'].includes(data.type)) return friendMessage(link, data);
    switch (data.type) {
        case 'ping':
            link.rtt = data.rtt;
            link.drift = data.drift;
            send(link, { type: 'pong', seq: data.seq });
            renderQuality(link);
            break;
        case 'pong': receivePong(link, data.seq); break;
        case 'control':
            if (at - (link.recent.get(data.action) ?? -Infinity) < CONTROL_COOLDOWN) return;
            link.recent.set(data.action, at);
            enqueueControl(link, data);
            break;
        case 'edit': void changeQueue(data, link); break;
        case 'request-sync':
            if (at - (link.recent.get('sync') ?? -Infinity) < 250) return;
            link.recent.set('sync', at);
            syncHost(link, true);
            refreshQueue(link);
            break;
        case 'sync': void applySync(link, data.state, data.immediate); break;
        case 'queue': room.queue = data; renderQueue(); break;
        case 'queue-error': toast(QUEUE_ERRORS[data.reason], 'warning'); break;
        case 'listeners': room.listeners = data.names; renderListeners(); break;
    }
}
