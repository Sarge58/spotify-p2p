const PROTOCOL_VERSION = 3;
const MAX_SIGNAL_LENGTH = 250000;
const MAX_DATA_MESSAGE_LENGTH = 32768;
const MAX_TRACK_POSITION = 24 * 60 * 60 * 1000;
const MAX_PROFILE_NAME_LENGTH = 80;
const MAX_METADATA_LENGTH = 500;
const MAX_QUEUE = 40;
const MAX_GUESTS = 6;
const SESSION_ID_PATTERN = /^[A-Za-z0-9_-]{22}$/;
const validId = id => typeof id === 'string' && SESSION_ID_PATTERN.test(id);
const validIndex = n => Number.isInteger(n) && n >= 0 && n < MAX_QUEUE;
const validCounter = n => Number.isSafeInteger(n) && n >= 0;
const validLatency = n => n === null || (Number.isFinite(n) && n >= 0 && n <= 60000);
const validDrift = n => n === null || (Number.isFinite(n) && Math.abs(n) <= MAX_TRACK_POSITION);

function createSessionTracker() {
    let current = 0;
    return Object.freeze({
        begin: () => ++current,
        invalidate: () => ++current,
        isCurrent: (version) => current === version,
        next: () => current + 1,
        value: () => current
    });
}

function createTimerRegistry(scheduler = globalThis) {
    const timers = new Map();
    const clear = (name) => {
        const timer = timers.get(name);
        if (timer !== undefined) scheduler.clearTimeout(timer);
        timers.delete(name);
    };
    return Object.freeze({
        clear,
        clearAll: () => [...timers.keys()].forEach(clear),
        schedule: (name, delay, callback) => {
            clear(name);
            timers.set(name, scheduler.setTimeout(() => {
                timers.delete(name);
                callback();
            }, delay));
        }
    });
}

function bytesToBase64Url(bytes) {
    let binary = '';
    const chunkSize = 0x8000;
    for (let start = 0; start < bytes.length; start += chunkSize) {
        binary += String.fromCharCode(...bytes.subarray(start, start + chunkSize));
    }
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(encoded) {
    const normalized = encoded.replace(/-/g, '+').replace(/_/g, '/');
    const padded = normalized + '='.repeat((4 - normalized.length % 4) % 4);
    return Uint8Array.from(atob(padded), (character) => character.charCodeAt(0));
}

class ProtocolError extends Error {
    constructor(code, message) {
        super(message);
        this.name = 'ProtocolError';
        this.code = code;
    }
}

function assertProtocol(condition, code, message) {
    if (!condition) throw new ProtocolError(code, message);
}

function createSessionId(cryptoApi = globalThis.crypto) {
    const bytes = new Uint8Array(16);
    cryptoApi.getRandomValues(bytes);
    return bytesToBase64Url(bytes);
}

function createSignalEnvelope(description, sessionId) {
    return {
        protocol: PROTOCOL_VERSION,
        sessionId,
        description
    };
}

function parseSignalEnvelope(value, expectedType, expectedSessionId = null) {
    assertProtocol(isRecord(value), 'invalid-signal', 'Invalid signaling envelope');
    assertProtocol(value.protocol === PROTOCOL_VERSION, 'version-mismatch', 'Incompatible SpotifyP2P protocol');
    assertProtocol(validId(value.sessionId), 'invalid-session', 'Invalid session identifier');
    assertProtocol(expectedSessionId === null || value.sessionId === expectedSessionId,
        'stale-session', 'This response belongs to another session');
    assertProtocol(isRecord(value.description)
        && value.description.type === expectedType
        && typeof value.description.sdp === 'string',
    'invalid-description', `Expected a WebRTC ${expectedType} description`);

    return { description: value.description, sessionId: value.sessionId };
}

function createPeerMessage(payload, sessionId) {
    return {
        ...payload,
        protocol: PROTOCOL_VERSION,
        sessionId
    };
}

const SIGNAL_ERROR_MESSAGES = Object.freeze({
    'version-mismatch': 'This code was made by an incompatible SpotifyP2P version.',
    'stale-session': 'This response belongs to an older or different session.',
    'invalid-session': 'This code has an invalid session identifier.',
    'invalid-description': 'This code does not contain the expected connection description.',
    'invalid-signal': 'This is not a valid SpotifyP2P connection code.'
});

function getSignalErrorMessage(error) {
    return SIGNAL_ERROR_MESSAGES[error?.code] || 'The connection code is invalid or incomplete.';
}

async function encode(obj) {
    const bytes = new TextEncoder().encode(JSON.stringify(obj));
    if (!globalThis.CompressionStream) return `j.${bytesToBase64Url(bytes)}`;

    try {
        const compressed = new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'));
        const output = new Uint8Array(await new Response(compressed).arrayBuffer());
        return `z.${bytesToBase64Url(output)}`;
    } catch (error) {
        console.warn('SpotifyP2P: Compression unavailable; using plain signaling', error);
        return `j.${bytesToBase64Url(bytes)}`;
    }
}

async function readTextWithLimit(stream, limit) {
    const reader = stream.getReader();
    const decoder = new TextDecoder();
    let size = 0;
    let text = '';

    try {
        while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            size += value.byteLength;
            if (size > limit) throw new Error('Decompressed signaling code is too large');
            text += decoder.decode(value, { stream: true });
        }
        return text + decoder.decode();
    } catch (error) {
        await reader.cancel(error).catch(() => {});
        throw error;
    } finally {
        reader.releaseLock();
    }
}

async function decode(str) {
    if (typeof str !== 'string' || !str || str.length > MAX_SIGNAL_LENGTH) {
        throw new Error('Signaling code is empty or too large');
    }
    // Accept offers from the pre-compression extension as well as new codes.
    if (!str.startsWith('z.') && !str.startsWith('j.')) {
        const binary = atob(str);
        const legacyBytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
        return JSON.parse(new TextDecoder().decode(legacyBytes));
    }

    const format = str.slice(0, 1);
    const bytes = base64UrlToBytes(str.slice(2));
    if (format === 'j') return JSON.parse(new TextDecoder().decode(bytes));
    if (!globalThis.DecompressionStream) throw new Error('This Spotify version cannot read compressed signaling codes');

    const decompressed = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    return JSON.parse(await readTextWithLimit(decompressed, MAX_SIGNAL_LENGTH));
}

function isFinitePosition(value) {
    return Number.isFinite(value) && value >= 0 && value <= MAX_TRACK_POSITION;
}

function isPlayableSpotifyUri(value) {
    return typeof value === 'string' && /^spotify:(track|episode):[A-Za-z0-9]{1,64}$/.test(value);
}

function isRecord(value) {
    return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function validateSyncState(state) {
    const optionalText = ['name', 'artist', 'image'];
    const isValid = isRecord(state)
        && typeof state.playing === 'boolean'
        && isFinitePosition(state.pos)
        && (state.uri === null || isPlayableSpotifyUri(state.uri))
        && Number.isFinite(state.ts)
        && optionalText.every((key) => state[key] == null
            || (typeof state[key] === 'string' && state[key].length <= MAX_METADATA_LENGTH));

    return isValid ? {
        playing: state.playing,
        pos: state.pos,
        uri: state.uri,
        name: state.name ?? null,
        artist: state.artist ?? null,
        image: state.image ?? null,
        ts: state.ts
    } : null;
}

function cleanName(name, fallback = 'Unknown') {
    if (typeof name !== 'string') return fallback;
    return name.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, '').trim().slice(0, MAX_PROFILE_NAME_LENGTH) || fallback;
}

function normalizeProfile(profile) {
    return {
        name: cleanName(profile?.name),
        image: typeof profile?.image === 'string' && profile.image.length <= MAX_METADATA_LENGTH
            ? profile.image : null
    };
}

function validateControlMessage(data) {
    if (!isRecord(data)) return null;
    const { action, pos, uri } = data;
    const base = { type: 'control', action };
    switch (action) {
        case 'play': case 'pause': case 'next': case 'prev': return base;
        case 'seek': return isFinitePosition(pos) ? { ...base, pos } : null;
        case 'play-uri': return isPlayableSpotifyUri(uri) ? { ...base, uri } : null;
        default: return null;
    }
}

function validQueueUri(uri) {
    return typeof uri === 'string' && /^spotify:(track|episode):[A-Za-z0-9]{22}$/.test(uri);
}

function validateQueueEdit(data) {
    const { action, uri, revision, index, direction } = data;
    if (action === 'add' && validQueueUri(uri)) return { type: 'edit', action, uri };
    if (action === 'move' && validCounter(revision) && validIndex(index)
        && (direction === 1 || direction === -1) && validIndex(index + direction)) {
        return { type: 'edit', action, revision, index, direction };
    }
    return null;
}

function validateQueueSnapshot(data) {
    const { items, revision, canAdd, canMove, more } = data;
    if (!Array.isArray(items) || items.length > MAX_QUEUE || !validCounter(revision)
        || ![canAdd, canMove, more].every(v => typeof v === 'boolean')) return null;
    const list = [];
    for (const item of items) {
        if (!isRecord(item) || !validQueueUri(item.uri)
            || ![item.name, item.artist].every(v => typeof v === 'string' && v.length <= 100)) return null;
        list.push({ uri: item.uri, name: item.name, artist: item.artist });
    }
    return { type: 'queue', revision, canAdd, canMove, more, items: list };
}

// A link has its own session ID, even when several guests share a host.
// Reject unknown message types and never forward arbitrary player methods.
function validatePeerMessage(data, recipient, sessionId) {
    if (!isRecord(data) || data.protocol !== PROTOCOL_VERSION || !validId(sessionId)
        || data.sessionId !== sessionId || !['host', 'guest'].includes(recipient)) return null;
    const { type, nonce, proof, seq, rtt, drift, key } = data;
    switch (type) {
        case 'profile': return isRecord(data.profile) ? { type, profile: normalizeProfile(data.profile) } : null;
        case 'challenge': return validId(nonce) ? { type, nonce } : null;
        case 'proof': return typeof proof === 'string' && /^[A-Za-z0-9_-]{43}$/.test(proof) ? { type, proof } : null;
        case 'save-request': return validId(key) ? { type, key } : null;
        case 'save-accept': case 'save-decline': return { type };
    }
    if (recipient === 'host') {
        switch (type) {
            case 'request-sync': return { type };
            case 'edit': return validateQueueEdit(data);
            case 'control': return validateControlMessage(data);
            case 'ping': return validCounter(seq) && validLatency(rtt) && validDrift(drift)
                ? { type, seq, rtt, drift } : null;
        }
    } else {
        switch (type) {
            case 'approved': return { type };
            case 'pong': return validCounter(seq) ? { type, seq } : null;
            case 'sync': {
                const state = validateSyncState(data.state);
                return state ? { type, state, ...(data.immediate === true ? { immediate: true } : {}) } : null;
            }
            case 'queue': return validateQueueSnapshot(data);
            case 'queue-error': return ['stale', 'unavailable', 'busy', 'ambiguous'].includes(data.reason)
                ? { type, reason: data.reason } : null;
            case 'listeners': return Array.isArray(data.names) && data.names.length <= MAX_GUESTS
                && data.names.every(n => typeof n === 'string') ? { type, names: data.names.map(n => cleanName(n)) } : null;
        }
    }
    return null;
}
