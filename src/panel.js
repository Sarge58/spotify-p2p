const $ = id => document.getElementById(id === 'spotify-p2p-panel' ? id : 'p2p-' + id);
const visible = (id, show) => { $(id).hidden = !show; };
let toastTimer;
let spotifyName = '';
let nameRequest = 0;

async function refreshSpotifyName() {
    const request = ++nameRequest;
    const home = $('home');
    home.disabled = true;
    $('name-label').textContent = 'Spotify display name';
    $('display-name').textContent = 'Checking profile…';
    let name = '';
    try {
        const user = await withTimeout(Spicetify.Platform.UserAPI?.getUser?.(), 1500);
        const display = cleanName(user?.displayName ?? user?.display_name, '');
        // Some desktop versions substitute the login ID for a missing name.
        if (display && ![user.username, user.id, user.accountId, user.email, user.uri].includes(display)) {
            name = display;
        }
    } catch { /* An unavailable profile must not prevent joining. */ }
    if (disposed || request !== nameRequest) return;
    spotifyName = name;
    if (!name) $('name-label').textContent = 'Spotify name unavailable';
    $('display-name').textContent = name || 'Host or Guest';
    home.disabled = false;
}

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
    for (const id of ['home', 'host', 'session']) visible(id, id === name);
    visible('host-leave', name === 'host');
    visible('session-leave', name === 'session');
    $('spotify-p2p-panel').scrollTop = 0;
}

function setJoining(busy) {
    for (const id of ['quick-host', 'pin', 'quick-join']) $(id).disabled = busy;
    visible('cancel', busy);
    visible('friends', !busy && !!prefs.friends.length);
}

function clearInvite() {
    visible('invite-box', false);
    visible('close-invites', false);
    for (const id of ['host-note', 'invite', 'countdown']) $(id).textContent = '';
    $('more-invites').open = false;
}

function resetPanel() {
    view('home');
    clearInvite();
    setJoining(false);
    for (const id of ['pin', 'queue-input']) $(id).value = '';
    for (const id of ['requests', 'quick-status', 'connection-label2', 'listeners',
        'peer-info', 'host-guests', 'queue-list', 'now-playing', 'host-now-playing']) $(id).replaceChildren();
    for (const id of ['host-approval', 'session-reconnect', 'controls',
        'now-playing', 'host-now-playing']) visible(id, false);
    $('sync-btn').disabled = true;
    $('session-reconnect').onclick = null;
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

function requestLabel(link) {
    return link.id.slice(0, 5);
}

function requestCard(link) {
    const card = element('div', 'peer request');
    const title = element('div', 'row title');
    title.append(element('strong', 'request-name', link.profile.name),
        element('code', 'request-id', requestLabel(link)));
    card.append(title);
    if (link.friend) card.append(element('p', 'small verified', 'Saved pairing verified · ' + link.friend.name));
    const recovery = element('p', 'small', 'Reconnecting…');
    const actions = element('div', 'row');
    const allow = button('Approve', () => approve(link), 'primary approve', 'Approve ' + link.profile.name);
    actions.append(button('Reject', () => reject(link), 'reject', 'Reject ' + link.profile.name), allow);
    card.append(recovery, actions);
    return { card, recovery, allow };
}

function renderRequests(requests) {
    const list = $('requests');
    visible('host-approval', requests.length > 0);
    $('request-count').textContent = requests.length;
    // Append in the order profiles arrive. A slower handshake must not
    // move another person's approval button or steal keyboard focus.
    for (const card of [...list.children]) {
        if (!requests.some(link => link.request?.card === card)) card.remove();
    }
    for (const link of requests) {
        if (!link.request) {
            link.request = requestCard(link);
            list.append(link.request.card);
        }
        link.request.recovery.hidden = !link.recovering;
        link.request.allow.disabled = link.recovering;
    }
}

function renderRoom() {
    if (!room) return;
    const { host, invite } = room;
    const links = [...room.links];
    const approved = links.filter(link => link.approved);
    const listening = hasListeners();
    if (host) {
        const requests = links.filter(link => !link.approved && link.profile && link.verified);
        const connecting = links.length - approved.length - requests.length;
        $('connection-label').textContent = approved.length + ' / ' + MAX_GUESTS + ' guests'
            + (connecting ? ' · ' + connecting + ' connecting' : '');
        renderRequests(requests);
        $('invite-hint').textContent = invite?.friend ? 'Waiting for saved friend' :
            links.length === MAX_GUESTS ? 'All spots reserved' : 'Share this code with your group';
        visible('close-invites', !!invite);
        $('close-invites').textContent = invite?.friend ? 'Cancel invitation' : 'Close invitations';
        $('host-guests').replaceChildren(...approved.map(peerCard));
        const canInvite = !invite && links.length < MAX_GUESTS;
        visible('host-reconnect', canInvite);
        $('host-sync').disabled = !listening;
        visible('host-sync', approved.length > 0);
        visible('host-session', canInvite || approved.length > 0);
        renderFriends();
        visible('more-invites', canInvite && $('saved-invites').childElementCount > 0);
    } else {
        const link = hostLink();
        $('connection-label2').textContent = link?.recovering ? 'Reconnecting…' :
            listening ? 'Connected directly to host' :
            link?.verified ? 'Waiting for host approval · Request ' + requestLabel(link) : 'Verifying saved pairing…';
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

function togglePanel() {
    const panel = $('spotify-p2p-panel');
    const opened = panel.classList.toggle('open');
    panel.inert = !opened;
    topbarButton?.element?.setAttribute('aria-expanded', String(opened));
    if (opened && !room && !$('home').hidden) void refreshSpotifyName();
    if (opened && room?.invite) tickInvite(room.invite);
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
    $('quick-host').onclick = () => startQuick();
    $('quick-form').onsubmit = event => {
        event.preventDefault();
        if (!room) startQuick($('pin').value);
    };
    for (const id of ['cancel', 'host-leave', 'session-leave']) {
        $(id).onclick = () => {
            leave();
            void refreshSpotifyName();
        };
    }
    $('close-invites').onclick = () => closeInvites('Invitations closed. Connected guests stay in the session.');
    $('copy-pin').onclick = () => copyCode('invite');
    $('host-reconnect').onclick = () => startQuick();
    $('host-sync').onclick = $('sync-btn').onclick = manualSync;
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
