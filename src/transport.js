function waitForIceGatheringComplete(peerConnection, timeout = 10000) {
    return new Promise((resolve) => {
        if (peerConnection.iceGatheringState === 'complete') {
            resolve(true);
            return;
        }

        const finish = (complete) => {
            clearTimeout(timer);
            peerConnection.removeEventListener('icegatheringstatechange', check);
            resolve(complete);
        };
        const check = () => {
            if (peerConnection.iceGatheringState === 'complete') finish(true);
        };
        const timer = setTimeout(() => finish(false), timeout);
        peerConnection.addEventListener('icegatheringstatechange', check);
    });
}

let PeerClass;
const STUN_SERVERS = {
    iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' }
    ],
    iceCandidatePoolSize: 2
};
const QUICK_PREFIX = 'spotify-p2p-v' + PROTOCOL_VERSION + '-';
const INVITE_TTL = 5 * 60 * 1000;
const CONNECT_TIMEOUT = 30000;
const CLOUD_ERROR = 'Could not reach PeerJS Cloud. Retry or use Advanced options.';

function hasIceCandidate(pc) {
    return /(?:^|\n)a=candidate:/.test(pc?.localDescription?.sdp || '');
}

function randomCode() {
    const value = new Uint32Array(1);
    do { crypto.getRandomValues(value); } while (value[0] >= 4294000000);
    return String(value[0] % 1000000).padStart(6, '0');
}

function timeLeft(milliseconds) {
    const seconds = Math.max(0, Math.ceil(milliseconds / 1000));
    return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
}

function tickInvite(link) {
    if (!live(link) || link.claimed) return;
    const left = link.expiresAt - Date.now();
    if (left <= 0) return failLink(link, 'Code expired. Host again for a new invitation.');
    $('countdown').textContent = timeLeft(left);
    link.timers.schedule('expiry', Math.min(1000, left), () => tickInvite(link));
}

function waitForChannel(link) {
    link.timers.schedule('connecting', CONNECT_TIMEOUT, () =>
        failLink(link, 'Direct connection timed out. Check your network and retry.'));
}

function cancelInvite() {
    const pending = room?.pending;
    if (pending) failLink(pending, pending.opened ? 'Guest declined.' : 'Invitation canceled.');
}

function attachPeer(link, conn) {
    const metadata = conn?.metadata;
    if (!live(link) || link.claimed || conn?.label !== 'spotify-p2p'
        || conn.serialization !== 'raw' || metadata?.protocol !== PROTOCOL_VERSION
        || !validId(metadata.sessionId)) {
        conn?.close();
        return;
    }
    if (room.host && (!link.expiresAt || Date.now() >= link.expiresAt)) {
        conn.close();
        return failLink(link, 'Code expired. Host again for a new invitation.');
    }
    link.id = metadata.sessionId;
    link.claimed = true;
    link.timers.clear('expiry');
    waitForChannel(link);
    if (room.host) {
        visible('invite-box', false);
        $('host-note').textContent = 'Connecting directly…';
    }
    observeConnection(link, conn.peerConnection);
    conn.on('open', () => {
        if (!live(link)) return;
        // PeerJS owns the native event handlers. Use its raw, ordered channel
        // for writes and bufferedAmount, and PeerJS events for reads.
        link.channel = conn.dataChannel;
        channelOpened(link);
    });
    conn.on('data', data => receive(link, data));
    conn.on('close', () => disconnect(link));
    conn.on('error', () => {
        if (link.opened) recover(link);
        else failLink(link, 'Direct connection failed. Try a fresh invite.');
    });
}

async function connectPeer(link, code, retries = 4) {
    const { host } = link.owner;
    link.timers.schedule('cloud', 15000, () => failLink(link, CLOUD_ERROR));
    try {
        const address = link.friend ? QUICK_PREFIX + await friendAddress(link.friend.key) : QUICK_PREFIX + code;
        if (!live(link)) return;
        const Peer = loadPeerJS();
        const peer = new Peer(host ? address : 'guest-' + createSessionId().replace(/[-_]/g, '0'),
            { secure: true, config: STUN_SERVERS });
        link.peer = peer;
        const current = () => live(link) && link.peer === peer && !link.opened;
        peer.on('call', call => call.close());
        peer.on('connection', conn => {
            if (host && current()) attachPeer(link, conn);
            else conn.close();
        });
        peer.on('open', () => {
            if (!current()) return;
            link.timers.clear('cloud');
            if (host) {
                link.expiresAt = Date.now() + INVITE_TTL;
                $('host-note').textContent = '';
                $('invite').textContent = link.friend ? link.friend.name : code;
                $('copy-pin').disabled = false;
                tickInvite(link);
            } else {
                const conn = peer.connect(address, {
                    label: 'spotify-p2p', serialization: 'raw', reliable: true,
                    metadata: { protocol: PROTOCOL_VERSION, sessionId: link.id }
                });
                if (conn) attachPeer(link, conn);
                else failLink(link, CLOUD_ERROR);
            }
        });
        peer.on('disconnected', () => { if (current()) failLink(link, CLOUD_ERROR); });
        peer.on('error', error => {
            if (!current()) return;
            if (host && error.type === 'unavailable-id' && !link.friend && retries > 0) {
                link.peer = null;
                peer.destroy();
                void connectPeer(link, randomCode(), retries - 1);
            } else if (link.friend && error.type === 'unavailable-id') {
                failLink(link, 'This invitation is already open. Try Join instead.');
            } else if (error.type === 'peer-unavailable') {
                failLink(link, link.friend ? 'Ask your friend to host from their saved list first.'
                    : 'Code not found or expired. Check the code and extension version.');
            } else failLink(link, CLOUD_ERROR);
        });
    } catch {
        failLink(link, CLOUD_ERROR);
    }
}

function startQuick(code = null, friend = null, host = code === null) {
    if (room && (!host || !room.host || room.pending)) return;
    if (friend && (!prefs.friends.includes(friend) || !root.crypto?.subtle)) return;
    if (!host && !friend && !/^[0-9]{6}$/.test(code)) return;
    if (!room) newRoom(host, 'quick');
    const link = newLink('quick', friend);
    if (!link) return;
    if (host) {
        $('spotify-p2p-panel').scrollTop = 0;
        clearInvite();
        $('invite-hint').textContent = friend ? 'Waiting for saved friend' : 'Share privately with one friend';
        $('invite').classList.toggle('saved-name', !!friend);
        $('invite').textContent = '…';
        $('countdown').textContent = '–:––';
        visible('copy-pin', !friend);
        $('copy-pin').disabled = true;
        visible('invite-box', true);
        renderRoom();
    } else {
        $('pin').value = code || '';
        setJoining(true);
        $('quick-status').textContent = 'Connecting to ' + (friend?.name || 'host') + '…';
    }
    void connectPeer(link, code ?? randomCode());
}

// Manual pairing uses exactly the same link, approval and playback paths,
// but has no PeerJS dependency or signaling socket.
function manualConnection(link) {
    const pc = new RTCPeerConnection(STUN_SERVERS);
    link.pc = pc;
    observeConnection(link, pc);
    pc.onicecandidateerror = event => {
        if (live(link) && event.errorCode === 701) console.warn('SpotifyP2P: STUN server unreachable', event.url);
    };
    const attach = channel => {
        if (!live(link) || link.channel || channel.label !== 'spotify-p2p') return channel.close();
        link.channel = channel;
        channel.onopen = () => channelOpened(link);
        channel.onmessage = event => receive(link, event.data);
        channel.onclose = () => disconnect(link);
        channel.onerror = () => recover(link);
    };
    if (room.host) attach(pc.createDataChannel('spotify-p2p', { ordered: true }));
    else pc.ondatachannel = event => attach(event.channel);
    return pc;
}

async function manualDescription(link, description) {
    if (!live(link)) return;
    const pc = link.pc;
    await pc.setLocalDescription(description);
    if (!live(link)) return;
    const complete = await waitForIceGatheringComplete(pc);
    if (!live(link)) return;
    if (!complete && !hasIceCandidate(pc)) toast('No direct network route was found.', 'warning');
    return encode(createSignalEnvelope(pc.localDescription, link.id));
}

async function startManualHost() {
    if (room && (!room.host || room.pending)) return;
    if (!room) newRoom(true, 'manual');
    const link = newLink('manual');
    if (!link) return;
    $('spotify-p2p-panel').scrollTop = 0;
    clearInvite();
    visible('manual-host', true);
    $('host-offer').textContent = 'Generating…';
    $('host-copy').disabled = true;
    $('host-accept').disabled = true;
    renderRoom();
    try {
        const pc = manualConnection(link);
        const code = await manualDescription(link, await pc.createOffer());
        if (!live(link)) return;
        $('host-offer').textContent = code;
        $('host-copy').disabled = false;
        $('host-accept').disabled = false;
    } catch {
        failLink(link, 'Could not generate a manual invitation.');
    }
}

async function acceptAnswer() {
    const link = room?.pending;
    if (!link?.pc || link.opened || !room.host) return;
    $('host-accept').disabled = true;
    try {
        const text = $('host-answer').value.trim();
        const { description } = parseSignalEnvelope(await decode(text), 'answer', link.id);
        if (!live(link)) return;
        await link.pc.setRemoteDescription(description);
        if (!live(link) || link.opened) return;
        $('host-answer').value = '';
        $('host-note').textContent = 'Connecting directly…';
        waitForChannel(link);
    } catch (err) {
        if (!live(link)) return;
        $('host-accept').disabled = false;
        $('host-note').textContent = getSignalErrorMessage(err);
    }
}

async function generateAnswer() {
    if (room?.host) return;
    const text = $('join-offer').value.trim();
    newRoom(false, 'manual');
    view('join');
    $('join-offer').value = text;
    $('join-connect').disabled = true;
    const link = newLink('manual');
    try {
        const parsed = parseSignalEnvelope(await decode(text), 'offer');
        if (!live(link)) return;
        link.id = parsed.sessionId;
        const pc = manualConnection(link);
        await pc.setRemoteDescription(parsed.description);
        if (!live(link)) return;
        const code = await manualDescription(link, await pc.createAnswer());
        if (!live(link)) return;
        $('join-answer').textContent = code;
        visible('join-response', true);
        $('join-connect').disabled = false;
        link.timers.schedule('manual-notice', CONNECT_TIMEOUT, () => {
            $('join-error-text').textContent = 'Still waiting for the host to accept this response.';
        });
    } catch (error) {
        if (!live(link)) return;
        failLink(link, getSignalErrorMessage(error));
    }
}
