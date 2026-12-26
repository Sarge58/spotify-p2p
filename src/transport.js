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
const CLOUD_ERROR = 'Could not reach PeerJS Cloud. Check your connection and retry.';

function randomCode() {
    const value = new Uint32Array(1);
    do { crypto.getRandomValues(value); } while (value[0] >= 4294000000);
    return String(value[0] % 1000000).padStart(6, '0');
}

function timeLeft(milliseconds) {
    const seconds = Math.max(0, Math.ceil(milliseconds / 1000));
    return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
}

// One host Peer owns the signaling socket for a whole invitation. Its
// DataConnections are independent and may outlive the socket by hours.
function disposeUnusedPeer(owner, peer) {
    if (!peer || peer === owner.invite?.peer) return;
    if (![...owner.links].some(link => link.peer === peer)) peer.destroy();
}

function stopInviting(owner) {
    const invite = owner.invite;
    if (!invite) return;
    owner.invite = null;
    invite.timers.clearAll();
    // Ignore callbacks from this invite before disconnect() emits events.
    invite.overflow?.close();
    invite.peer?.disconnect();
    for (const link of owner.links) {
        if (link.peer === invite.peer && !link.opened) release(link);
    }
    disposeUnusedPeer(owner, invite.peer);
}

function closeInvites(message = '') {
    if (!room?.invite) return;
    stopInviting(room);
    clearInvite();
    $('host-note').textContent = message;
    renderRoom();
}

function tickInvite(invite) {
    if (room?.invite !== invite || !invite.expiresAt) return;
    const left = invite.expiresAt - Date.now();
    if (left <= 0) return closeInvites('Invitation expired. Open a new invite to add friends.');
    $('countdown').textContent = timeLeft(left);
    invite.timers.schedule('expiry', Math.min(1000, left), () => tickInvite(invite));
}

function attachPeer(link, conn) {
    link.connection = conn;
    link.timers.schedule('connecting', CONNECT_TIMEOUT, () =>
        failLink(link, 'Could not connect directly. Check the network and available spots.'));
    observeConnection(link, conn.peerConnection);
    conn.on('open', () => {
        if (!live(link)) return;
        link.channel = conn.dataChannel;
        channelOpened(link);
    });
    conn.on('data', data => receive(link, data));
    conn.on('close', () => disconnect(link));
    conn.on('error', () => {
        if (link.opened) recover(link);
        else failLink(link, 'Direct connection failed. Try joining again.');
    });
}

// Six pending requests can reserve every spot before the code closes.
// Allow one short-lived reply, without adding another guest or reading data.
function reportFull(invite, conn) {
    if (invite.overflow) return conn.close();
    invite.overflow = conn;
    const finish = () => {
        if (invite.overflow !== conn) return;
        invite.overflow = null;
        invite.timers.clear('overflow');
        conn.close();
    };
    invite.timers.schedule('overflow', 5000, finish);
    conn.on('error', finish);
    conn.on('close', finish);
    conn.on('open', () => {
        conn.send(JSON.stringify(createPeerMessage({ type: 'full' }, conn.metadata.sessionId)));
        conn.dataChannel?.close();
    });
}

function acceptConnection(invite, conn) {
    const meta = conn.metadata;
    if (!invite.expiresAt || Date.now() >= invite.expiresAt) {
        conn.close();
        tickInvite(invite);
        return;
    }
    // Reserve a slot before waiting for ICE so simultaneous joins cannot
    // exceed capacity. A saved pairing is still a private single invitation.
    if (conn.label !== 'spotify-p2p' || conn.serialization !== 'raw' ||
        meta?.protocol !== PROTOCOL_VERSION || !validId(meta.sessionId) ||
        [...room.links].some(link =>
            link.id === meta.sessionId || link.connection?.peer === conn.peer ||
            (invite.friend && link.peer === invite.peer))) {
        conn.close();
        return;
    }
    if (room.links.size >= MAX_GUESTS) return reportFull(invite, conn);
    const link = newLink(invite.friend, meta.sessionId);
    link.peer = invite.peer;
    attachPeer(link, conn);
    renderRoom();
}

async function openInvite(invite, retries = 4) {
    const { friend } = invite;
    const current = () => room?.invite === invite;
    invite.timers.schedule('cloud', 15000, () => closeInvites(CLOUD_ERROR));
    try {
        const code = friend ? await friendAddress(friend.key) : randomCode();
        if (!current()) return;
        const Peer = loadPeerJS();
        const peer = new Peer(QUICK_PREFIX + code, { secure: true, config: STUN_SERVERS });
        invite.peer = peer;
        const active = () => current() && invite.peer === peer;
        peer.on('call', call => call.close());
        peer.on('connection', conn => {
            if (active()) acceptConnection(invite, conn);
            else conn.close();
        });
        peer.on('open', () => {
            if (!active() || invite.expiresAt) return;
            invite.timers.clear('cloud');
            invite.expiresAt = Date.now() + INVITE_TTL;
            $('invite').textContent = friend ? friend.name : code;
            $('copy-pin').disabled = !!friend;
            tickInvite(invite);
        });
        peer.on('disconnected', () => {
            if (active()) closeInvites('Invitations closed. Lost contact with PeerJS Cloud.');
        });
        peer.on('error', error => {
            if (!active()) return;
            if (error.type === 'unavailable-id' && !friend && retries > 0 && !invite.expiresAt) {
                invite.peer = null;
                peer.destroy();
                void openInvite(invite, retries - 1);
            } else if (friend && error.type === 'unavailable-id') {
                closeInvites('This invitation is already open. Try Join instead.');
            } else if (!invite.expiresAt || !['peer-unavailable', 'webrtc'].includes(error.type)) {
                closeInvites(CLOUD_ERROR);
            }
        });
    } catch {
        if (current()) closeInvites(CLOUD_ERROR);
    }
}

async function joinPeer(link, code) {
    link.timers.schedule('cloud', 15000, () => failLink(link, CLOUD_ERROR));
    try {
        const address = QUICK_PREFIX + (link.friend ? await friendAddress(link.friend.key) : code);
        if (!live(link)) return;
        const Peer = loadPeerJS();
        const peer = new Peer('guest-' + createSessionId().replace(/[-_]/g, '0'),
            { secure: true, config: STUN_SERVERS });
        link.peer = peer;
        const connecting = () => live(link) && !link.opened;
        peer.on('call', call => call.close());
        peer.on('connection', conn => conn.close());
        peer.on('open', () => {
            if (!connecting() || link.connection) return;
            link.timers.clear('cloud');
            const conn = peer.connect(address, {
                label: 'spotify-p2p', serialization: 'raw', reliable: true,
                metadata: { protocol: PROTOCOL_VERSION, sessionId: link.id }
            });
            if (conn) attachPeer(link, conn);
            else failLink(link, CLOUD_ERROR);
        });
        peer.on('disconnected', () => { if (connecting()) failLink(link, CLOUD_ERROR); });
        peer.on('error', error => {
            if (!connecting()) return;
            if (error.type === 'peer-unavailable') {
                failLink(link, link.friend ? 'Ask your friend to host from their saved list first.'
                    : 'Code not found, full or expired. Ask the host to check invitations.');
            } else failLink(link, CLOUD_ERROR);
        });
    } catch {
        failLink(link, CLOUD_ERROR);
    }
}

function startQuick(code = null, friend = null, host = code === null) {
    if (room && (!host || !room.host || room.invite || room.links.size >= MAX_GUESTS)) return;
    if (friend && (!prefs.friends.includes(friend) || !root.crypto?.subtle)) return;
    if (!host && !friend && !/^[0-9]{6}$/.test(code)) return;
    if (!room) newRoom(host);
    if (host) {
        $('spotify-p2p-panel').scrollTop = 0;
        clearInvite();
        room.invite = { friend, timers: createTimerRegistry() };
        $('invite').classList.toggle('saved-name', !!friend);
        $('invite').textContent = '…';
        $('countdown').textContent = '–:––';
        visible('copy-pin', !friend);
        $('copy-pin').disabled = true;
        visible('invite-box', true);
        renderRoom();
        void openInvite(room.invite);
    } else {
        $('pin').value = code || '';
        setJoining(true);
        $('quick-status').textContent = 'Connecting to ' + (friend?.name || 'host') + '…';
        void joinPeer(newLink(friend), code);
    }
}
