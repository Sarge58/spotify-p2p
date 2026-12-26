// Pairing is opt-in on both devices. Only friend labels and pairing keys
// are stored here. The current listener's display name stays in memory.
const SETTINGS_KEY = 'spotify-p2p:preferences:v1';
const MAX_FRIENDS = 32;
let prefs;

function readPrefs() {
    const result = { friends: [] };
    try {
        const saved = JSON.parse(root.localStorage.getItem(SETTINGS_KEY));
        if (Array.isArray(saved?.friends)) {
            for (const contact of saved.friends) {
                if (result.friends.length >= MAX_FRIENDS) break;
                if (validId(contact?.key) && !result.friends.some(f => f.key === contact.key)) {
                    result.friends.push({ name: cleanName(contact.name, 'Friend'), key: contact.key });
                }
            }
        }
        // Retire the old manual name without rewriting any saved pairings.
        if (isRecord(saved) && Object.hasOwn(saved, 'name')) {
            delete saved.name;
            root.localStorage.setItem(SETTINGS_KEY, JSON.stringify(saved));
        }
    } catch { /* Pairing with a fresh code still works without storage. */ }
    return result;
}

function persistPrefs() {
    try {
        root.localStorage.setItem(SETTINGS_KEY, JSON.stringify(prefs));
        return true;
    } catch {
        toast('Local storage is unavailable. Changes could not be saved.', 'warning');
        return false;
    }
}

function remember(link, key) {
    if (prefs.friends.length >= MAX_FRIENDS || prefs.friends.some(f => f.key === key)) {
        toast('Unable to save. Check your saved friends list.', 'warning');
        return false;
    }
    const contact = { name: link.profile.name, key };
    prefs.friends.push(contact);
    if (!persistPrefs()) {
        prefs.friends.pop();
        return false;
    }
    link.friend = contact;
    toast('Saved ' + contact.name);
    return true;
}

function forget(contact) {
    const before = prefs.friends;
    prefs.friends = before.filter(item => item !== contact);
    if (!persistPrefs()) prefs.friends = before;
    renderFriends();
}

function requestSave(link) {
    if (!ready(link) || link.friend || link.incomingKey || link.outgoingKey) return;
    if (prefs.friends.length >= MAX_FRIENDS) return toast('Your saved friends list is full.', 'warning');
    const key = createSessionId();
    if (send(link, { type: 'save-request', key })) {
        link.outgoingKey = key;
        renderRoom();
    }
}

function respondToSave(link, accept) {
    if (!ready(link) || !link.incomingKey) return;
    const ok = accept && remember(link, link.incomingKey);
    link.incomingKey = null;
    send(link, { type: ok ? 'save-accept' : 'save-decline' });
    renderRoom();
}

function friendMessage(link, message) {
    if (link.friend) return;
    if (message.type === 'save-request') {
        if (!root.crypto?.subtle || prefs.friends.length >= MAX_FRIENDS) {
            send(link, { type: 'save-decline' });
            return;
        }
        if (link.incomingKey) return;
        // If requests crossed, both already chose Save. Use the host's key.
        if (link.outgoingKey && room.host) return;
        link.incomingKey = message.key;
        if (link.outgoingKey) {
            link.outgoingKey = null;
            respondToSave(link, true);
            return;
        }
        toast(link.profile.name + ' wants to save this pairing.');
    } else if (link.outgoingKey) {
        if (message.type === 'save-accept') remember(link, link.outgoingKey);
        else toast('Pairing was not saved.');
        link.outgoingKey = null;
    }
    renderRoom();
}

// Only an opaque PeerJS ID derived from the saved key goes to signaling.
// Prove possession independently in both directions on the direct channel
// before exchanging names. The host must still approve each new connection.
async function pairingKey(secret) {
    return crypto.subtle.importKey('raw', base64UrlToBytes(secret),
        { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}

function proofBytes(...parts) {
    return new TextEncoder().encode(['spotify-p2p', PROTOCOL_VERSION, ...parts].join(':'));
}

async function friendAddress(secret) {
    const bytes = await crypto.subtle.sign('HMAC', await pairingKey(secret), proofBytes('address'));
    return 'friend-' + Array.from(new Uint8Array(bytes).slice(0, 16),
        b => b.toString(16).padStart(2, '0')).join('');
}

async function verifyFriend(link, message) {
    if (!link.friend || link.verified || !link.challenge) return;
    const sender = link.owner.host ? 'host' : 'guest';
    const recipient = link.owner.host ? 'guest' : 'host';
    try {
        if (message.type === 'challenge' && !link.responded) {
            link.responded = true;
            const signed = await crypto.subtle.sign('HMAC', await pairingKey(link.friend.key),
                proofBytes(sender, link.id, message.nonce));
            send(link, { type: 'proof', proof: bytesToBase64Url(new Uint8Array(signed)) });
        } else if (message.type === 'proof' && !link.checking) {
            link.checking = true;
            const verified = await crypto.subtle.verify('HMAC', await pairingKey(link.friend.key),
                base64UrlToBytes(message.proof), proofBytes(recipient, link.id, link.challenge));
            if (!verified || !link.responded) throw new Error('Pairing mismatch');
            if (!live(link)) return;
            link.verified = true;
            beginProfile(link);
        }
    } catch {
        failLink(link, 'Could not verify this friend. Pair again with a new code.');
    }
}
