const $ = id => document.getElementById(id === 'spotify-p2p-panel' ? id : 'p2p-' + id);
const visible = (id, show) => { $(id).hidden = !show; };
let toastTimer;

function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
}

function button(label, action, style = 'compact', title = '') {
    const node = element('button', style, label);
    node.type = 'button';
    node.onclick = action;
    if (title) {
        node.title = title;
        node.setAttribute('aria-label', title);
    }
    return node;
}

function toast(text, style = '') {
    clearTimeout(toastTimer);
    $('toast')?.remove();
    const node = element('div', style, text);
    node.id = 'p2p-toast';
    if ($('spotify-p2p-panel').classList.contains('open')) node.classList.add('beside');

    node.setAttribute('role', 'status');
    document.body.append(node);
    toastTimer = setTimeout(() => node.remove(), 3000);
}

function view(name) {
    for (const id of ['home', 'host', 'join', 'session']) visible(id, id === name);
    visible('host-leave', name === 'host');
    visible('session-leave', name === 'session');
    $('spotify-p2p-panel').scrollTop = 0;
}

function setJoining(busy) {
    for (const id of ['quick-host', 'pin', 'quick-join', 'name']) $(id).disabled = busy;
    visible('cancel', busy);
    visible('advanced', !busy);
    visible('friends', !busy && !!prefs.friends.length);
}

function clearInvite() {
    visible('invite-box', false);
    visible('manual-host', false);
    visible('cancel-invite', false);
    $('host-answer').value = '';
    for (const id of ['host-note', 'host-offer', 'invite', 'countdown']) $(id).textContent = '';
    $('more-invites').open = false;
}

function resetPanel() {
    view('home');
    clearInvite();
    setJoining(false);
    for (const id of ['pin', 'join-offer', 'queue-input']) $(id).value = '';
    for (const id of ['join-answer', 'quick-status', 'join-error-text', 'connection-label2', 'listeners',
        'peer-info', 'host-guests', 'queue-list', 'now-playing', 'host-now-playing']) $(id).replaceChildren();
    for (const id of ['host-approval', 'join-response', 'session-reconnect', 'controls',
        'now-playing', 'host-now-playing']) visible(id, false);
    $('sync-btn').disabled = true;
    $('session-reconnect').onclick = null;
    $('join-connect').disabled = false;
    $('name').value = prefs.name;
    $('version').textContent = 'Protocol ' + PROTOCOL_VERSION;
    renderFriends();
}

function renderFriends() {
    const hosting = room?.host;
    const container = hosting ? $('saved-invites') : $('friend-list');
    container.replaceChildren();
    if (!hosting) visible('friends', !!prefs.friends.length);
    for (const friend of prefs.friends) {
        if (hosting && [...room.links].some(link => link.friend === friend)) continue;
        const row = element('div', 'row friend');
        const name = element('strong', '', friend.name);
        row.append(name);
        if (root.crypto?.subtle) {
            row.append(button(hosting ? 'Invite' : 'Host', () => startQuick(null, friend)));
            if (!hosting) row.append(button('Join', () => startQuick(null, friend, false)));
        }
        if (!hosting) {
            row.append(button('✎', () => {
                const input = element('input');
                input.type = 'text';
                input.value = friend.name;
                input.maxLength = 32;
                input.setAttribute('aria-label', 'Local friend name');
                const save = () => {
                    const before = friend.name;
                    friend.name = cleanName(input.value, before);
                    if (!persistPrefs()) friend.name = before;
                    renderFriends();
                };
                input.onkeydown = e => {
                    if (e.key === 'Enter') save();
                    if (e.key === 'Escape') renderFriends();
                };
                row.replaceChildren(input, button('Save', save), button('Cancel', renderFriends));
                input.focus();
                input.select();
            }, 'icon', 'Rename ' + friend.name));
            row.append(button('×', () => {
                row.replaceChildren(name, button('Forget', () => forget(friend)), button('Cancel', renderFriends));
            }, 'icon', 'Forget ' + friend.name));
        }
        container.append(row);
    }
}

function renderQuality(link) {
    const node = link.quality;
    if (!node) return;
    const { rtt, drift } = link;
    if (link.recovering) {
        node.textContent = 'Reconnecting…';
        node.dataset.level = 'warn';
        return;
    }
    const latency = rtt == null ? 'Measuring…' : rtt + ' ms round trip';
    let difference = 'Waiting for playback';
    if (drift === 0) difference = 'In sync';
    else if (drift !== null) difference = (link.owner.host ? '' : 'You’re ') +
        Math.abs(drift) + ' ms ' + (drift > 0 ? 'ahead' : 'behind');
    node.textContent = latency + ' · ' + difference;
    node.dataset.level = rtt == null || drift == null ? '' :
        (rtt > 300 || Math.abs(drift) > DRIFT_THRESHOLD) ? 'warn' : 'ok';
    node.title = 'Estimated guest position relative to host, sampled before correction.';
}

function peerCard(link) {
    const card = element('div', 'peer');
    const name = element('strong', '', link.profile.name);
    card.append(name);
    if (link.friend) card.append(element('span', 'muted', ' · Saved as ' + link.friend.name));
    link.quality = element('div', 'quality');
    card.append(link.quality);
    renderQuality(link);
    const actions = element('div', 'row');
    if (!link.friend && !link.recovering && root.crypto?.subtle) {
        if (link.incomingKey) {
            card.append(element('p', 'small', 'Save this pairing on both devices? Repeat invites use a private ID visible to PeerJS.'));
            actions.append(button('Save friend', () => respondToSave(link, true), 'compact primary'),
                button('Decline', () => respondToSave(link, false)));
        } else if (link.outgoingKey) {
            card.append(element('p', 'small', 'Waiting for your friend to save…'));
        } else {
            actions.append(button('Remember', () => requestSave(link), 'compact', 'Remember ' + link.profile.name));
        }
    }
    if (room.host) {
        actions.append(button('Remove', () => failLink(link, link.profile.name + ' removed.'), 'compact',
            'Remove ' + link.profile.name));
    }
    card.append(actions);
    return card;
}

function renderListeners() {
    const names = room?.listeners || [];
    $('listeners').textContent = names.length > 1 ? 'Guests · ' + names.join(', ') : '';
}

function renderRoom() {
    if (!room) return;
    const { host, pending } = room;
    const approved = [...room.links].filter(link => link.approved);
    const listening = hasListeners();
    if (host) {
        $('connection-label').textContent = approved.length ? approved.length + ' / ' + MAX_GUESTS + ' guests' :
            pending?.profile ? 'Approval needed' : pending ? 'Waiting for guest' : 'Ready to invite';
        const review = pending?.profile && pending.verified;
        visible('host-approval', !!review);
        visible('cancel-invite', pending && !review && (!!approved.length || room.hadGuests));
        if (review) {
            $('request-name').textContent = pending.profile.name;
            $('request-info').textContent = pending.friend
                ? 'Saved pairing verified · ' + pending.friend.name
                : 'Names are unverified. Check with your friend first.';
            $('host-approve').disabled = pending.recovering;
        }
        $('host-guests').replaceChildren(...approved.map(peerCard));
        const canInvite = !pending && room.links.size < MAX_GUESTS;
        visible('host-reconnect', canInvite);
        visible('more-invites', canInvite);
        $('host-reconnect').textContent = room.mode === 'manual' ? 'Invite manually' : 'Invite a friend';
        $('alternate').textContent = room.mode === 'manual' ? 'Use a six-digit code' : 'Use manual codes';
        $('host-sync').disabled = !listening;
        visible('host-sync', approved.length > 0);
        visible('host-session', canInvite || !!approved.length);
        renderFriends();
    } else {
        const link = hostLink();
        $('connection-label2').textContent = link?.recovering ? 'Reconnecting…' :
            listening ? 'Connected directly to host' :
            link?.verified ? 'Waiting for host approval' : 'Verifying saved pairing…';
        $('sync-btn').disabled = !listening;
        $('peer-info').replaceChildren(...approved.map(peerCard));
    }
    visible('controls', !!approved.length);
    if (approved.length) {
        refreshVolume();
        renderQueue();
    }
}

function trackInfo(item) {
    const info = element('div', 'item');
    const title = item.name || item.uri;
    const name = element('strong', '', title);
    name.title = title;
    info.append(name, element('span', 'muted', item.artist || ''));
    return info;
}

function renderTrack(state, host) {
    const id = host ? 'host-now-playing' : 'now-playing';
    const node = $(id);
    visible(id, !!state?.uri);
    const key = JSON.stringify([state?.uri, state?.name, state?.artist, state?.playing]);
    if (node.dataset.key === key && node.childElementCount) return;
    node.dataset.key = key;
    node.replaceChildren();
    if (state?.uri) node.append(element('div', 'small', state.playing ? 'Now playing' : 'Paused'), trackInfo(state));
}

function renderQueue() {
    const queue = room?.queue;
    visible('queue', !!queue);
    if (!queue) return;
    const active = room.host || ready(hostLink());
    visible('skip', queue.items.length > 0);
    $('skip').disabled = !active;
    $('queue-count').textContent = queue.items.length + (queue.more ? '+' : '');
    $('queue-add').disabled = $('queue-input').disabled = !canQueue();
    $('queue-hint').textContent = !queue.canAdd ? 'Queue unavailable on the host. Start a track or update Spicetify.' :
        queue.items.length >= MAX_QUEUE ? 'Showing the first ' + MAX_QUEUE + ' items. Wait for space to add more.' :
        'Host’s manually queued tracks. Paste a link or right-click a song in Spotify.';
    const list = $('queue-list');
    list.replaceChildren();
    for (const [index, item] of queue.items.entries()) {
        const row = element('li', 'row');
        row.append(element('span', 'muted', String(index + 1)), trackInfo(item));
        if (queue.canMove) {
            for (const direction of [-1, 1]) {
                const move = button(direction === -1 ? '↑' : '↓', () => {
                    submitEdit({ action: 'move', revision: queue.revision, index, direction });
                }, 'icon', 'Move ' + item.name + (direction === -1 ? ' up' : ' down'));
                move.disabled = !active || !queue.items[index + direction];
                row.append(move);
            }
        }
        list.append(row);
    }
}

async function copyCode(id) {
    const code = $(id).textContent;
    if (!code) return;
    try {
        await navigator.clipboard.writeText(code);
        toast('Code copied.');
    } catch {
        toast('Select the code to copy it manually.', 'warning');
    }
}

function chooseInvite(manual) {
    if (manual) void startManualHost();
    else startQuick();
}

function togglePanel() {
    const panel = $('spotify-p2p-panel');
    const opened = panel.classList.toggle('open');
    panel.inert = !opened;
    topbarButton?.element?.setAttribute('aria-expanded', String(opened));
    if (opened && room?.pending?.expiresAt && !room.pending.opened) tickInvite(room.pending);
    if (opened && room) refreshVolume();
}

function createUI() {
    const style = element('style');
    style.id = 'spotify-p2p-styles';
    style.textContent = PANEL_CSS;
    const container = element('div');
    container.id = 'spotify-p2p-container';
    container.innerHTML = PANEL_HTML;
    document.head.append(style);
    document.body.append(container);
    $('close').onclick = togglePanel;
    $('spotify-p2p-panel').onkeydown = event => {
        if (event.key === 'Escape' && event.target.tagName !== 'INPUT') togglePanel();
        event.stopPropagation();
    };
    $('name').oninput = event => {
        prefs.name = cleanName(event.target.value, '').slice(0, 32);
        persistPrefs();
    };
    $('quick-host').onclick = () => startQuick();
    $('quick-form').onsubmit = event => {
        event.preventDefault();
        if (!room) startQuick($('pin').value);
    };
    for (const id of ['cancel', 'host-leave', 'session-leave', 'join-back']) $(id).onclick = leave;
    $('cancel-invite').onclick = cancelInvite;
    $('copy-pin').onclick = () => copyCode('invite');
    $('host-btn').onclick = startManualHost;
    $('join-btn').onclick = () => view('join');
    $('host-copy').onclick = () => copyCode('host-offer');
    $('host-accept').onclick = acceptAnswer;
    $('host-reconnect').onclick = () => chooseInvite(room.mode === 'manual');
    $('alternate').onclick = () => chooseInvite(room.mode !== 'manual');
    $('host-sync').onclick = $('sync-btn').onclick = manualSync;
    $('host-approve').onclick = approve;
    $('host-reject').onclick = cancelInvite;
    $('join-connect').onclick = generateAnswer;
    $('join-copy').onclick = () => copyCode('join-answer');
    $('volume').oninput = event => {
        $('volume-value').textContent = event.target.value + '%';
        Spicetify.Player.setVolume(Number(event.target.value) / 100);
    };
    $('skip').onclick = skipToNext;
    $('queue-form').onsubmit = event => {
        event.preventDefault();
        addSharedTrack(parseQueueInput($('queue-input').value));
    };
    resetPanel();
}
