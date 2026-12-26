// SpotifyP2P - Listen Together Extension
// Generated from src/ by npm run bundle. Install this file alone.
(function(root) {
    'use strict';
    const isCommonJS = typeof document === 'undefined' && typeof module !== 'undefined' && module.exports;
    const EXTENSION_KEY = '__spotifyP2P';
    if (!isCommonJS) root[EXTENSION_KEY]?.dispose?.();

    const PANEL_HTML = `<aside id="spotify-p2p-panel" aria-label="SpotifyP2P" inert>
    <header>
        <svg viewBox="0 0 28 28" width="28" height="28" aria-hidden="true">
            <circle fill="#1ed760" cx="14" cy="14" r="14"/>
            <path d="M6 12v4m4-8v12m4-10v8m4-12v16m4-11v6" stroke="#111" stroke-width="2.5" stroke-linecap="round"/>
        </svg>
        <strong>SpotifyP2P</strong><span id="p2p-version" class="muted"></span>
        <button id="p2p-close" class="icon" aria-label="Close panel">✕</button>
    </header>
    <div class="body">
        <section id="p2p-home">
            <h2>Listen together</h2>
            <p class="hint">PeerJS Cloud connects you, then disconnects. Playback stays peer-to-peer.</p>
            <label for="p2p-name">Display name <span class="muted"> · Optional</span></label>
            <input id="p2p-name" type="text" maxlength="32" placeholder="Host or Guest" autocomplete="off">
            <p class="small">Shown to your group. Saved on this device.</p>
            <button id="p2p-quick-host" class="primary">Host Session</button>
            <div class="or">or join</div>
            <form id="p2p-quick-form">
                <label for="p2p-pin">Your friend's code</label>
                <input id="p2p-pin" type="text" inputmode="numeric" autocomplete="off" placeholder="000000" required pattern="[0-9]{6}" maxlength="6">
                <button id="p2p-quick-join">Join Session</button>
            </form>
            <p id="p2p-quick-status" role="status" class="hint"></p>
            <button id="p2p-cancel" class="danger" hidden>Cancel</button>
            <div id="p2p-friends" hidden>
                <h3>Saved friends</h3>
                <p class="small">One friend hosts first. The other selects Join.</p>
                <div id="p2p-friend-list"></div>
            </div>
            <details id="p2p-advanced">
                <summary>Advanced options</summary>
                <p class="hint">Exchange long codes without PeerJS Cloud.</p>
                <div class="row">
                    <button id="p2p-host-btn">Host Manually</button>
                    <button id="p2p-join-btn">Join Manually</button>
                </div>
            </details>
        </section>
        <section id="p2p-join" hidden>
            <h2>Join manually</h2>
            <label for="p2p-join-offer">Host's offer</label>
            <textarea id="p2p-join-offer" placeholder="Paste the long code here…" rows="3"></textarea>
            <button id="p2p-join-connect" class="primary">Generate Response</button>
            <div id="p2p-join-response" hidden>
                <p class="hint">Send this response to the host.</p>
                <div id="p2p-join-answer" class="long-code"></div>
                <button id="p2p-join-copy">Copy Response</button>
            </div>
            <p id="p2p-join-error-text" class="hint" role="status"></p>
            <button id="p2p-join-back" class="danger">Back</button>
        </section>
        <section id="p2p-host" hidden>
            <div class="row title">
                <h2>Your session</h2>
                <span id="p2p-connection-label" class="status"></span>
            </div>
            <div id="p2p-invite-box" class="invite">
                <div id="p2p-invite-hint" class="muted"></div>
                <div id="p2p-invite"></div>
                <div class="row">
                    <span class="small">Expires in <strong id="p2p-countdown" role="timer"></strong></span>
                    <button id="p2p-copy-pin" class="compact primary" disabled>Copy Code</button>
                </div>
            </div>
            <div id="p2p-manual-host" hidden>
                <p class="hint">Send the offer to one friend.</p>
                <div id="p2p-host-offer" class="long-code"></div>
                <button id="p2p-host-copy" disabled>Copy Code</button>
                <label for="p2p-host-answer">Friend's response</label>
                <textarea id="p2p-host-answer" placeholder="Paste the response…" rows="3"></textarea>
                <button id="p2p-host-accept" class="primary">Accept Answer</button>
            </div>
            <p id="p2p-host-note" class="hint" role="status"></p>
            <div id="p2p-host-approval" class="invite" hidden>
                <div class="small">Wants to join</div>
                <strong id="p2p-request-name"></strong>
                <p class="hint" id="p2p-request-info"></p>
                <p class="small">Approved guests can control playback and edit your manually queued tracks.</p>
                <div class="row">
                    <button id="p2p-host-reject">Reject</button>
                    <button id="p2p-host-approve" class="primary">Approve Guest</button>
                </div>
            </div>
            <button id="p2p-cancel-invite" class="outline" hidden>Cancel invite</button>
            <div id="p2p-host-session">
                <div id="p2p-host-now-playing" class="track" hidden></div>
                <div id="p2p-host-guests"></div>
                <div class="row">
                    <button id="p2p-host-reconnect" class="primary">Invite a friend</button>
                    <button id="p2p-host-sync" disabled>Sync Now</button>
                </div>
                <details id="p2p-more-invites">
                    <summary>Other ways to invite</summary>
                    <div id="p2p-saved-invites"></div>
                    <button id="p2p-alternate"></button>
                </details>
            </div>
        </section>
        <section id="p2p-session" hidden>
            <div class="row title">
                <h2>Listening together</h2>
            </div>
            <p id="p2p-connection-label2" role="status" class="hint"></p>
            <div id="p2p-now-playing" class="track" hidden></div>
            <div id="p2p-peer-info"></div>
            <p class="small" id="p2p-listeners"></p>
            <button id="p2p-sync-btn" disabled>Sync Now</button>
            <button id="p2p-session-reconnect" class="primary" hidden>Reconnect</button>
        </section>
        <section id="p2p-controls" hidden>
            <div id="p2p-volume-row" class="row" hidden>
                <label for="p2p-volume">My volume</label>
                <input type="range" id="p2p-volume" min="0" max="100" step="1">
                <span id="p2p-volume-value"></span>
            </div>
            <div id="p2p-queue">
                <div class="row title">
                    <h3>Shared queue <span class="muted" id="p2p-queue-count"></span></h3>
                    <button class="compact" id="p2p-skip" hidden>Skip to next</button>
                </div>
                <p id="p2p-queue-hint" class="small"></p>
                <form id="p2p-queue-form" class="row">
                    <input type="text" id="p2p-queue-input" aria-label="Spotify track or episode link" placeholder="Paste a Spotify link" maxlength="2048" required>
                    <button id="p2p-queue-add" class="compact">Add</button>
                </form>
                <ol id="p2p-queue-list"></ol>
            </div>
        </section>
        <button id="p2p-host-leave" class="danger" hidden>End Session</button>
        <button id="p2p-session-leave" class="danger" hidden>Leave Session</button>
    </div>
</aside>`;
    const PANEL_CSS = `#spotify-p2p-panel {
    --accent: #1ed760;
    color-scheme: dark; font: 14px/1.4 'SpotifyMixUI', 'Circular', system-ui, sans-serif;
    position: fixed; inset: 0 0 0 auto; width: min(382px, 100vw); color: #fff;
    background: #121212; overflow: auto; z-index: 9999; overscroll-behavior: contain;
    transform: translateX(102%); transition: transform .2s ease; border-left: 1px solid #303030;
}
#spotify-p2p-panel.open { transform: translateX(0); box-shadow: -8px 0 42px #0008; }
#spotify-p2p-panel * { box-sizing: border-box; }
#spotify-p2p-panel [hidden] { display: none !important; }
#spotify-p2p-panel header, #spotify-p2p-panel .row { display: flex; align-items: center; gap: 8px; }
#spotify-p2p-panel header {
    position: sticky; top: 0; z-index: 1; padding: 12px 18px; font-size: 17px;
    background: #121212; border-bottom: 1px solid #303030;
}
#spotify-p2p-panel .body { padding: 20px; }
#spotify-p2p-panel h2, #spotify-p2p-panel h3 { margin: 0; font-weight: 750; color: white; }
#spotify-p2p-panel h2 { font-size: 23px; line-height: 1.2; letter-spacing: -.7px; }
#spotify-p2p-panel h3 { font-size: 17px; }
#spotify-p2p-panel .title { margin-bottom: 12px; justify-content: space-between; }
#spotify-p2p-panel .status { font-size: 12px; color: var(--accent); }
#spotify-p2p-panel .muted, #spotify-p2p-panel .hint, #spotify-p2p-panel .small { color: #bbb; font-size: 13px; }
#spotify-p2p-panel .hint { margin: 10px 0 16px; line-height: 1.5; overflow-wrap: anywhere; }
#spotify-p2p-panel .small { font-size: 12px; margin: 5px 0 10px; }
#spotify-p2p-panel p:empty { display: none; }
#spotify-p2p-panel label { font-weight: 650; font-size: 13px; display: block; }
#spotify-p2p-panel input:not([type=range]), #spotify-p2p-panel textarea, #spotify-p2p-panel .long-code {
    width: 100%; min-width: 0; padding: 11px 12px; margin: 6px 0; display: block;
    color: white; background: #1a1a1a; border: 1px solid #555; border-radius: 7px;
    font: inherit; user-select: text; resize: vertical;
}
#spotify-p2p-panel input::placeholder, #spotify-p2p-panel textarea::placeholder { color: #999; }
#spotify-p2p-panel .long-code { white-space: nowrap; overflow: auto; user-select: all; }
#spotify-p2p-panel input#p2p-pin, #spotify-p2p-panel #p2p-invite {
    text-align: center; font: bold 28px/1.25 ui-monospace, monospace;
    letter-spacing: 6px; padding-left: 16px; font-variant-numeric: tabular-nums;
}
#spotify-p2p-panel #p2p-invite { font-size: 36px; margin: 12px 0; user-select: all; }
#spotify-p2p-panel #p2p-invite.saved-name { font: bold 20px system-ui; letter-spacing: 0; padding: 0; }
#spotify-p2p-panel .invite {
    background: linear-gradient(160deg, #203d2a, #1c2320); padding: 16px;
    border: 1px solid #345e40; border-radius: 12px; text-align: center; overflow-wrap: anywhere;
}
#spotify-p2p-panel .invite .row { justify-content: space-between; }
#spotify-p2p-panel .invite .row span { margin: 0; }
#spotify-p2p-panel #p2p-countdown { color: white; font-variant-numeric: tabular-nums; }
#spotify-p2p-panel #p2p-request-name { font-size: 20px; }
#spotify-p2p-panel button {
    display: block; border: 0; width: 100%; margin: 6px 0; padding: 12px 10px;
    background: #303030; color: white; border-radius: 30px; cursor: pointer;
    line-height: 1.3; font-family: inherit; font-size: 13px; font-weight: 700;
}
#spotify-p2p-panel .row button { flex: 1; min-width: 0; }
#spotify-p2p-panel button.primary { background: var(--accent); color: #080808; }
#spotify-p2p-panel button.danger { color: #ff9696; border: 1px solid #774040; background: transparent; margin-top: 20px; }
#spotify-p2p-panel button.outline { color: #ddd; border: 1px solid #606060; background: transparent; margin-top: 12px; }
#spotify-p2p-panel button:hover:not(:disabled) { filter: brightness(1.2); box-shadow: inset 0 0 0 1px #ffffff45; }
#spotify-p2p-panel button:disabled { opacity: .45; cursor: default; }
#spotify-p2p-panel button.compact { width: auto; flex: none; padding: 8px 14px; font-size: 12px; }
#spotify-p2p-panel button.icon { width: 30px; height: 30px; flex: none; padding: 0; margin: 0; font-size: 16px; }
#spotify-p2p-panel #p2p-close { margin-left: auto; }
#spotify-p2p-panel :focus-visible { outline: 2px solid #fff; outline-offset: 2px; }
#spotify-p2p-panel .or { color: #bbb; display: flex; align-items: center; gap: 12px; font-size: 12px; margin: 18px 0; }
#spotify-p2p-panel .or::before, #spotify-p2p-panel .or::after { flex: 1; content: ''; height: 1px; background: #383838; }
#spotify-p2p-panel details, #p2p-friends, #p2p-controls { margin-top: 16px; padding-top: 14px; border-top: 1px solid #333; }
#spotify-p2p-panel summary { font-size: 13px; color: #ddd; cursor: pointer; font-weight: 600; }
#spotify-p2p-panel .peer, #spotify-p2p-panel .track {
    border-radius: 9px; background: #212121; padding: 12px; margin: 8px 0; overflow-wrap: anywhere;
}
#spotify-p2p-panel .peer .small { margin: 4px 0; }
#spotify-p2p-panel .peer .row { flex-wrap: wrap; }
#spotify-p2p-panel .peer button { margin: 2px 0; }
#spotify-p2p-panel .quality { font-size: 12px; color: #c2c2c2; font-variant-numeric: tabular-nums; }
#spotify-p2p-panel .quality[data-level=ok] { color: #70ea99; }
#spotify-p2p-panel .quality[data-level=warn] { color: #ffcc70; }
#spotify-p2p-panel .track { border-left: 3px solid var(--accent); }
#spotify-p2p-panel .item { flex: 1; min-width: 0; }
#spotify-p2p-panel .item > * { white-space: nowrap; text-overflow: ellipsis; overflow: hidden; display: block; }
#spotify-p2p-panel .friend { margin-top: 10px; }
#spotify-p2p-panel .friend strong { flex: 1; overflow-wrap: anywhere; min-width: 0; }
#p2p-volume-row { padding: 0 0 14px; border-bottom: 1px solid #333; margin-bottom: 16px; }
#p2p-volume { flex: 1; accent-color: #1ed760; width: auto; min-width: 0; }
#p2p-volume-value { color: #ddd; font-size: 12px; min-width: 34px; text-align: right; }
#p2p-queue-list { list-style: none; margin: 0; padding: 0; }
#p2p-queue-list li { border-bottom: 1px solid #303030; padding: 10px 0; }
#p2p-toast {
    position: fixed; right: 22px; bottom: 98px; z-index: 10100; pointer-events: none;
    background: #282828; border-left: 4px solid #1ed760; color: white; font: 14px/1.4 system-ui;
    padding: 13px 18px; border-radius: 6px; max-width: min(325px, 90vw); overflow-wrap: anywhere;
    box-shadow: 0 4px 16px #0006;
}
#p2p-toast.warning { border-left-color: #ffbb55; }
@media (prefers-reduced-motion: reduce) { #spotify-p2p-panel { transition: none; } }
#p2p-host-guests { max-height: min(320px, 44vh); overflow-y: auto; }
#p2p-queue-list { max-height: 36vh; overflow-y: auto; }
#p2p-listeners { overflow-wrap: anywhere; }
#spotify-p2p-panel #p2p-queue .title { margin: 0; }
#spotify-p2p-panel #p2p-queue-count { margin-left: 4px; font-weight: normal; }
@media (min-width: 740px) { #p2p-toast.beside { right: 398px; } }
#spotify-p2p-panel #p2p-version { font-size: 11px; color: #aaa; }
#spotify-p2p-panel .row.friend { flex-wrap: wrap; }
#spotify-p2p-panel .row.friend strong { min-width: 65px; }`;

    // src/protocol.js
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

    // src/friends.js
    // Pairing is opt-in on both devices. No Spotify identity, audio, IP, invite
    // history or queue is stored. Saved names are local labels, never credentials.
    const SETTINGS_KEY = 'spotify-p2p:preferences:v1';
    const MAX_FRIENDS = 32;
    let prefs;

    function readPrefs() {
        const result = { name: '', friends: [] };
        try {
            const saved = JSON.parse(root.localStorage.getItem(SETTINGS_KEY));
            result.name = cleanName(saved?.name, '').slice(0, 32);
            if (Array.isArray(saved?.friends)) {
                for (const contact of saved.friends) {
                    if (result.friends.length >= MAX_FRIENDS) break;
                    if (validId(contact?.key) && !result.friends.some(f => f.key === contact.key)) {
                        result.friends.push({ name: cleanName(contact.name, 'Friend'), key: contact.key });
                    }
                }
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

    // src/queue.js
    // Use the host's manually queued Spotify items. Never replace the whole queue,
    // send the host's playlist context, or mutate a guest's native queue.
    const QUEUE_ERRORS = {
        stale: 'The queue changed. Try that move again.',
        unavailable: 'Spotify could not update the queue. Start a track on the host and retry.',
        busy: 'The queue is updating. Try again in a moment.',
        ambiguous: 'Spotify has not identified these duplicates yet. Reorder them in Spotify.'
    };

    function parseQueueInput(value) {
        const text = String(value).trim();
        if (validQueueUri(text)) return text;
        try {
            const url = new URL(text);
            if (url.origin !== 'https://open.spotify.com') return null;
            const match = /^\/(?:intl-[a-zA-Z-]+\/)?(track|episode)\/([A-Za-z0-9]{22})\/?$/.exec(url.pathname);
            return match ? 'spotify:' + match[1] + ':' + match[2] : null;
        } catch {
            return null;
        }
    }

    function priorityItems(api) {
        const queued = api?.getQueue?.()?.queued;
        if (Array.isArray(queued)) return queued;
        const raw = Spicetify.Queue?.nextTracks;
        if (!Array.isArray(raw)) return null;
        return raw.filter(entry => entry?.provider === 'queue'
            || entry?.contextTrack?.metadata?.is_queued === 'true').map(entry => entry.contextTrack);
    }

    function sharedTrack(item) {
        const name = item.name || item.metadata?.title || item.uri;
        const artist = item.artists?.map(a => a.name).join(', ') || item.metadata?.artist_name || '';
        return { uri: item.uri, name: String(name).slice(0, 100), artist: String(artist).slice(0, 100) };
    }

    function readQueue() {
        const api = Spicetify.Platform.PlayerAPI;
        let queued;
        try { queued = priorityItems(api); } catch { queued = null; }
        const available = queued !== null;
        const shareable = (queued || []).filter(track => validQueueUri(track?.uri) && !track.isLocal);
        const refs = shareable.slice(0, MAX_QUEUE).map(({ uri, uid }) => ({ uri, uid: uid || '' }));
        const snapshot = {
            type: 'queue', items: shareable.slice(0, MAX_QUEUE).map(sharedTrack),
            more: shareable.length > MAX_QUEUE,
            canAdd: available && !!(api?.addToQueue || Spicetify.addToQueue),
            canMove: available && typeof api?.reorderQueue === 'function'
        };
        const ambiguous = new Set();
        for (const { uri, uid } of refs) {
            if (!uid && queued.filter(entry => entry?.uri === uri).length > 1) ambiguous.add(uri);
        }
        return { snapshot, refs, ambiguous };
    }

    function refreshQueue(target = null) {
        if (!room?.host) return;
        const { snapshot, refs, ambiguous } = readQueue();
        const signature = JSON.stringify([refs, snapshot, [...ambiguous]]);
        if (signature !== room.queueSignature) {
            room.queueSignature = signature;
            room.refs = refs;
            room.ambiguous = ambiguous;
            room.queue = { ...snapshot, revision: ++room.revision };
            renderQueue();
            broadcast(room.queue);
        } else if (target) {
            send(target, room.queue);
        }
    }

    function queueError(link, reason) {
        if (link) send(link, { type: 'queue-error', reason });
        else toast(QUEUE_ERRORS[reason], 'warning');
    }

    // Serialize Spotify mutations across all guests. Two simultaneous adds can
    // both succeed. A move based on an older ordering is explicitly rejected.
    function changeQueue(edit, link = null) {
        const owner = room;
        if (!owner?.host || (link && !ready(link))) return;
        if (owner.queuedEdits >= 10) return queueError(link, 'busy');
        owner.queuedEdits++;
        owner.queueTail = owner.queueTail.then(() => {
            if (room !== owner || (link && !ready(link))) return;
            return applyQueueEdit(owner, edit, link);
        }).catch(() => {
            if (owner === room) queueError(link, 'unavailable');
        }).finally(() => { owner.queuedEdits--; });
    }

    async function applyQueueEdit(owner, edit, link) {
        refreshQueue();
        const { queue, refs, ambiguous } = owner;
        const api = Spicetify.Platform.PlayerAPI;
        let apply;
        if (edit.action === 'add') {
            if (!queue.canAdd || queue.items.length >= MAX_QUEUE) return queueError(link, 'unavailable');
            const tracks = [{ uri: edit.uri }];
            apply = () => api?.addToQueue ? api.addToQueue(tracks) : Spicetify.addToQueue(tracks);
        } else {
            const from = refs[edit.index];
            const to = refs[edit.index + edit.direction];
            if (!queue.canMove || !from || !to || queue.revision !== edit.revision) {
                if (link) send(link, queue);
                return queueError(link, 'stale');
            }
            if (ambiguous.has(from.uri) || ambiguous.has(to.uri)) return queueError(link, 'ambiguous');
            apply = () => api.reorderQueue([from], edit.direction < 0 ? { before: to } : { after: to });
        }
        await withTimeout(apply(), 5000);
        // The Spotify queue event can arrive after the setter resolves.
        for (let i = 0; i < 15 && owner === room && owner.queue === queue; ++i) {
            refreshQueue();
            if (owner.queue === queue) await new Promise(resolve => setTimeout(resolve, 100));
        }
        if (owner === room && owner.queue === queue) queueError(link, 'unavailable');
    }

    function submitEdit(edit) {
        const normalized = validateQueueEdit(edit);
        if (!normalized || !room) return false;
        if (room.host) {
            void changeQueue(normalized);
            return true;
        }
        const host = hostLink();
        return ready(host) && send(host, normalized);
    }

    function canQueue() {
        return !!room?.queue?.canAdd && room.queue.items.length < MAX_QUEUE
            && (room.host || ready(hostLink()));
    }

    function addSharedTrack(uri) {
        if (!canQueue()) return toast('Shared queue unavailable or full.', 'warning');
        if (!submitEdit({ action: 'add', uri })) return toast('Use a Spotify track or episode link.', 'warning');
        $('queue-input').value = '';
        toast('Requested a queue update.');
    }

    function skipToNext() {
        if (!room?.queue?.items.length) return;
        if (room.host) Spicetify.Player.next();
        else requestControl({ action: 'next' });
    }

    function onQueueUpdate() {
        if (room?.host) refreshQueue();
    }

    // src/playback.js
    const DRIFT_THRESHOLD = 150;
    const HEARTBEAT_INTERVAL = 1000;
    const CONTROL_COOLDOWN = 80;
    const PLAYBACK_RETRY_DELAY = 30000;
    const PROBE_INTERVAL = 2000;
    const now = () => performance.now();

    function playerState() {
        const player = Spicetify.Player;
        const item = player.data?.item;
        if (!isPlayableSpotifyUri(item?.uri)) return null;
        const position = player.getProgress();
        if (!Number.isFinite(position)) return null;
        return {
            playing: !!player.isPlaying(), pos: Math.max(0, Math.min(MAX_TRACK_POSITION, Math.round(position))),
            uri: item.uri, name: item.name?.slice(0, MAX_METADATA_LENGTH) || null,
            artist: item.artists?.map(a => a.name).join(', ').slice(0, MAX_METADATA_LENGTH) || null,
            image: null, ts: Date.now()
        };
    }

    // Use only local elapsed time. The two computers' wall clocks need not agree.
    // Cap compensation so a stalled probe cannot cause a multi-second seek.
    function targetPosition(state, rtt, elapsed, duration) {
        const delay = state.playing ? Math.min(500, (rtt || 0) / 2) + Math.max(0, elapsed) : 0;
        const end = isFinitePosition(duration) && duration > 0 ? duration : MAX_TRACK_POSITION;
        return Math.round(Math.min(end, state.pos + delay));
    }

    // A single late heartbeat should not introduce an audible seek. Small drift
    // must persist in the same direction. Explicit player changes bypass this filter.
    function shouldCorrect(delta, previous, immediate = false, threshold = DRIFT_THRESHOLD) {
        if (!Number.isFinite(delta) || Math.abs(delta) <= threshold) return false;
        return immediate || Math.abs(delta) >= 500 ||
            (Math.abs(previous) > threshold && Math.sign(previous) === Math.sign(delta));
    }

    function median(values) {
        const sorted = [...values].sort((a, b) => a - b);
        return sorted[Math.floor(sorted.length / 2)];
    }

    function probe(link) {
        if (!link.approved || !live(link)) return;
        const seq = ++link.seq;
        link.probes.set(seq, now());
        if (link.probes.size > 5) link.probes.delete(link.probes.keys().next().value);
        send(link, { type: 'ping', seq, rtt: link.rtt, drift: link.drift });
    }

    function receivePong(link, seq) {
        if (!link.probes.has(seq)) return;
        const sample = now() - link.probes.get(seq);
        link.probes.delete(seq);
        if (sample < 0 || sample > 5000) return;
        link.samples.push(sample);
        if (link.samples.length > 5) link.samples.shift();
        link.rtt = Math.round(median(link.samples));
        renderQuality(link);
    }

    function syncHost(target = null, immediate = false) {
        if (!room?.host) return;
        const state = playerState();
        // Do not pull guests back to the old track while Spotify processes
        // their selection. Native events can publish the new track immediately.
        if (room.changingTrack && state?.uri !== room.changingTrack) return;
        renderTrack(state, true);
        if (!state) return;
        const payload = { type: 'sync', state, immediate };
        if (target) send(target, payload);
        else broadcast(payload);
    }

    function sampleProgress(position, playing, uri) {
        const at = now();
        const previous = room.progress;
        const duration = Spicetify.Player.getDuration?.();
        room.progress = { at, position, playing, uri, duration };
        if (!previous || uri !== previous.uri || playing !== previous.playing) return false;
        const prediction = previous.position + (previous.playing ? at - previous.at : 0);
        return Math.abs(position - prediction) > DRIFT_THRESHOLD;
    }

    function onProgress(event) {
        if (!room || !hasListeners()) return;
        const p = Spicetify.Player;
        const uri = p.data?.item?.uri;
        if (!uri) return;
        const pos = event?.data ?? p.getProgress();
        if (!isFinitePosition(pos) || !isPlayableSpotifyUri(uri)) return;
        if (!sampleProgress(pos, p.isPlaying(), uri)) return;
        if (room.host) syncHost(null, true);
        else requestControl({ action: 'seek', pos: Math.round(pos) });
    }

    function onTrackChange() {
        if (!room) return;
        const previous = room.progress;
        room.progress = null;
        const state = playerState();
        if (room.host) {
            syncHost(null, true);
            refreshQueue();
        } else if (state && ready(hostLink())) {
            // A guest's personal queue may auto-advance just before the host's queue.
            // Let the host choose the next song at a natural track boundary.
            if (previous?.playing && previous.duration > 0 &&
                previous.duration - previous.position <= 1200) {
                send(hostLink(), { type: 'request-sync' });
            } else {
                requestControl({ action: 'play-uri', uri: state.uri });
            }
        }
        if (state && room) sampleProgress(state.pos, state.playing, state.uri);
    }

    function onPlayPause() {
        if (!room) return;
        const state = playerState();
        if (!state) return;
        sampleProgress(state.pos, state.playing, state.uri);
        if (room.host) syncHost(null, true);
        else requestControl({ action: state.playing ? 'play' : 'pause' });
    }

    function matchesControl(control, state) {
        switch (control.action) {
            case 'play': return state.playing;
            case 'pause': return !state.playing;
            case 'play-uri': return state.uri === control.uri;
            case 'seek': return Math.abs(control.pos - state.pos) < 500;
            case 'next': return state.uri !== control.previousUri;
            default: return false;
        }
    }

    function requestControl(control) {
        const link = hostLink();
        if (!ready(link) || link.applying) return;
        // A track selection often emits songchange and play in the same turn.
        // playUri already starts the selected track, so do not resume the old one.
        if (control.action === 'play' && link.requested?.action === 'play-uri'
            && now() < link.requested.until && link.requested.uri === Spicetify.Player.data?.item?.uri) return;
        const echo = link.echo;
        if (echo && now() < echo.until) {
            const expected = echo.pos + (echo.playing ? now() - echo.at : 0);
            if (control.action === 'seek' && Math.min(Math.abs(control.pos - expected),
                Math.abs(control.pos - echo.pos)) <= DRIFT_THRESHOLD) return;
            if (control.action === 'play-uri' && control.uri === echo.uri) return;
            if (control.action === (echo.playing ? 'play' : 'pause')) return;
        }
        if (send(link, { type: 'control', ...control })) {
            link.echo = null;
            link.requested = { ...control, previousUri: Spicetify.Player.data?.item?.uri, until: now() + 700 };
        }
    }

    function enqueueControl(link, control) {
        const owner = link.owner;
        if (owner.queuedControls >= 12) return;
        owner.queuedControls++;
        owner.controlTail = owner.controlTail.then(() => applyControl(link, control))
            .finally(() => { owner.queuedControls--; });
    }

    async function applyControl(link, control) {
        if (!ready(link)) return;
        const player = Spicetify.Player;
        try {
            switch (control.action) {
                case 'play': await player.play(); break;
                case 'pause': await player.pause(); break;
                case 'next': await player.next(); break;
                case 'prev': await player.back(); break;
                case 'play-uri':
                    if (player.data?.item?.uri !== control.uri) {
                        link.owner.changingTrack = control.uri;
                        try {
                            await withTimeout(player.playUri(control.uri), 8000);
                            const deadline = now() + 2500;
                            while (live(link) && player.data?.item?.uri !== control.uri && now() < deadline) {
                                await new Promise(resolve => setTimeout(resolve, 50));
                            }
                            if (player.data?.item?.uri !== control.uri) throw new Error('Track unavailable');
                        } finally {
                            link.owner.changingTrack = null;
                        }
                    } else if (!player.isPlaying()) player.play();
                    break;
                case 'seek': {
                    const duration = player.getDuration?.();
                    await player.seek(Math.round(duration > 0 ? Math.min(control.pos, duration) : control.pos));
                    break;
                }
            }
            // Native changes normally trigger an event. Also sample once for clients
            // that do not report seeks, or take a tick to commit player state.
            if (ready(link)) link.owner.timers.schedule('post-control', 100, () => syncHost());
        } catch {
            if (ready(link)) {
                syncHost();
                toast('Spotify could not apply this playback request.', 'warning');
            }
        }
    }

    async function applySync(link, state, immediate = false) {
        if (!ready(link) || !state.uri) return;
        // A paused seek can land between our polls. Sample before a heartbeat
        // has a chance to overwrite this local action.
        if (!link.applying && Spicetify.Player.data?.item?.uri === state.uri
            && !Spicetify.Player.isPlaying()) onProgress();
        if (link.requested && now() < link.requested.until && !matchesControl(link.requested, state)) return;
        link.requested = null;
        link.pending = { state, received: now(), immediate: immediate || link.pending?.immediate };
        if (link.applying) return;
        link.applying = true;
        const p = Spicetify.Player;
        let loading;
        try {
            while (ready(link) && link.pending) {
                const next = link.pending;
                link.pending = null;
                const { state: desired, received } = next;
                if (link.blocked?.uri === desired.uri && now() < link.blocked.until) continue;
                loading = desired.uri;
                const change = p.data?.item?.uri !== desired.uri;
                if (change) {
                    link.drift = null;
                    renderQuality(link);
                    await withTimeout(p.playUri(desired.uri), 10000);
                    const deadline = now() + 3000;
                    while (ready(link) && p.data?.item?.uri !== desired.uri && now() < deadline
                        && (!link.pending || link.pending.state.uri === desired.uri)) {
                        await new Promise(resolve => setTimeout(resolve, 50));
                    }
                    if (!ready(link)) return;
                    if (p.data?.item?.uri !== desired.uri) {
                        if (link.pending && link.pending.state.uri !== desired.uri) continue;
                        throw new Error('Spotify did not load the track');
                    }
                    link.blocked = null;
                    if (link.pending) { link.pending.immediate = true; continue; }
                }
                if (now() - received > 4000) {
                    send(link, { type: 'request-sync' });
                    continue;
                }
                const target = targetPosition(desired, link.rtt, now() - received, p.getDuration?.());
                const delta = Math.round(p.getProgress() - target);
                const correcting = shouldCorrect(delta, link.lastDelta,
                    next.immediate || change || !desired.playing || desired.playing !== p.isPlaying());
                link.lastDelta = correcting ? null : delta;
                link.drift = validDrift(delta) ? delta : null;
                if (correcting || desired.playing !== p.isPlaying()) {
                    link.echo = { ...desired, pos: target, at: now(), until: now() + 1000 };
                    if (correcting) await p.seek(target);
                    if (!ready(link) || link.pending) continue;
                    if (desired.playing !== p.isPlaying()) await p[desired.playing ? 'play' : 'pause']();
                    if (!ready(link)) return;
                }
                sampleProgress(p.getProgress(), p.isPlaying(), desired.uri);
                renderTrack(desired, false);
                renderQuality(link);
            }
        } catch {
            if (ready(link)) {
                link.blocked = { uri: loading, until: now() + PLAYBACK_RETRY_DELAY };
                link.drift = null;
                renderQuality(link);
                toast('This track may be unavailable on your account. Sync Now retries.', 'warning');
            }
        } finally {
            link.applying = false;
        }
    }

    function manualSync() {
        if (!room) return;
        if (room.host) {
            syncHost(null, true);
            refreshQueue();
        } else if (ready(hostLink())) {
            hostLink().blocked = null;
            hostLink().requested = null;
            send(hostLink(), { type: 'request-sync' });
        }
    }

    // Volume is a local UI convenience only. There is deliberately no volume
    // message, volume restoration, or volume write on join, sync, or disconnect.
    function refreshVolume() {
        const player = Spicetify.Player;
        let volume;
        try { volume = player.getVolume?.(); } catch { /* No active device yet. */ }
        const enabled = typeof player.setVolume === 'function' && Number.isFinite(volume) && volume >= 0 && volume <= 1;
        visible('volume-row', enabled);
        if (enabled && !$('volume').matches(':active')) {
            $('volume').value = Math.round(volume * 100);
            $('volume-value').textContent = $('volume').value + '%';
        }
    }

    // src/room.js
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

    function newRoom(host, mode) {
        leave();
        const owner = {
            host, mode, links: new Set(), timers: createTimerRegistry(), serial: 0,
            name: prefs.name || (host ? 'Host' : 'Guest'), pending: null,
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

    function newLink(mode, friend = null) {
        if (room.pending || room.links.size >= MAX_GUESTS) return null;
        const link = {
            owner: room, serial: ++room.serial, mode, friend,
            id: createSessionId(), timers: createTimerRegistry(),
            opened: false, approved: false, verified: !friend, recovering: false,
            profile: null, rtt: null, drift: null, samples: [], probes: new Map(),
            seq: 0, lastRx: now(), lastProbe: 0,
            recent: new Map(), windowStart: now(), messageCount: 0
        };
        room.links.add(link);
        room.pending = link;
        return link;
    }

    function release(link) {
        // Invalidate before close. PeerJS can emit synchronously during destroy.
        const owner = link.owner;
        if (!owner.links.delete(link)) return;
        if (owner.pending === link) owner.pending = null;
        link.timers.clearAll();
        link.pending = null;
        try { link.channel?.close(); } catch {}
        try { link.peer?.destroy(); } catch {}
        try { link.pc?.close(); } catch {}
    }

    function endRoom() {
        const owner = room;
        if (!owner) return;
        room = null;
        clearInterval(owner.heartbeat);
        clearInterval(owner.pausedPoll);
        owner.timers.clearAll();
        for (const link of owner.links) release(link);
    }

    function leave() {
        endRoom();
        if ($('home')) resetPanel();
    }

    function failLink(link, reason) {
        if (!live(link)) return;
        const owner = room;
        const wasPending = owner.pending === link;
        release(link);
        if (owner.host && (owner.links.size || link.opened || owner.hadGuests)) {
            if (wasPending) clearInvite();
            updateListeners();
            renderRoom();
            $('host-note').textContent = reason;
        } else if (!owner.host && link.opened) {
            endRoom();
            resetPanel();
            view('session');
            $('connection-label2').textContent = reason;
            $('session-reconnect').onclick = () => {
                leave();
                if (link.friend && prefs.friends.includes(link.friend)) startQuick(null, link.friend, false);
                else if (link.mode === 'manual') view('join');
                else $('pin').focus();
            };
            $('session-reconnect').textContent = link.friend ? 'Rejoin saved friend' : 'Reconnect';
            visible('session-reconnect', true);
        } else if (!owner.host && link.mode === 'manual') {
            leave();
            view('join');
            $('join-error-text').textContent = reason;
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
        // Keep the data connection, but release the ID and signaling socket now.
        link.peer?.disconnect();
        if (room.host) clearInvite();
        else {
            $('pin').value = '';
            $('join-offer').value = '';
            $('join-answer').textContent = '';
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
            $('spotify-p2p-panel').scrollTop = 0;
            toast(profile.name + ' wants to join.');
        }
        renderRoom();
    }

    function approve() {
        const link = room?.pending;
        if (!room?.host || !link?.verified || !link.profile || link.recovering) return;
        if (!send(link, { type: 'profile', profile: { name: room.name } }) ||
            !send(link, { type: 'approved' })) return failLink(link, 'Could not approve guest.');
        link.approved = true;
        room.pending = null;
        room.hadGuests = true;
        const state = playerState();
        if (state && !room.progress) sampleProgress(state.pos, state.playing, state.uri);
        link.lastRx = now();
        $('host-note').textContent = '';
        updateListeners();
        refreshQueue(link);
        syncHost(link, true);
        renderRoom();
    }

    function approvedByHost(link) {
        if (link.approved || !link.profile || !link.verified) return;
        link.approved = true;
        link.lastRx = link.lastProbe = now();
        room.pending = null;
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

    // src/transport.js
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

    // src/panel.js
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

    // src/main.js
    function mountTopbarButton() {
        const icon = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/></svg>';
        topbarButton = new Spicetify.Topbar.Button('SpotifyP2P', icon, togglePanel, false, true);
        topbarButton.element.id = 'spotify-p2p-topbar-toggle';
    }

    let topbarButton;
    let menuItem;
    let queueEvents;
    let disposed = false;
    let initTimer;
    const playerEvents = { songchange: onTrackChange, onplaypause: onPlayPause, onprogress: onProgress };

    function dispose() {
        disposed = true;
        clearTimeout(initTimer);
        clearTimeout(toastTimer);
        endRoom();
        for (const [event, handler] of Object.entries(playerEvents)) {
            root.Spicetify?.Player?.removeEventListener?.(event, handler);
        }
        queueEvents?.removeListener?.('queue_update', onQueueUpdate);
        menuItem?.deregister?.();
        topbarButton?.tippy?.destroy?.();
        topbarButton?.element?.remove();
        for (const id of ['spotify-p2p-container', 'spotify-p2p-styles', 'p2p-toast']) {
            document.getElementById(id)?.remove();
        }
    }

    function init() {
        if (disposed) return;
        if (!root.Spicetify?.Player || !Spicetify.Platform || !Spicetify.Topbar?.Button || !document.body) {
            initTimer = setTimeout(init, 100);
            return;
        }
        prefs = readPrefs();
        createUI();
        mountTopbarButton();
        for (const [event, handler] of Object.entries(playerEvents)) Spicetify.Player.addEventListener(event, handler);
        queueEvents = Spicetify.Platform.PlayerAPI?._events;
        queueEvents?.addListener?.('queue_update', onQueueUpdate);
        if (Spicetify.ContextMenu?.Item) {
            menuItem = new Spicetify.ContextMenu.Item('Add to shared queue',
                uris => addSharedTrack(uris[0]),
                uris => canQueue() && uris?.length === 1 && validQueueUri(uris[0]), 'addToQueue');
            menuItem.register();
        }
    }

    if (isCommonJS) {
        module.exports = {
            PROTOCOL_VERSION, ProtocolError, createPeerMessage, createSessionTracker,
            createTimerRegistry, createSessionId, createSignalEnvelope, decode, encode,
            getSignalErrorMessage, hasIceCandidate, isFinitePosition, isPlayableSpotifyUri,
            normalizeProfile, parseSignalEnvelope, validateControlMessage, validatePeerMessage,
            validateSyncState, validateQueueEdit, validateQueueSnapshot, parseQueueInput,
            targetPosition, shouldCorrect, timeLeft, median, DRIFT_THRESHOLD, MAX_QUEUE, MAX_GUESTS
        };
        return;
    }

    root[EXTENSION_KEY] = { dispose };
    init();

    // Bundled PeerJS 1.5.5
    /* peerjs/LICENSE
Copyright (c) 2015 Michelle Bu and Eric Zhang, http://peerjs.com

(The MIT License)

Permission is hereby granted, free of charge, to any person obtaining
a copy of this software and associated documentation files (the
"Software"), to deal in the Software without restriction, including
without limitation the rights to use, copy, modify, merge, publish,
distribute, sublicense, and/or sell copies of the Software, and to
permit persons to whom the Software is furnished to do so, subject to
the following conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE
LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION
OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION
WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

peerjs-js-binarypack/LICENSE
Copyright (c) 2012 Eric Zhang, http://binaryjs.com

(The MIT License)

Permission is hereby granted, free of charge, to any person obtaining
a copy of this software and associated documentation files (the
"Software"), to deal in the Software without restriction, including
without limitation the rights to use, copy, modify, merge, publish,
distribute, sublicense, and/or sell copies of the Software, and to
permit persons to whom the Software is furnished to do so, subject to
the following conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE
LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION
OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION
WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

eventemitter3/LICENSE
The MIT License (MIT)

Copyright (c) 2014 Arnout Kazemier

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

webrtc-adapter/LICENSE.md
Copyright (c) 2014, The WebRTC project authors. All rights reserved.
Copyright (c) 2018, The adapter.js project authors. All rights reserved.

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are
met:

  * Redistributions of source code must retain the above copyright
    notice, this list of conditions and the following disclaimer.

  * Redistributions in binary form must reproduce the above copyright
    notice, this list of conditions and the following disclaimer in
    the documentation and/or other materials provided with the
    distribution.

  * Neither the name of Google nor the names of its contributors may
    be used to endorse or promote products derived from this software
    without specific prior written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS
"AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT
LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR
A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT
HOLDER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL,
SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT
LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE,
DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY
THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
(INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.

sdp/LICENSE
Copyright (c) 2017 Philipp Hancke

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

@msgpack/msgpack/LICENSE
Copyright 2019 The MessagePack Community.

Permission to use, copy, modify, and/or distribute this software for any purpose with or without fee is hereby granted, provided that the above copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE. */
    function loadPeerJS() {
        if (!PeerClass) (()=>{function e(e,t,n,r){Object.defineProperty(e,t,{get:n,set:r,enumerable:!0,configurable:!0})}function t(e){return e&&e.__esModule?e.default:e}class n{constructor(){this.chunkedMTU=16300,this._dataCount=1,this.chunk=e=>{let t=[],n=e.byteLength,r=Math.ceil(n/this.chunkedMTU),i=0,s=0;for(;s<n;){let o=Math.min(n,s+this.chunkedMTU),a=e.slice(s,o),c={__peerData:this._dataCount,n:i,data:a,total:r};t.push(c),s=o,i++}return this._dataCount++,t}}}class r{append_buffer(e){this.flush(),this._parts.push(e)}append(e){this._pieces.push(e)}flush(){if(this._pieces.length>0){let e=new Uint8Array(this._pieces);this._parts.push(e),this._pieces=[]}}toArrayBuffer(){let e=[];for(let t of this._parts)e.push(t);return function(e){let t=0;for(let n of e)t+=n.byteLength;let n=new Uint8Array(t),r=0;for(let t of e){let e=new Uint8Array(t.buffer,t.byteOffset,t.byteLength);n.set(e,r),r+=t.byteLength}return n}(e).buffer}constructor(){this.encoder=new TextEncoder,this._pieces=[],this._parts=[]}}function i(e){return new o(e).unpack()}function s(e){let t=new a,n=t.pack(e);return n instanceof Promise?n.then(()=>t.getBuffer()):t.getBuffer()}class o{unpack(){let e,t=this.unpack_uint8();if(t<128)return t;if((224^t)<32)return(224^t)-32;if((e=160^t)<=15)return this.unpack_raw(e);if((e=176^t)<=15)return this.unpack_string(e);if((e=144^t)<=15)return this.unpack_array(e);if((e=128^t)<=15)return this.unpack_map(e);switch(t){case 192:return null;case 193:case 212:case 213:case 214:case 215:return;case 194:return!1;case 195:return!0;case 202:return this.unpack_float();case 203:return this.unpack_double();case 204:return this.unpack_uint8();case 205:return this.unpack_uint16();case 206:return this.unpack_uint32();case 207:return this.unpack_uint64();case 208:return this.unpack_int8();case 209:return this.unpack_int16();case 210:return this.unpack_int32();case 211:return this.unpack_int64();case 216:return e=this.unpack_uint16(),this.unpack_string(e);case 217:return e=this.unpack_uint32(),this.unpack_string(e);case 218:return e=this.unpack_uint16(),this.unpack_raw(e);case 219:return e=this.unpack_uint32(),this.unpack_raw(e);case 220:return e=this.unpack_uint16(),this.unpack_array(e);case 221:return e=this.unpack_uint32(),this.unpack_array(e);case 222:return e=this.unpack_uint16(),this.unpack_map(e);case 223:return e=this.unpack_uint32(),this.unpack_map(e)}}unpack_uint8(){let e=255&this.dataView[this.index];return this.index++,e}unpack_uint16(){let e=this.read(2),t=(255&e[0])*256+(255&e[1]);return this.index+=2,t}unpack_uint32(){let e=this.read(4),t=((256*e[0]+e[1])*256+e[2])*256+e[3];return this.index+=4,t}unpack_uint64(){let e=this.read(8),t=((((((256*e[0]+e[1])*256+e[2])*256+e[3])*256+e[4])*256+e[5])*256+e[6])*256+e[7];return this.index+=8,t}unpack_int8(){let e=this.unpack_uint8();return e<128?e:e-256}unpack_int16(){let e=this.unpack_uint16();return e<32768?e:e-65536}unpack_int32(){let e=this.unpack_uint32();return e<0x80000000?e:e-0x100000000}unpack_int64(){let e=this.unpack_uint64();return e<0x8000000000000000?e:e-0xffffffffffffffff}unpack_raw(e){if(this.length<this.index+e)throw Error(`BinaryPackFailure: index is out of range ${this.index} ${e} ${this.length}`);let t=this.dataBuffer.slice(this.index,this.index+e);return this.index+=e,t}unpack_string(e){let t,n,r=this.read(e),i=0,s="";for(;i<e;)(t=r[i])<160?(n=t,i++):(192^t)<32?(n=(31&t)<<6|63&r[i+1],i+=2):(224^t)<16?(n=(15&t)<<12|(63&r[i+1])<<6|63&r[i+2],i+=3):(n=(7&t)<<18|(63&r[i+1])<<12|(63&r[i+2])<<6|63&r[i+3],i+=4),s+=String.fromCodePoint(n);return this.index+=e,s}unpack_array(e){let t=Array(e);for(let n=0;n<e;n++)t[n]=this.unpack();return t}unpack_map(e){let t={};for(let n=0;n<e;n++)t[this.unpack()]=this.unpack();return t}unpack_float(){let e=this.unpack_uint32();return(0==e>>31?1:-1)*(8388607&e|8388608)*2**((e>>23&255)-127-23)}unpack_double(){let e=this.unpack_uint32(),t=this.unpack_uint32(),n=(e>>20&2047)-1023;return(0==e>>31?1:-1)*((1048575&e|1048576)*2**(n-20)+t*2**(n-52))}read(e){let t=this.index;if(t+e<=this.length)return this.dataView.subarray(t,t+e);throw Error("BinaryPackFailure: read index out of range")}constructor(e){this.index=0,this.dataBuffer=e,this.dataView=new Uint8Array(this.dataBuffer),this.length=this.dataBuffer.byteLength}}class a{getBuffer(){return this._bufferBuilder.toArrayBuffer()}pack(e){if("string"==typeof e)this.pack_string(e);else if("number"==typeof e)Math.floor(e)===e?this.pack_integer(e):this.pack_double(e);else if("boolean"==typeof e)!0===e?this._bufferBuilder.append(195):!1===e&&this._bufferBuilder.append(194);else if(void 0===e)this._bufferBuilder.append(192);else if("object"==typeof e)if(null===e)this._bufferBuilder.append(192);else{let t=e.constructor;if(e instanceof Array){let t=this.pack_array(e);if(t instanceof Promise)return t.then(()=>this._bufferBuilder.flush())}else if(e instanceof ArrayBuffer)this.pack_bin(new Uint8Array(e));else if("BYTES_PER_ELEMENT"in e)this.pack_bin(new Uint8Array(e.buffer,e.byteOffset,e.byteLength));else if(e instanceof Date)this.pack_string(e.toString());else if(e instanceof Blob)return e.arrayBuffer().then(e=>{this.pack_bin(new Uint8Array(e)),this._bufferBuilder.flush()});else if(t==Object||t.toString().startsWith("class")){let t=this.pack_object(e);if(t instanceof Promise)return t.then(()=>this._bufferBuilder.flush())}else throw Error(`Type "${t.toString()}" not yet supported`)}else throw Error(`Type "${typeof e}" not yet supported`);this._bufferBuilder.flush()}pack_bin(e){let t=e.length;if(t<=15)this.pack_uint8(160+t);else if(t<=65535)this._bufferBuilder.append(218),this.pack_uint16(t);else if(t<=0xffffffff)this._bufferBuilder.append(219),this.pack_uint32(t);else throw Error("Invalid length");this._bufferBuilder.append_buffer(e)}pack_string(e){let t=this._textEncoder.encode(e),n=t.length;if(n<=15)this.pack_uint8(176+n);else if(n<=65535)this._bufferBuilder.append(216),this.pack_uint16(n);else if(n<=0xffffffff)this._bufferBuilder.append(217),this.pack_uint32(n);else throw Error("Invalid length");this._bufferBuilder.append_buffer(t)}pack_array(e){let t=e.length;if(t<=15)this.pack_uint8(144+t);else if(t<=65535)this._bufferBuilder.append(220),this.pack_uint16(t);else if(t<=0xffffffff)this._bufferBuilder.append(221),this.pack_uint32(t);else throw Error("Invalid length");let n=r=>{if(r<t){let t=this.pack(e[r]);return t instanceof Promise?t.then(()=>n(r+1)):n(r+1)}};return n(0)}pack_integer(e){if(e>=-32&&e<=127)this._bufferBuilder.append(255&e);else if(e>=0&&e<=255)this._bufferBuilder.append(204),this.pack_uint8(e);else if(e>=-128&&e<=127)this._bufferBuilder.append(208),this.pack_int8(e);else if(e>=0&&e<=65535)this._bufferBuilder.append(205),this.pack_uint16(e);else if(e>=-32768&&e<=32767)this._bufferBuilder.append(209),this.pack_int16(e);else if(e>=0&&e<=0xffffffff)this._bufferBuilder.append(206),this.pack_uint32(e);else if(e>=-0x80000000&&e<=0x7fffffff)this._bufferBuilder.append(210),this.pack_int32(e);else if(e>=-0x8000000000000000&&e<=0x8000000000000000)this._bufferBuilder.append(211),this.pack_int64(e);else if(e>=0&&e<=0xffffffffffffffff)this._bufferBuilder.append(207),this.pack_uint64(e);else throw Error("Invalid integer")}pack_double(e){let t=0;e<0&&(t=1,e=-e);let n=Math.floor(Math.log(e)/Math.LN2),r=Math.floor((e/2**n-1)*0x10000000000000),i=t<<31|n+1023<<20|r/0x100000000&1048575;this._bufferBuilder.append(203),this.pack_int32(i),this.pack_int32(r%0x100000000)}pack_object(e){let t=Object.keys(e),n=t.length;if(n<=15)this.pack_uint8(128+n);else if(n<=65535)this._bufferBuilder.append(222),this.pack_uint16(n);else if(n<=0xffffffff)this._bufferBuilder.append(223),this.pack_uint32(n);else throw Error("Invalid length");let r=n=>{if(n<t.length){let i=t[n];if(e.hasOwnProperty(i)){this.pack(i);let t=this.pack(e[i]);if(t instanceof Promise)return t.then(()=>r(n+1))}return r(n+1)}};return r(0)}pack_uint8(e){this._bufferBuilder.append(e)}pack_uint16(e){this._bufferBuilder.append(e>>8),this._bufferBuilder.append(255&e)}pack_uint32(e){let t=0|e;this._bufferBuilder.append((0xff000000&t)>>>24),this._bufferBuilder.append((0xff0000&t)>>>16),this._bufferBuilder.append((65280&t)>>>8),this._bufferBuilder.append(255&t)}pack_uint64(e){let t=e/0x100000000,n=e%0x100000000;this._bufferBuilder.append((0xff000000&t)>>>24),this._bufferBuilder.append((0xff0000&t)>>>16),this._bufferBuilder.append((65280&t)>>>8),this._bufferBuilder.append(255&t),this._bufferBuilder.append((0xff000000&n)>>>24),this._bufferBuilder.append((0xff0000&n)>>>16),this._bufferBuilder.append((65280&n)>>>8),this._bufferBuilder.append(255&n)}pack_int8(e){this._bufferBuilder.append(255&e)}pack_int16(e){this._bufferBuilder.append((65280&e)>>8),this._bufferBuilder.append(255&e)}pack_int32(e){this._bufferBuilder.append(e>>>24&255),this._bufferBuilder.append((0xff0000&e)>>>16),this._bufferBuilder.append((65280&e)>>>8),this._bufferBuilder.append(255&e)}pack_int64(e){let t=Math.floor(e/0x100000000),n=e%0x100000000;this._bufferBuilder.append((0xff000000&t)>>>24),this._bufferBuilder.append((0xff0000&t)>>>16),this._bufferBuilder.append((65280&t)>>>8),this._bufferBuilder.append(255&t),this._bufferBuilder.append((0xff000000&n)>>>24),this._bufferBuilder.append((0xff0000&n)>>>16),this._bufferBuilder.append((65280&n)>>>8),this._bufferBuilder.append(255&n)}constructor(){this._bufferBuilder=new r,this._textEncoder=new TextEncoder}}"use strict";let c=!0,p=!0;function d(e,t,n){let r=e.match(t);return r&&r.length>=n&&parseInt(r[n],10)}function l(e,t,n){if(!e.RTCPeerConnection)return;let r=e.RTCPeerConnection.prototype,i=r.addEventListener;r.addEventListener=function(e,r){if(e!==t)return i.apply(this,arguments);let s=e=>{let t=n(e);t&&(r.handleEvent?r.handleEvent(t):r(t))};return this._eventMap=this._eventMap||{},this._eventMap[t]||(this._eventMap[t]=new Map),this._eventMap[t].set(r,s),i.apply(this,[e,s])};let s=r.removeEventListener;r.removeEventListener=function(e,n){if(e!==t||!this._eventMap||!this._eventMap[t]||!this._eventMap[t].has(n))return s.apply(this,arguments);let r=this._eventMap[t].get(n);return this._eventMap[t].delete(n),0===this._eventMap[t].size&&delete this._eventMap[t],0===Object.keys(this._eventMap).length&&delete this._eventMap,s.apply(this,[e,r])},Object.defineProperty(r,"on"+t,{get(){return this["_on"+t]},set(e){this["_on"+t]&&(this.removeEventListener(t,this["_on"+t]),delete this["_on"+t]),e&&this.addEventListener(t,this["_on"+t]=e)},enumerable:!0,configurable:!0})}function h(e){return"boolean"!=typeof e?Error("Argument type: "+typeof e+". Please use a boolean."):(c=e,e?"adapter.js logging disabled":"adapter.js logging enabled")}function u(e){return"boolean"!=typeof e?Error("Argument type: "+typeof e+". Please use a boolean."):(p=!e,"adapter.js deprecation warnings "+(e?"disabled":"enabled"))}function f(){"object"==typeof window&&(c||"undefined"!=typeof console&&"function"==typeof console.log&&console.log.apply(console,arguments))}function m(e,t){p&&console.warn(e+" is deprecated, please use "+t+" instead.")}function _(e){return"[object Object]"===Object.prototype.toString.call(e)}function g(e,t,n){let r=n?"outbound-rtp":"inbound-rtp",i=new Map;if(null===t)return i;let s=[];return e.forEach(e=>{"track"===e.type&&e.trackIdentifier===t.id&&s.push(e)}),s.forEach(t=>{e.forEach(n=>{n.type===r&&n.trackId===t.id&&function e(t,n,r){!n||r.has(n.id)||(r.set(n.id,n),Object.keys(n).forEach(i=>{i.endsWith("Id")?e(t,t.get(n[i]),r):i.endsWith("Ids")&&n[i].forEach(n=>{e(t,t.get(n),r)})}))}(e,n,i)})}),i}"use strict";var y={};function C(e,t){let n=e&&e.navigator;if(!n.mediaDevices)return;let r=function(e){if("object"!=typeof e||e.mandatory||e.optional)return e;let t={};return Object.keys(e).forEach(n=>{if("require"===n||"advanced"===n||"mediaSource"===n)return;let r="object"==typeof e[n]?e[n]:{ideal:e[n]};void 0!==r.exact&&"number"==typeof r.exact&&(r.min=r.max=r.exact);let i=function(e,t){return e?e+t.charAt(0).toUpperCase()+t.slice(1):"deviceId"===t?"sourceId":t};if(void 0!==r.ideal){t.optional=t.optional||[];let e={};"number"==typeof r.ideal?(e[i("min",n)]=r.ideal,t.optional.push(e),(e={})[i("max",n)]=r.ideal):e[i("",n)]=r.ideal,t.optional.push(e)}void 0!==r.exact&&"number"!=typeof r.exact?(t.mandatory=t.mandatory||{},t.mandatory[i("",n)]=r.exact):["min","max"].forEach(e=>{void 0!==r[e]&&(t.mandatory=t.mandatory||{},t.mandatory[i(e,n)]=r[e])})}),e.advanced&&(t.optional=(t.optional||[]).concat(e.advanced)),t},i=function(e,i){if(t.version>=61)return i(e);if((e=JSON.parse(JSON.stringify(e)))&&"object"==typeof e.audio){let t=function(e,t,n){t in e&&!(n in e)&&(e[n]=e[t],delete e[t])};t((e=JSON.parse(JSON.stringify(e))).audio,"autoGainControl","googAutoGainControl"),t(e.audio,"noiseSuppression","googNoiseSuppression"),e.audio=r(e.audio)}if(e&&"object"==typeof e.video){let s=e.video.facingMode;s=s&&("object"==typeof s?s:{ideal:s});let o=t.version<66;if(s&&("user"===s.exact||"environment"===s.exact||"user"===s.ideal||"environment"===s.ideal)&&!(n.mediaDevices.getSupportedConstraints&&n.mediaDevices.getSupportedConstraints().facingMode&&!o)){let t;if(delete e.video.facingMode,"environment"===s.exact||"environment"===s.ideal?t=["back","rear"]:("user"===s.exact||"user"===s.ideal)&&(t=["front"]),t)return n.mediaDevices.enumerateDevices().then(n=>{let o=(n=n.filter(e=>"videoinput"===e.kind)).find(e=>t.some(t=>e.label.toLowerCase().includes(t)));return!o&&n.length&&t.includes("back")&&(o=n[n.length-1]),o&&(e.video.deviceId=s.exact?{exact:o.deviceId}:{ideal:o.deviceId}),e.video=r(e.video),f("chrome: "+JSON.stringify(e)),i(e)})}e.video=r(e.video)}return f("chrome: "+JSON.stringify(e)),i(e)},s=function(e){return t.version>=64?e:{name:({PermissionDeniedError:"NotAllowedError",PermissionDismissedError:"NotAllowedError",InvalidStateError:"NotAllowedError",DevicesNotFoundError:"NotFoundError",ConstraintNotSatisfiedError:"OverconstrainedError",TrackStartError:"NotReadableError",MediaDeviceFailedDueToShutdown:"NotAllowedError",MediaDeviceKillSwitchOn:"NotAllowedError",TabCaptureError:"AbortError",ScreenCaptureError:"AbortError",DeviceCaptureError:"AbortError"})[e.name]||e.name,message:e.message,constraint:e.constraint||e.constraintName,toString(){return this.name+(this.message&&": ")+this.message}}};if(n.getUserMedia=(function(e,t,r){i(e,e=>{n.webkitGetUserMedia(e,t,e=>{r&&r(s(e))})})}).bind(n),n.mediaDevices.getUserMedia){let e=n.mediaDevices.getUserMedia.bind(n.mediaDevices);n.mediaDevices.getUserMedia=function(t){return i(t,t=>e(t).then(e=>{if(t.audio&&!e.getAudioTracks().length||t.video&&!e.getVideoTracks().length)throw e.getTracks().forEach(e=>{e.stop()}),new DOMException("","NotFoundError");return e},e=>Promise.reject(s(e))))}}}"use strict";function v(e){e.MediaStream=e.MediaStream||e.webkitMediaStream}function b(e){if("object"!=typeof e||!e.RTCPeerConnection||"ontrack"in e.RTCPeerConnection.prototype)l(e,"track",e=>(e.transceiver||Object.defineProperty(e,"transceiver",{value:{receiver:e.receiver}}),e));else{Object.defineProperty(e.RTCPeerConnection.prototype,"ontrack",{get(){return this._ontrack},set(e){this._ontrack&&this.removeEventListener("track",this._ontrack),this.addEventListener("track",this._ontrack=e)},enumerable:!0,configurable:!0});let t=e.RTCPeerConnection.prototype.setRemoteDescription;e.RTCPeerConnection.prototype.setRemoteDescription=function(){return this._ontrackpoly||(this._ontrackpoly=t=>{t.stream.addEventListener("addtrack",n=>{let r;r=e.RTCPeerConnection.prototype.getReceivers?this.getReceivers().find(e=>e.track&&e.track.id===n.track.id):{track:n.track};let i=new Event("track");i.track=n.track,i.receiver=r,i.transceiver={receiver:r},i.streams=[t.stream],this.dispatchEvent(i)}),t.stream.getTracks().forEach(n=>{let r;r=e.RTCPeerConnection.prototype.getReceivers?this.getReceivers().find(e=>e.track&&e.track.id===n.id):{track:n};let i=new Event("track");i.track=n,i.receiver=r,i.transceiver={receiver:r},i.streams=[t.stream],this.dispatchEvent(i)})},this.addEventListener("addstream",this._ontrackpoly)),t.apply(this,arguments)}}}function T(e){if("object"==typeof e&&e.RTCPeerConnection&&!("getSenders"in e.RTCPeerConnection.prototype)&&"createDTMFSender"in e.RTCPeerConnection.prototype){let t=function(e,t){return{track:t,get dtmf(){return void 0===this._dtmf&&("audio"===t.kind?this._dtmf=e.createDTMFSender(t):this._dtmf=null),this._dtmf},_pc:e}};if(!e.RTCPeerConnection.prototype.getSenders){e.RTCPeerConnection.prototype.getSenders=function(){return this._senders=this._senders||[],this._senders.slice()};let n=e.RTCPeerConnection.prototype.addTrack;e.RTCPeerConnection.prototype.addTrack=function(e,r){let i=n.apply(this,arguments);return i||(i=t(this,e),this._senders.push(i)),i};let r=e.RTCPeerConnection.prototype.removeTrack;e.RTCPeerConnection.prototype.removeTrack=function(e){r.apply(this,arguments);let t=this._senders.indexOf(e);-1!==t&&this._senders.splice(t,1)}}let n=e.RTCPeerConnection.prototype.addStream;e.RTCPeerConnection.prototype.addStream=function(e){this._senders=this._senders||[],n.apply(this,[e]),e.getTracks().forEach(e=>{this._senders.push(t(this,e))})};let r=e.RTCPeerConnection.prototype.removeStream;e.RTCPeerConnection.prototype.removeStream=function(e){this._senders=this._senders||[],r.apply(this,[e]),e.getTracks().forEach(e=>{let t=this._senders.find(t=>t.track===e);t&&this._senders.splice(this._senders.indexOf(t),1)})}}else if("object"==typeof e&&e.RTCPeerConnection&&"getSenders"in e.RTCPeerConnection.prototype&&"createDTMFSender"in e.RTCPeerConnection.prototype&&e.RTCRtpSender&&!("dtmf"in e.RTCRtpSender.prototype)){let t=e.RTCPeerConnection.prototype.getSenders;e.RTCPeerConnection.prototype.getSenders=function(){let e=t.apply(this,[]);return e.forEach(e=>e._pc=this),e},Object.defineProperty(e.RTCRtpSender.prototype,"dtmf",{get(){return void 0===this._dtmf&&("audio"===this.track.kind?this._dtmf=this._pc.createDTMFSender(this.track):this._dtmf=null),this._dtmf}})}}function S(e){if(!("object"==typeof e&&e.RTCPeerConnection&&e.RTCRtpSender&&e.RTCRtpReceiver))return;if(!("getStats"in e.RTCRtpSender.prototype)){let t=e.RTCPeerConnection.prototype.getSenders;t&&(e.RTCPeerConnection.prototype.getSenders=function(){let e=t.apply(this,[]);return e.forEach(e=>e._pc=this),e});let n=e.RTCPeerConnection.prototype.addTrack;n&&(e.RTCPeerConnection.prototype.addTrack=function(){let e=n.apply(this,arguments);return e._pc=this,e}),e.RTCRtpSender.prototype.getStats=function(){let e=this;return this._pc.getStats().then(t=>g(t,e.track,!0))}}if(!("getStats"in e.RTCRtpReceiver.prototype)){let t=e.RTCPeerConnection.prototype.getReceivers;t&&(e.RTCPeerConnection.prototype.getReceivers=function(){let e=t.apply(this,[]);return e.forEach(e=>e._pc=this),e}),l(e,"track",e=>(e.receiver._pc=e.srcElement,e)),e.RTCRtpReceiver.prototype.getStats=function(){let e=this;return this._pc.getStats().then(t=>g(t,e.track,!1))}}if(!("getStats"in e.RTCRtpSender.prototype&&"getStats"in e.RTCRtpReceiver.prototype))return;let t=e.RTCPeerConnection.prototype.getStats;e.RTCPeerConnection.prototype.getStats=function(){if(arguments.length>0&&arguments[0]instanceof e.MediaStreamTrack){let e,t,n,r=arguments[0];return(this.getSenders().forEach(t=>{t.track===r&&(e?n=!0:e=t)}),this.getReceivers().forEach(e=>(e.track===r&&(t?n=!0:t=e),e.track===r)),n||e&&t)?Promise.reject(new DOMException("There are more than one sender or receiver for the track.","InvalidAccessError")):e?e.getStats():t?t.getStats():Promise.reject(new DOMException("There is no sender or receiver for the track.","InvalidAccessError"))}return t.apply(this,arguments)}}function k(e){e.RTCPeerConnection.prototype.getLocalStreams=function(){return this._shimmedLocalStreams=this._shimmedLocalStreams||{},Object.keys(this._shimmedLocalStreams).map(e=>this._shimmedLocalStreams[e][0])};let t=e.RTCPeerConnection.prototype.addTrack;e.RTCPeerConnection.prototype.addTrack=function(e,n){if(!n)return t.apply(this,arguments);this._shimmedLocalStreams=this._shimmedLocalStreams||{};let r=t.apply(this,arguments);return this._shimmedLocalStreams[n.id]?-1===this._shimmedLocalStreams[n.id].indexOf(r)&&this._shimmedLocalStreams[n.id].push(r):this._shimmedLocalStreams[n.id]=[n,r],r};let n=e.RTCPeerConnection.prototype.addStream;e.RTCPeerConnection.prototype.addStream=function(e){this._shimmedLocalStreams=this._shimmedLocalStreams||{},e.getTracks().forEach(e=>{if(this.getSenders().find(t=>t.track===e))throw new DOMException("Track already exists.","InvalidAccessError")});let t=this.getSenders();n.apply(this,arguments);let r=this.getSenders().filter(e=>-1===t.indexOf(e));this._shimmedLocalStreams[e.id]=[e].concat(r)};let r=e.RTCPeerConnection.prototype.removeStream;e.RTCPeerConnection.prototype.removeStream=function(e){return this._shimmedLocalStreams=this._shimmedLocalStreams||{},delete this._shimmedLocalStreams[e.id],r.apply(this,arguments)};let i=e.RTCPeerConnection.prototype.removeTrack;e.RTCPeerConnection.prototype.removeTrack=function(e){return this._shimmedLocalStreams=this._shimmedLocalStreams||{},e&&Object.keys(this._shimmedLocalStreams).forEach(t=>{let n=this._shimmedLocalStreams[t].indexOf(e);-1!==n&&this._shimmedLocalStreams[t].splice(n,1),1===this._shimmedLocalStreams[t].length&&delete this._shimmedLocalStreams[t]}),i.apply(this,arguments)}}function R(e,t){if(!e.RTCPeerConnection)return;if(e.RTCPeerConnection.prototype.addTrack&&t.version>=65)return k(e);let n=e.RTCPeerConnection.prototype.getLocalStreams;e.RTCPeerConnection.prototype.getLocalStreams=function(){let e=n.apply(this);return this._reverseStreams=this._reverseStreams||{},e.map(e=>this._reverseStreams[e.id])};let r=e.RTCPeerConnection.prototype.addStream;e.RTCPeerConnection.prototype.addStream=function(t){if(this._streams=this._streams||{},this._reverseStreams=this._reverseStreams||{},t.getTracks().forEach(e=>{if(this.getSenders().find(t=>t.track===e))throw new DOMException("Track already exists.","InvalidAccessError")}),!this._reverseStreams[t.id]){let n=new e.MediaStream(t.getTracks());this._streams[t.id]=n,this._reverseStreams[n.id]=t,t=n}r.apply(this,[t])};let i=e.RTCPeerConnection.prototype.removeStream;function s(e,t){let n=t.sdp;return Object.keys(e._reverseStreams||[]).forEach(t=>{let r=e._reverseStreams[t],i=e._streams[r.id];n=n.replace(RegExp(i.id,"g"),r.id)}),new RTCSessionDescription({type:t.type,sdp:n})}e.RTCPeerConnection.prototype.removeStream=function(e){this._streams=this._streams||{},this._reverseStreams=this._reverseStreams||{},i.apply(this,[this._streams[e.id]||e]),delete this._reverseStreams[this._streams[e.id]?this._streams[e.id].id:e.id],delete this._streams[e.id]},e.RTCPeerConnection.prototype.addTrack=function(t,n){if("closed"===this.signalingState)throw new DOMException("The RTCPeerConnection's signalingState is 'closed'.","InvalidStateError");let r=[].slice.call(arguments,1);if(1!==r.length||!r[0].getTracks().find(e=>e===t))throw new DOMException("The adapter.js addTrack polyfill only supports a single  stream which is associated with the specified track.","NotSupportedError");if(this.getSenders().find(e=>e.track===t))throw new DOMException("Track already exists.","InvalidAccessError");this._streams=this._streams||{},this._reverseStreams=this._reverseStreams||{};let i=this._streams[n.id];if(i)i.addTrack(t),Promise.resolve().then(()=>{this.dispatchEvent(new Event("negotiationneeded"))});else{let r=new e.MediaStream([t]);this._streams[n.id]=r,this._reverseStreams[r.id]=n,this.addStream(r)}return this.getSenders().find(e=>e.track===t)},["createOffer","createAnswer"].forEach(function(t){let n=e.RTCPeerConnection.prototype[t];e.RTCPeerConnection.prototype[t]=({[t](){let e=arguments,t=arguments.length&&"function"==typeof arguments[0];return t?n.apply(this,[t=>{let n=s(this,t);e[0].apply(null,[n])},t=>{e[1]&&e[1].apply(null,t)},arguments[2]]):n.apply(this,arguments).then(e=>s(this,e))}})[t]});let o=e.RTCPeerConnection.prototype.setLocalDescription;e.RTCPeerConnection.prototype.setLocalDescription=function(){var e,t;let n;return arguments.length&&arguments[0].type?(arguments[0]=(e=this,t=arguments[0],n=t.sdp,Object.keys(e._reverseStreams||[]).forEach(t=>{let r=e._reverseStreams[t],i=e._streams[r.id];n=n.replace(RegExp(r.id,"g"),i.id)}),new RTCSessionDescription({type:t.type,sdp:n})),o.apply(this,arguments)):o.apply(this,arguments)};let a=Object.getOwnPropertyDescriptor(e.RTCPeerConnection.prototype,"localDescription");Object.defineProperty(e.RTCPeerConnection.prototype,"localDescription",{get(){let e=a.get.apply(this);return""===e.type?e:s(this,e)}}),e.RTCPeerConnection.prototype.removeTrack=function(e){let t;if("closed"===this.signalingState)throw new DOMException("The RTCPeerConnection's signalingState is 'closed'.","InvalidStateError");if(!e._pc)throw new DOMException("Argument 1 of RTCPeerConnection.removeTrack does not implement interface RTCRtpSender.","TypeError");if(e._pc!==this)throw new DOMException("Sender was not created by this connection.","InvalidAccessError");this._streams=this._streams||{},Object.keys(this._streams).forEach(n=>{this._streams[n].getTracks().find(t=>e.track===t)&&(t=this._streams[n])}),t&&(1===t.getTracks().length?this.removeStream(this._reverseStreams[t.id]):t.removeTrack(e.track),this.dispatchEvent(new Event("negotiationneeded")))}}function P(e,t){!e.RTCPeerConnection&&e.webkitRTCPeerConnection&&(e.RTCPeerConnection=e.webkitRTCPeerConnection),e.RTCPeerConnection&&t.version<53&&["setLocalDescription","setRemoteDescription","addIceCandidate"].forEach(function(t){let n=e.RTCPeerConnection.prototype[t];e.RTCPeerConnection.prototype[t]=({[t](){return arguments[0]=new("addIceCandidate"===t?e.RTCIceCandidate:e.RTCSessionDescription)(arguments[0]),n.apply(this,arguments)}})[t]})}function w(e,t){l(e,"negotiationneeded",e=>{let n=e.target;if(!(t.version<72)&&(!n.getConfiguration||"plan-b"!==n.getConfiguration().sdpSemantics)||"stable"===n.signalingState)return e})}"use strict";e(y,"shimMediaStream",()=>v),e(y,"shimOnTrack",()=>b),e(y,"shimGetSendersWithDtmf",()=>T),e(y,"shimSenderReceiverGetStats",()=>S),e(y,"shimAddTrackRemoveTrackWithNative",()=>k),e(y,"shimAddTrackRemoveTrack",()=>R),e(y,"shimPeerConnection",()=>P),e(y,"fixNegotiationNeeded",()=>w),e(y,"shimGetUserMedia",()=>C);var E={};function x(e,t){let n=e&&e.navigator,r=e&&e.MediaStreamTrack;if(n.getUserMedia=function(e,t,r){m("navigator.getUserMedia","navigator.mediaDevices.getUserMedia"),n.mediaDevices.getUserMedia(e).then(t,r)},!(t.version>55&&"autoGainControl"in n.mediaDevices.getSupportedConstraints())){let e=function(e,t,n){t in e&&!(n in e)&&(e[n]=e[t],delete e[t])},t=n.mediaDevices.getUserMedia.bind(n.mediaDevices);if(n.mediaDevices.getUserMedia=function(n){return"object"==typeof n&&"object"==typeof n.audio&&(e((n=JSON.parse(JSON.stringify(n))).audio,"autoGainControl","mozAutoGainControl"),e(n.audio,"noiseSuppression","mozNoiseSuppression")),t(n)},r&&r.prototype.getSettings){let t=r.prototype.getSettings;r.prototype.getSettings=function(){let n=t.apply(this,arguments);return e(n,"mozAutoGainControl","autoGainControl"),e(n,"mozNoiseSuppression","noiseSuppression"),n}}if(r&&r.prototype.applyConstraints){let t=r.prototype.applyConstraints;r.prototype.applyConstraints=function(n){return"audio"===this.kind&&"object"==typeof n&&(e(n=JSON.parse(JSON.stringify(n)),"autoGainControl","mozAutoGainControl"),e(n,"noiseSuppression","mozNoiseSuppression")),t.apply(this,[n])}}}}"use strict";function D(e,t){e.navigator.mediaDevices&&"getDisplayMedia"in e.navigator.mediaDevices||e.navigator.mediaDevices&&(e.navigator.mediaDevices.getDisplayMedia=function(n){if(!(n&&n.video)){let e=new DOMException("getDisplayMedia without video constraints is undefined");return e.name="NotFoundError",e.code=8,Promise.reject(e)}return!0===n.video?n.video={mediaSource:t}:n.video.mediaSource=t,e.navigator.mediaDevices.getUserMedia(n)})}"use strict";function I(e){"object"==typeof e&&e.RTCTrackEvent&&"receiver"in e.RTCTrackEvent.prototype&&!("transceiver"in e.RTCTrackEvent.prototype)&&Object.defineProperty(e.RTCTrackEvent.prototype,"transceiver",{get(){return{receiver:this.receiver}}})}function M(e,t){if("object"!=typeof e||!(e.RTCPeerConnection||e.mozRTCPeerConnection))return;!e.RTCPeerConnection&&e.mozRTCPeerConnection&&(e.RTCPeerConnection=e.mozRTCPeerConnection),t.version<53&&["setLocalDescription","setRemoteDescription","addIceCandidate"].forEach(function(t){let n=e.RTCPeerConnection.prototype[t];e.RTCPeerConnection.prototype[t]=({[t](){return arguments[0]=new("addIceCandidate"===t?e.RTCIceCandidate:e.RTCSessionDescription)(arguments[0]),n.apply(this,arguments)}})[t]});let n={inboundrtp:"inbound-rtp",outboundrtp:"outbound-rtp",candidatepair:"candidate-pair",localcandidate:"local-candidate",remotecandidate:"remote-candidate"},r=e.RTCPeerConnection.prototype.getStats;e.RTCPeerConnection.prototype.getStats=function(){let[e,i,s]=arguments;return r.apply(this,[e||null]).then(e=>{if(t.version<53&&!i)try{e.forEach(e=>{e.type=n[e.type]||e.type})}catch(t){if("TypeError"!==t.name)throw t;e.forEach((t,r)=>{e.set(r,Object.assign({},t,{type:n[t.type]||t.type}))})}return e}).then(i,s)}}function O(e){if(!("object"==typeof e&&e.RTCPeerConnection&&e.RTCRtpSender)||e.RTCRtpSender&&"getStats"in e.RTCRtpSender.prototype)return;let t=e.RTCPeerConnection.prototype.getSenders;t&&(e.RTCPeerConnection.prototype.getSenders=function(){let e=t.apply(this,[]);return e.forEach(e=>e._pc=this),e});let n=e.RTCPeerConnection.prototype.addTrack;n&&(e.RTCPeerConnection.prototype.addTrack=function(){let e=n.apply(this,arguments);return e._pc=this,e}),e.RTCRtpSender.prototype.getStats=function(){return this.track?this._pc.getStats(this.track):Promise.resolve(new Map)}}function L(e){if(!("object"==typeof e&&e.RTCPeerConnection&&e.RTCRtpSender)||e.RTCRtpSender&&"getStats"in e.RTCRtpReceiver.prototype)return;let t=e.RTCPeerConnection.prototype.getReceivers;t&&(e.RTCPeerConnection.prototype.getReceivers=function(){let e=t.apply(this,[]);return e.forEach(e=>e._pc=this),e}),l(e,"track",e=>(e.receiver._pc=e.srcElement,e)),e.RTCRtpReceiver.prototype.getStats=function(){return this._pc.getStats(this.track)}}function A(e){!e.RTCPeerConnection||"removeStream"in e.RTCPeerConnection.prototype||(e.RTCPeerConnection.prototype.removeStream=function(e){m("removeStream","removeTrack"),this.getSenders().forEach(t=>{t.track&&e.getTracks().includes(t.track)&&this.removeTrack(t)})})}function j(e){e.DataChannel&&!e.RTCDataChannel&&(e.RTCDataChannel=e.DataChannel)}function B(e){if(!("object"==typeof e&&e.RTCPeerConnection))return;let t=e.RTCPeerConnection.prototype.addTransceiver;t&&(e.RTCPeerConnection.prototype.addTransceiver=function(){this.setParametersPromises=[];let e=arguments[1]&&arguments[1].sendEncodings;void 0===e&&(e=[]);let n=(e=[...e]).length>0;n&&e.forEach(e=>{if("rid"in e&&!/^[a-z0-9]{0,16}$/i.test(e.rid))throw TypeError("Invalid RID value provided.");if("scaleResolutionDownBy"in e&&!(parseFloat(e.scaleResolutionDownBy)>=1))throw RangeError("scale_resolution_down_by must be >= 1.0");if("maxFramerate"in e&&!(parseFloat(e.maxFramerate)>=0))throw RangeError("max_framerate must be >= 0.0")});let r=t.apply(this,arguments);if(n){let{sender:t}=r,n=t.getParameters();"encodings"in n&&(1!==n.encodings.length||0!==Object.keys(n.encodings[0]).length)||(n.encodings=e,t.sendEncodings=e,this.setParametersPromises.push(t.setParameters(n).then(()=>{delete t.sendEncodings}).catch(()=>{delete t.sendEncodings})))}return r})}function U(e){if(!("object"==typeof e&&e.RTCRtpSender))return;let t=e.RTCRtpSender.prototype.getParameters;t&&(e.RTCRtpSender.prototype.getParameters=function(){let e=t.apply(this,arguments);return"encodings"in e||(e.encodings=[].concat(this.sendEncodings||[{}])),e})}function F(e){if(!("object"==typeof e&&e.RTCPeerConnection))return;let t=e.RTCPeerConnection.prototype.createOffer;e.RTCPeerConnection.prototype.createOffer=function(){return this.setParametersPromises&&this.setParametersPromises.length?Promise.all(this.setParametersPromises).then(()=>t.apply(this,arguments)).finally(()=>{this.setParametersPromises=[]}):t.apply(this,arguments)}}function N(e){if(!("object"==typeof e&&e.RTCPeerConnection))return;let t=e.RTCPeerConnection.prototype.createAnswer;e.RTCPeerConnection.prototype.createAnswer=function(){return this.setParametersPromises&&this.setParametersPromises.length?Promise.all(this.setParametersPromises).then(()=>t.apply(this,arguments)).finally(()=>{this.setParametersPromises=[]}):t.apply(this,arguments)}}"use strict";e(E,"shimOnTrack",()=>I),e(E,"shimPeerConnection",()=>M),e(E,"shimSenderGetStats",()=>O),e(E,"shimReceiverGetStats",()=>L),e(E,"shimRemoveStream",()=>A),e(E,"shimRTCDataChannel",()=>j),e(E,"shimAddTransceiver",()=>B),e(E,"shimGetParameters",()=>U),e(E,"shimCreateOffer",()=>F),e(E,"shimCreateAnswer",()=>N),e(E,"shimGetUserMedia",()=>x),e(E,"shimGetDisplayMedia",()=>D);var z={};function $(e){if("object"==typeof e&&e.RTCPeerConnection){if("getLocalStreams"in e.RTCPeerConnection.prototype||(e.RTCPeerConnection.prototype.getLocalStreams=function(){return this._localStreams||(this._localStreams=[]),this._localStreams}),!("addStream"in e.RTCPeerConnection.prototype)){let t=e.RTCPeerConnection.prototype.addTrack;e.RTCPeerConnection.prototype.addStream=function(e){this._localStreams||(this._localStreams=[]),this._localStreams.includes(e)||this._localStreams.push(e),e.getAudioTracks().forEach(n=>t.call(this,n,e)),e.getVideoTracks().forEach(n=>t.call(this,n,e))},e.RTCPeerConnection.prototype.addTrack=function(e,...n){return n&&n.forEach(e=>{this._localStreams?this._localStreams.includes(e)||this._localStreams.push(e):this._localStreams=[e]}),t.apply(this,arguments)}}"removeStream"in e.RTCPeerConnection.prototype||(e.RTCPeerConnection.prototype.removeStream=function(e){this._localStreams||(this._localStreams=[]);let t=this._localStreams.indexOf(e);if(-1===t)return;this._localStreams.splice(t,1);let n=e.getTracks();this.getSenders().forEach(e=>{n.includes(e.track)&&this.removeTrack(e)})})}}function V(e){if("object"==typeof e&&e.RTCPeerConnection&&("getRemoteStreams"in e.RTCPeerConnection.prototype||(e.RTCPeerConnection.prototype.getRemoteStreams=function(){return this._remoteStreams?this._remoteStreams:[]}),!("onaddstream"in e.RTCPeerConnection.prototype))){Object.defineProperty(e.RTCPeerConnection.prototype,"onaddstream",{get(){return this._onaddstream},set(e){this._onaddstream&&(this.removeEventListener("addstream",this._onaddstream),this.removeEventListener("track",this._onaddstreampoly)),this.addEventListener("addstream",this._onaddstream=e),this.addEventListener("track",this._onaddstreampoly=e=>{e.streams.forEach(e=>{if(this._remoteStreams||(this._remoteStreams=[]),this._remoteStreams.includes(e))return;this._remoteStreams.push(e);let t=new Event("addstream");t.stream=e,this.dispatchEvent(t)})})}});let t=e.RTCPeerConnection.prototype.setRemoteDescription;e.RTCPeerConnection.prototype.setRemoteDescription=function(){let e=this;return this._onaddstreampoly||this.addEventListener("track",this._onaddstreampoly=function(t){t.streams.forEach(t=>{if(e._remoteStreams||(e._remoteStreams=[]),e._remoteStreams.indexOf(t)>=0)return;e._remoteStreams.push(t);let n=new Event("addstream");n.stream=t,e.dispatchEvent(n)})}),t.apply(e,arguments)}}}function G(e){if("object"!=typeof e||!e.RTCPeerConnection)return;let t=e.RTCPeerConnection.prototype,n=t.createOffer,r=t.createAnswer,i=t.setLocalDescription,s=t.setRemoteDescription,o=t.addIceCandidate;t.createOffer=function(e,t){let r=arguments.length>=2?arguments[2]:arguments[0],i=n.apply(this,[r]);return t?(i.then(e,t),Promise.resolve()):i},t.createAnswer=function(e,t){let n=arguments.length>=2?arguments[2]:arguments[0],i=r.apply(this,[n]);return t?(i.then(e,t),Promise.resolve()):i};let a=function(e,t,n){let r=i.apply(this,[e]);return n?(r.then(t,n),Promise.resolve()):r};t.setLocalDescription=a,t.setRemoteDescription=a=function(e,t,n){let r=s.apply(this,[e]);return n?(r.then(t,n),Promise.resolve()):r},t.addIceCandidate=function(e,t,n){let r=o.apply(this,[e]);return n?(r.then(t,n),Promise.resolve()):r}}function J(e){let t=e&&e.navigator;if(t.mediaDevices&&t.mediaDevices.getUserMedia){let e=t.mediaDevices,n=e.getUserMedia.bind(e);t.mediaDevices.getUserMedia=e=>n(W(e))}!t.getUserMedia&&t.mediaDevices&&t.mediaDevices.getUserMedia&&(t.getUserMedia=(function(e,n,r){t.mediaDevices.getUserMedia(e).then(n,r)}).bind(t))}function W(e){return e&&void 0!==e.video?Object.assign({},e,{video:function e(t){return _(t)?Object.keys(t).reduce(function(n,r){let i=_(t[r]),s=i?e(t[r]):t[r],o=i&&!Object.keys(s).length;return void 0===s||o?n:Object.assign(n,{[r]:s})},{}):t}(e.video)}):e}function Y(e){if(!e.RTCPeerConnection)return;let t=e.RTCPeerConnection;e.RTCPeerConnection=function(e,n){if(e&&e.iceServers){let t=[];for(let n=0;n<e.iceServers.length;n++){let r=e.iceServers[n];void 0===r.urls&&r.url?(m("RTCIceServer.url","RTCIceServer.urls"),(r=JSON.parse(JSON.stringify(r))).urls=r.url,delete r.url,t.push(r)):t.push(e.iceServers[n])}e.iceServers=t}return new t(e,n)},e.RTCPeerConnection.prototype=t.prototype,"generateCertificate"in t&&Object.defineProperty(e.RTCPeerConnection,"generateCertificate",{get:()=>t.generateCertificate})}function H(e){"object"==typeof e&&e.RTCTrackEvent&&"receiver"in e.RTCTrackEvent.prototype&&!("transceiver"in e.RTCTrackEvent.prototype)&&Object.defineProperty(e.RTCTrackEvent.prototype,"transceiver",{get(){return{receiver:this.receiver}}})}function K(e){let t=e.RTCPeerConnection.prototype.createOffer;e.RTCPeerConnection.prototype.createOffer=function(e){if(e){void 0!==e.offerToReceiveAudio&&(e.offerToReceiveAudio=!!e.offerToReceiveAudio);let t=this.getTransceivers().find(e=>"audio"===e.receiver.track.kind);!1===e.offerToReceiveAudio&&t?"sendrecv"===t.direction?t.setDirection?t.setDirection("sendonly"):t.direction="sendonly":"recvonly"===t.direction&&(t.setDirection?t.setDirection("inactive"):t.direction="inactive"):!0!==e.offerToReceiveAudio||t||this.addTransceiver("audio",{direction:"recvonly"}),void 0!==e.offerToReceiveVideo&&(e.offerToReceiveVideo=!!e.offerToReceiveVideo);let n=this.getTransceivers().find(e=>"video"===e.receiver.track.kind);!1===e.offerToReceiveVideo&&n?"sendrecv"===n.direction?n.setDirection?n.setDirection("sendonly"):n.direction="sendonly":"recvonly"===n.direction&&(n.setDirection?n.setDirection("inactive"):n.direction="inactive"):!0!==e.offerToReceiveVideo||n||this.addTransceiver("video",{direction:"recvonly"})}return t.apply(this,arguments)}}function X(e){"object"!=typeof e||e.AudioContext||(e.AudioContext=e.webkitAudioContext)}e(z,"shimLocalStreamsAPI",()=>$),e(z,"shimRemoteStreamsAPI",()=>V),e(z,"shimCallbacksAPI",()=>G),e(z,"shimGetUserMedia",()=>J),e(z,"shimConstraints",()=>W),e(z,"shimRTCIceServerUrls",()=>Y),e(z,"shimTrackEventTransceiver",()=>H),e(z,"shimCreateOfferLegacy",()=>K),e(z,"shimAudioContext",()=>X);var Q={};"use strict";e(Q,"shimRTCIceCandidate",()=>ee),e(Q,"shimRTCIceCandidateRelayProtocol",()=>et),e(Q,"shimMaxMessageSize",()=>en),e(Q,"shimSendThrowTypeError",()=>er),e(Q,"shimConnectionState",()=>ei),e(Q,"removeExtmapAllowMixed",()=>es),e(Q,"shimAddIceCandidateNullOrEmpty",()=>eo),e(Q,"shimParameterlessSetLocalDescription",()=>ea);var q={};"use strict";let Z={};function ee(e){if(!e.RTCIceCandidate||e.RTCIceCandidate&&"foundation"in e.RTCIceCandidate.prototype)return;let n=e.RTCIceCandidate;e.RTCIceCandidate=function(e){if("object"==typeof e&&e.candidate&&0===e.candidate.indexOf("a=")&&((e=JSON.parse(JSON.stringify(e))).candidate=e.candidate.substring(2)),e.candidate&&e.candidate.length){let r=new n(e),i=t(q).parseCandidate(e.candidate);for(let e in i)e in r||Object.defineProperty(r,e,{value:i[e]});return r.toJSON=function(){return{candidate:r.candidate,sdpMid:r.sdpMid,sdpMLineIndex:r.sdpMLineIndex,usernameFragment:r.usernameFragment}},r}return new n(e)},e.RTCIceCandidate.prototype=n.prototype,l(e,"icecandidate",t=>(t.candidate&&Object.defineProperty(t,"candidate",{value:new e.RTCIceCandidate(t.candidate),writable:"false"}),t))}function et(e){!e.RTCIceCandidate||e.RTCIceCandidate&&"relayProtocol"in e.RTCIceCandidate.prototype||l(e,"icecandidate",e=>{if(e.candidate){let n=t(q).parseCandidate(e.candidate.candidate);"relay"===n.type&&(e.candidate.relayProtocol=({0:"tls",1:"tcp",2:"udp"})[n.priority>>24])}return e})}function en(e,n){if(!e.RTCPeerConnection)return;"sctp"in e.RTCPeerConnection.prototype||Object.defineProperty(e.RTCPeerConnection.prototype,"sctp",{get(){return void 0===this._sctp?null:this._sctp}});let r=function(e){if(!e||!e.sdp)return!1;let n=t(q).splitSections(e.sdp);return n.shift(),n.some(e=>{let n=t(q).parseMLine(e);return n&&"application"===n.kind&&-1!==n.protocol.indexOf("SCTP")})},i=function(e){let t=e.sdp.match(/mozilla...THIS_IS_SDPARTA-(\d+)/);if(null===t||t.length<2)return -1;let n=parseInt(t[1],10);return n!=n?-1:n},s=function(e){let t=65536;return"firefox"===n.browser&&(t=n.version<57?-1===e?16384:0x7ffffff5:n.version<60?57===n.version?65535:65536:0x7ffffff5),t},o=function(e,r){let i=65536;"firefox"===n.browser&&57===n.version&&(i=65535);let s=t(q).matchPrefix(e.sdp,"a=max-message-size:");return s.length>0?i=parseInt(s[0].substring(19),10):"firefox"===n.browser&&-1!==r&&(i=0x7ffffff5),i},a=e.RTCPeerConnection.prototype.setRemoteDescription;e.RTCPeerConnection.prototype.setRemoteDescription=function(){if(this._sctp=null,"chrome"===n.browser&&n.version>=76){let{sdpSemantics:e}=this.getConfiguration();"plan-b"===e&&Object.defineProperty(this,"sctp",{get(){return void 0===this._sctp?null:this._sctp},enumerable:!0,configurable:!0})}if(r(arguments[0])){let e,t=i(arguments[0]),n=s(t),r=o(arguments[0],t);e=0===n&&0===r?Number.POSITIVE_INFINITY:0===n||0===r?Math.max(n,r):Math.min(n,r);let a={};Object.defineProperty(a,"maxMessageSize",{get:()=>e}),this._sctp=a}return a.apply(this,arguments)}}function er(e){if(!(e.RTCPeerConnection&&"createDataChannel"in e.RTCPeerConnection.prototype))return;function t(e,t){let n=e.send;e.send=function(){let r=arguments[0],i=r.length||r.size||r.byteLength;if("open"===e.readyState&&t.sctp&&i>t.sctp.maxMessageSize)throw TypeError("Message too large (can send a maximum of "+t.sctp.maxMessageSize+" bytes)");return n.apply(e,arguments)}}let n=e.RTCPeerConnection.prototype.createDataChannel;e.RTCPeerConnection.prototype.createDataChannel=function(){let e=n.apply(this,arguments);return t(e,this),e},l(e,"datachannel",e=>(t(e.channel,e.target),e))}function ei(e){if(!e.RTCPeerConnection||"connectionState"in e.RTCPeerConnection.prototype)return;let t=e.RTCPeerConnection.prototype;Object.defineProperty(t,"connectionState",{get(){return({completed:"connected",checking:"connecting"})[this.iceConnectionState]||this.iceConnectionState},enumerable:!0,configurable:!0}),Object.defineProperty(t,"onconnectionstatechange",{get(){return this._onconnectionstatechange||null},set(e){this._onconnectionstatechange&&(this.removeEventListener("connectionstatechange",this._onconnectionstatechange),delete this._onconnectionstatechange),e&&this.addEventListener("connectionstatechange",this._onconnectionstatechange=e)},enumerable:!0,configurable:!0}),["setLocalDescription","setRemoteDescription"].forEach(e=>{let n=t[e];t[e]=function(){return this._connectionstatechangepoly||(this._connectionstatechangepoly=e=>{let t=e.target;if(t._lastConnectionState!==t.connectionState){t._lastConnectionState=t.connectionState;let n=new Event("connectionstatechange",e);t.dispatchEvent(n)}return e},this.addEventListener("iceconnectionstatechange",this._connectionstatechangepoly)),n.apply(this,arguments)}})}function es(e,t){if(!e.RTCPeerConnection||"chrome"===t.browser&&t.version>=71||"safari"===t.browser&&t.version>=605)return;let n=e.RTCPeerConnection.prototype.setRemoteDescription;e.RTCPeerConnection.prototype.setRemoteDescription=function(t){if(t&&t.sdp&&-1!==t.sdp.indexOf("\na=extmap-allow-mixed")){let n=t.sdp.split("\n").filter(e=>"a=extmap-allow-mixed"!==e.trim()).join("\n");e.RTCSessionDescription&&t instanceof e.RTCSessionDescription?arguments[0]=new e.RTCSessionDescription({type:t.type,sdp:n}):t.sdp=n}return n.apply(this,arguments)}}function eo(e,t){if(!(e.RTCPeerConnection&&e.RTCPeerConnection.prototype))return;let n=e.RTCPeerConnection.prototype.addIceCandidate;n&&0!==n.length&&(e.RTCPeerConnection.prototype.addIceCandidate=function(){return arguments[0]?("chrome"===t.browser&&t.version<78||"firefox"===t.browser&&t.version<68||"safari"===t.browser)&&arguments[0]&&""===arguments[0].candidate?Promise.resolve():n.apply(this,arguments):(arguments[1]&&arguments[1].apply(null),Promise.resolve())})}function ea(e,t){if(!(e.RTCPeerConnection&&e.RTCPeerConnection.prototype))return;let n=e.RTCPeerConnection.prototype.setLocalDescription;n&&0!==n.length&&(e.RTCPeerConnection.prototype.setLocalDescription=function(){let e=arguments[0]||{};if("object"!=typeof e||e.type&&e.sdp)return n.apply(this,arguments);if(!(e={type:e.type,sdp:e.sdp}).type)switch(this.signalingState){case"stable":case"have-local-offer":case"have-remote-pranswer":e.type="offer";break;default:e.type="answer"}return e.sdp||"offer"!==e.type&&"answer"!==e.type?n.apply(this,[e]):("offer"===e.type?this.createOffer:this.createAnswer).apply(this).then(e=>n.apply(this,[e]))})}"use strict";Z.generateIdentifier=function(){return Math.random().toString(36).substring(2,12)},Z.localCName=Z.generateIdentifier(),Z.splitLines=function(e){return e.trim().split("\n").map(e=>e.trim())},Z.splitSections=function(e){return e.split("\nm=").map((e,t)=>(t>0?"m="+e:e).trim()+"\r\n")},Z.getDescription=function(e){let t=Z.splitSections(e);return t&&t[0]},Z.getMediaSections=function(e){let t=Z.splitSections(e);return t.shift(),t},Z.matchPrefix=function(e,t){return Z.splitLines(e).filter(e=>0===e.indexOf(t))},Z.parseCandidate=function(e){let t,n={foundation:(t=0===e.indexOf("a=candidate:")?e.substring(12).split(" "):e.substring(10).split(" "))[0],component:{1:"rtp",2:"rtcp"}[t[1]]||t[1],protocol:t[2].toLowerCase(),priority:parseInt(t[3],10),ip:t[4],address:t[4],port:parseInt(t[5],10),type:t[7]};for(let e=8;e<t.length;e+=2)switch(t[e]){case"raddr":n.relatedAddress=t[e+1];break;case"rport":n.relatedPort=parseInt(t[e+1],10);break;case"tcptype":n.tcpType=t[e+1];break;case"ufrag":n.ufrag=t[e+1],n.usernameFragment=t[e+1];break;default:void 0===n[t[e]]&&(n[t[e]]=t[e+1])}return n},Z.writeCandidate=function(e){let t=[];t.push(e.foundation);let n=e.component;"rtp"===n?t.push(1):"rtcp"===n?t.push(2):t.push(n),t.push(e.protocol.toUpperCase()),t.push(e.priority),t.push(e.address||e.ip),t.push(e.port);let r=e.type;return t.push("typ"),t.push(r),"host"!==r&&e.relatedAddress&&e.relatedPort&&(t.push("raddr"),t.push(e.relatedAddress),t.push("rport"),t.push(e.relatedPort)),e.tcpType&&"tcp"===e.protocol.toLowerCase()&&(t.push("tcptype"),t.push(e.tcpType)),(e.usernameFragment||e.ufrag)&&(t.push("ufrag"),t.push(e.usernameFragment||e.ufrag)),"candidate:"+t.join(" ")},Z.parseIceOptions=function(e){return e.substring(14).split(" ")},Z.parseRtpMap=function(e){let t=e.substring(9).split(" "),n={payloadType:parseInt(t.shift(),10)};return n.name=(t=t[0].split("/"))[0],n.clockRate=parseInt(t[1],10),n.channels=3===t.length?parseInt(t[2],10):1,n.numChannels=n.channels,n},Z.writeRtpMap=function(e){let t=e.payloadType;void 0!==e.preferredPayloadType&&(t=e.preferredPayloadType);let n=e.channels||e.numChannels||1;return"a=rtpmap:"+t+" "+e.name+"/"+e.clockRate+(1!==n?"/"+n:"")+"\r\n"},Z.parseExtmap=function(e){let t=e.substring(9).split(" ");return{id:parseInt(t[0],10),direction:t[0].indexOf("/")>0?t[0].split("/")[1]:"sendrecv",uri:t[1],attributes:t.slice(2).join(" ")}},Z.writeExtmap=function(e){return"a=extmap:"+(e.id||e.preferredId)+(e.direction&&"sendrecv"!==e.direction?"/"+e.direction:"")+" "+e.uri+(e.attributes?" "+e.attributes:"")+"\r\n"},Z.parseFmtp=function(e){let t,n={},r=e.substring(e.indexOf(" ")+1).split(";");for(let e=0;e<r.length;e++)n[(t=r[e].trim().split("="))[0].trim()]=t[1];return n},Z.writeFmtp=function(e){let t="",n=e.payloadType;if(void 0!==e.preferredPayloadType&&(n=e.preferredPayloadType),e.parameters&&Object.keys(e.parameters).length){let r=[];Object.keys(e.parameters).forEach(t=>{void 0!==e.parameters[t]?r.push(t+"="+e.parameters[t]):r.push(t)}),t+="a=fmtp:"+n+" "+r.join(";")+"\r\n"}return t},Z.parseRtcpFb=function(e){let t=e.substring(e.indexOf(" ")+1).split(" ");return{type:t.shift(),parameter:t.join(" ")}},Z.writeRtcpFb=function(e){let t="",n=e.payloadType;return void 0!==e.preferredPayloadType&&(n=e.preferredPayloadType),e.rtcpFeedback&&e.rtcpFeedback.length&&e.rtcpFeedback.forEach(e=>{t+="a=rtcp-fb:"+n+" "+e.type+(e.parameter&&e.parameter.length?" "+e.parameter:"")+"\r\n"}),t},Z.parseSsrcMedia=function(e){let t=e.indexOf(" "),n={ssrc:parseInt(e.substring(7,t),10)},r=e.indexOf(":",t);return r>-1?(n.attribute=e.substring(t+1,r),n.value=e.substring(r+1)):n.attribute=e.substring(t+1),n},Z.parseSsrcGroup=function(e){let t=e.substring(13).split(" ");return{semantics:t.shift(),ssrcs:t.map(e=>parseInt(e,10))}},Z.getMid=function(e){let t=Z.matchPrefix(e,"a=mid:")[0];if(t)return t.substring(6)},Z.parseFingerprint=function(e){let t=e.substring(14).split(" ");return{algorithm:t[0].toLowerCase(),value:t[1].toUpperCase()}},Z.getDtlsParameters=function(e,t){return{role:"auto",fingerprints:Z.matchPrefix(e+t,"a=fingerprint:").map(Z.parseFingerprint)}},Z.writeDtlsParameters=function(e,t){let n="a=setup:"+t+"\r\n";return e.fingerprints.forEach(e=>{n+="a=fingerprint:"+e.algorithm+" "+e.value+"\r\n"}),n},Z.parseCryptoLine=function(e){let t=e.substring(9).split(" ");return{tag:parseInt(t[0],10),cryptoSuite:t[1],keyParams:t[2],sessionParams:t.slice(3)}},Z.writeCryptoLine=function(e){return"a=crypto:"+e.tag+" "+e.cryptoSuite+" "+("object"==typeof e.keyParams?Z.writeCryptoKeyParams(e.keyParams):e.keyParams)+(e.sessionParams?" "+e.sessionParams.join(" "):"")+"\r\n"},Z.parseCryptoKeyParams=function(e){if(0!==e.indexOf("inline:"))return null;let t=e.substring(7).split("|");return{keyMethod:"inline",keySalt:t[0],lifeTime:t[1],mkiValue:t[2]?t[2].split(":")[0]:void 0,mkiLength:t[2]?t[2].split(":")[1]:void 0}},Z.writeCryptoKeyParams=function(e){return e.keyMethod+":"+e.keySalt+(e.lifeTime?"|"+e.lifeTime:"")+(e.mkiValue&&e.mkiLength?"|"+e.mkiValue+":"+e.mkiLength:"")},Z.getCryptoParameters=function(e,t){return Z.matchPrefix(e+t,"a=crypto:").map(Z.parseCryptoLine)},Z.getIceParameters=function(e,t){let n=Z.matchPrefix(e+t,"a=ice-ufrag:")[0],r=Z.matchPrefix(e+t,"a=ice-pwd:")[0];return n&&r?{usernameFragment:n.substring(12),password:r.substring(10)}:null},Z.writeIceParameters=function(e){let t="a=ice-ufrag:"+e.usernameFragment+"\r\na=ice-pwd:"+e.password+"\r\n";return e.iceLite&&(t+="a=ice-lite\r\n"),t},Z.parseRtpParameters=function(e){let t={codecs:[],headerExtensions:[],fecMechanisms:[],rtcp:[]},n=Z.splitLines(e)[0].split(" ");t.profile=n[2];for(let r=3;r<n.length;r++){let i=n[r],s=Z.matchPrefix(e,"a=rtpmap:"+i+" ")[0];if(s){let n=Z.parseRtpMap(s),r=Z.matchPrefix(e,"a=fmtp:"+i+" ");switch(n.parameters=r.length?Z.parseFmtp(r[0]):{},n.rtcpFeedback=Z.matchPrefix(e,"a=rtcp-fb:"+i+" ").map(Z.parseRtcpFb),t.codecs.push(n),n.name.toUpperCase()){case"RED":case"ULPFEC":t.fecMechanisms.push(n.name.toUpperCase())}}}Z.matchPrefix(e,"a=extmap:").forEach(e=>{t.headerExtensions.push(Z.parseExtmap(e))});let r=Z.matchPrefix(e,"a=rtcp-fb:* ").map(Z.parseRtcpFb);return t.codecs.forEach(e=>{r.forEach(t=>{e.rtcpFeedback.find(e=>e.type===t.type&&e.parameter===t.parameter)||e.rtcpFeedback.push(t)})}),t},Z.writeRtpDescription=function(e,t){let n="";n+="m="+e+" ",n+=t.codecs.length>0?"9":"0",n+=" "+(t.profile||"UDP/TLS/RTP/SAVPF")+" ",n+=t.codecs.map(e=>void 0!==e.preferredPayloadType?e.preferredPayloadType:e.payloadType).join(" ")+"\r\n",n+="c=IN IP4 0.0.0.0\r\n",n+="a=rtcp:9 IN IP4 0.0.0.0\r\n",t.codecs.forEach(e=>{n+=Z.writeRtpMap(e),n+=Z.writeFmtp(e),n+=Z.writeRtcpFb(e)});let r=0;return t.codecs.forEach(e=>{e.maxptime>r&&(r=e.maxptime)}),r>0&&(n+="a=maxptime:"+r+"\r\n"),t.headerExtensions&&t.headerExtensions.forEach(e=>{n+=Z.writeExtmap(e)}),n},Z.parseRtpEncodingParameters=function(e){let t,n=[],r=Z.parseRtpParameters(e),i=-1!==r.fecMechanisms.indexOf("RED"),s=-1!==r.fecMechanisms.indexOf("ULPFEC"),o=Z.matchPrefix(e,"a=ssrc:").map(e=>Z.parseSsrcMedia(e)).filter(e=>"cname"===e.attribute),a=o.length>0&&o[0].ssrc,c=Z.matchPrefix(e,"a=ssrc-group:FID").map(e=>e.substring(17).split(" ").map(e=>parseInt(e,10)));c.length>0&&c[0].length>1&&c[0][0]===a&&(t=c[0][1]),r.codecs.forEach(e=>{if("RTX"===e.name.toUpperCase()&&e.parameters.apt){let r={ssrc:a,codecPayloadType:parseInt(e.parameters.apt,10)};a&&t&&(r.rtx={ssrc:t}),n.push(r),i&&((r=JSON.parse(JSON.stringify(r))).fec={ssrc:a,mechanism:s?"red+ulpfec":"red"},n.push(r))}}),0===n.length&&a&&n.push({ssrc:a});let p=Z.matchPrefix(e,"b=");return p.length&&(p=0===p[0].indexOf("b=TIAS:")?parseInt(p[0].substring(7),10):0===p[0].indexOf("b=AS:")?950*parseInt(p[0].substring(5),10)-16e3:void 0,n.forEach(e=>{e.maxBitrate=p})),n},Z.parseRtcpParameters=function(e){let t={},n=Z.matchPrefix(e,"a=ssrc:").map(e=>Z.parseSsrcMedia(e)).filter(e=>"cname"===e.attribute)[0];n&&(t.cname=n.value,t.ssrc=n.ssrc);let r=Z.matchPrefix(e,"a=rtcp-rsize");return t.reducedSize=r.length>0,t.compound=0===r.length,t.mux=Z.matchPrefix(e,"a=rtcp-mux").length>0,t},Z.writeRtcpParameters=function(e){let t="";return e.reducedSize&&(t+="a=rtcp-rsize\r\n"),e.mux&&(t+="a=rtcp-mux\r\n"),void 0!==e.ssrc&&e.cname&&(t+="a=ssrc:"+e.ssrc+" cname:"+e.cname+"\r\n"),t},Z.parseMsid=function(e){let t,n=Z.matchPrefix(e,"a=msid:");if(1===n.length)return{stream:(t=n[0].substring(7).split(" "))[0],track:t[1]};let r=Z.matchPrefix(e,"a=ssrc:").map(e=>Z.parseSsrcMedia(e)).filter(e=>"msid"===e.attribute);if(r.length>0)return{stream:(t=r[0].value.split(" "))[0],track:t[1]}},Z.parseSctpDescription=function(e){let t,n=Z.parseMLine(e),r=Z.matchPrefix(e,"a=max-message-size:");r.length>0&&(t=parseInt(r[0].substring(19),10)),isNaN(t)&&(t=65536);let i=Z.matchPrefix(e,"a=sctp-port:");if(i.length>0)return{port:parseInt(i[0].substring(12),10),protocol:n.fmt,maxMessageSize:t};let s=Z.matchPrefix(e,"a=sctpmap:");if(s.length>0){let e=s[0].substring(10).split(" ");return{port:parseInt(e[0],10),protocol:e[1],maxMessageSize:t}}},Z.writeSctpDescription=function(e,t){let n=[];return n="DTLS/SCTP"!==e.protocol?["m="+e.kind+" 9 "+e.protocol+" "+t.protocol+"\r\n","c=IN IP4 0.0.0.0\r\n","a=sctp-port:"+t.port+"\r\n"]:["m="+e.kind+" 9 "+e.protocol+" "+t.port+"\r\n","c=IN IP4 0.0.0.0\r\n","a=sctpmap:"+t.port+" "+t.protocol+" 65535\r\n"],void 0!==t.maxMessageSize&&n.push("a=max-message-size:"+t.maxMessageSize+"\r\n"),n.join("")},Z.generateSessionId=function(){return Math.random().toString().substr(2,22)},Z.writeSessionBoilerplate=function(e,t,n){return"v=0\r\no="+(n||"thisisadapterortc")+" "+(e||Z.generateSessionId())+" "+(void 0!==t?t:2)+" IN IP4 127.0.0.1\r\ns=-\r\nt=0 0\r\n"},Z.getDirection=function(e,t){let n=Z.splitLines(e);for(let e=0;e<n.length;e++)switch(n[e]){case"a=sendrecv":case"a=sendonly":case"a=recvonly":case"a=inactive":return n[e].substring(2)}return t?Z.getDirection(t):"sendrecv"},Z.getKind=function(e){return Z.splitLines(e)[0].split(" ")[0].substring(2)},Z.isRejected=function(e){return"0"===e.split(" ",2)[1]},Z.parseMLine=function(e){let t=Z.splitLines(e)[0].substring(2).split(" ");return{kind:t[0],port:parseInt(t[1],10),protocol:t[2],fmt:t.slice(3).join(" ")}},Z.parseOLine=function(e){let t=Z.matchPrefix(e,"o=")[0].substring(2).split(" ");return{username:t[0],sessionId:t[1],sessionVersion:parseInt(t[2],10),netType:t[3],addressType:t[4],address:t[5]}},Z.isValidSDP=function(e){if("string"!=typeof e||0===e.length)return!1;let t=Z.splitLines(e);for(let e=0;e<t.length;e++)if(t[e].length<2||"="!==t[e].charAt(1))return!1;return!0},q=Z;let ec=function({window:e}={},t={shimChrome:!0,shimFirefox:!0,shimSafari:!0}){let n=function(e){let t={browser:null,version:null};if(void 0===e||!e.navigator||!e.navigator.userAgent)return t.browser="Not a browser.",t;let{navigator:n}=e;if(n.userAgentData&&n.userAgentData.brands){let e=n.userAgentData.brands.find(e=>"Chromium"===e.brand);if(e)return{browser:"chrome",version:parseInt(e.version,10)}}return n.mozGetUserMedia?(t.browser="firefox",t.version=d(n.userAgent,/Firefox\/(\d+)\./,1)):n.webkitGetUserMedia||!1===e.isSecureContext&&e.webkitRTCPeerConnection?(t.browser="chrome",t.version=d(n.userAgent,/Chrom(e|ium)\/(\d+)\./,2)):e.RTCPeerConnection&&n.userAgent.match(/AppleWebKit\/(\d+)\./)?(t.browser="safari",t.version=d(n.userAgent,/AppleWebKit\/(\d+)\./,1),t.supportsUnifiedPlan=e.RTCRtpTransceiver&&"currentDirection"in e.RTCRtpTransceiver.prototype):t.browser="Not a supported browser.",t}(e),r={browserDetails:n,commonShim:Q,extractVersion:d,disableLog:h,disableWarnings:u,sdp:q};switch(n.browser){case"chrome":if(!y||!y.shimPeerConnection||!t.shimChrome){f("Chrome shim is not included in this adapter release.");break}if(null===n.version){f("Chrome shim can not determine version, not shimming.");break}f("adapter.js shimming chrome."),r.browserShim=y,eo(e,n),ea(e,n),y.shimGetUserMedia(e,n),y.shimMediaStream(e,n),y.shimPeerConnection(e,n),y.shimOnTrack(e,n),y.shimAddTrackRemoveTrack(e,n),y.shimGetSendersWithDtmf(e,n),y.shimSenderReceiverGetStats(e,n),y.fixNegotiationNeeded(e,n),ee(e,n),et(e,n),ei(e,n),en(e,n),er(e,n),es(e,n);break;case"firefox":if(!E||!E.shimPeerConnection||!t.shimFirefox){f("Firefox shim is not included in this adapter release.");break}f("adapter.js shimming firefox."),r.browserShim=E,eo(e,n),ea(e,n),E.shimGetUserMedia(e,n),E.shimPeerConnection(e,n),E.shimOnTrack(e,n),E.shimRemoveStream(e,n),E.shimSenderGetStats(e,n),E.shimReceiverGetStats(e,n),E.shimRTCDataChannel(e,n),E.shimAddTransceiver(e,n),E.shimGetParameters(e,n),E.shimCreateOffer(e,n),E.shimCreateAnswer(e,n),ee(e,n),ei(e,n),en(e,n),er(e,n);break;case"safari":if(!z||!t.shimSafari){f("Safari shim is not included in this adapter release.");break}f("adapter.js shimming safari."),r.browserShim=z,eo(e,n),ea(e,n),z.shimRTCIceServerUrls(e,n),z.shimCreateOfferLegacy(e,n),z.shimCallbacksAPI(e,n),z.shimLocalStreamsAPI(e,n),z.shimRemoteStreamsAPI(e,n),z.shimTrackEventTransceiver(e,n),z.shimGetUserMedia(e,n),z.shimAudioContext(e,n),ee(e,n),et(e,n),en(e,n),er(e,n),es(e,n);break;default:f("Unsupported browser!")}return r}({window:"undefined"==typeof window?void 0:window}),ep=ec.default||ec,ed=new class{isWebRTCSupported(){return"undefined"!=typeof RTCPeerConnection}isBrowserSupported(){let e=this.getBrowser(),t=this.getVersion();return!!this.supportedBrowsers.includes(e)&&("chrome"===e?t>=this.minChromeVersion:"firefox"===e?t>=this.minFirefoxVersion:"safari"===e&&!this.isIOS&&t>=this.minSafariVersion)}getBrowser(){return ep.browserDetails.browser}getVersion(){return ep.browserDetails.version||0}isUnifiedPlanSupported(){let e,t=this.getBrowser(),n=ep.browserDetails.version||0;if("chrome"===t&&n<this.minChromeVersion)return!1;if("firefox"===t&&n>=this.minFirefoxVersion)return!0;if(!window.RTCRtpTransceiver||!("currentDirection"in RTCRtpTransceiver.prototype))return!1;let r=!1;try{(e=new RTCPeerConnection).addTransceiver("audio"),r=!0}catch(e){}finally{e&&e.close()}return r}toString(){return`Supports:
    browser:${this.getBrowser()}
    version:${this.getVersion()}
    isIOS:${this.isIOS}
    isWebRTCSupported:${this.isWebRTCSupported()}
    isBrowserSupported:${this.isBrowserSupported()}
    isUnifiedPlanSupported:${this.isUnifiedPlanSupported()}`}constructor(){this.isIOS="undefined"!=typeof navigator&&["iPad","iPhone","iPod"].includes(navigator.platform),this.supportedBrowsers=["firefox","chrome","safari"],this.minFirefoxVersion=59,this.minChromeVersion=72,this.minSafariVersion=605}},el=e=>!e||/^[A-Za-z0-9]+(?:[ _-][A-Za-z0-9]+)*$/.test(e),eh=()=>Math.random().toString(36).slice(2),eu={iceServers:[{urls:"stun:stun.l.google.com:19302"},{urls:["turn:eu-0.turn.peerjs.com:3478","turn:us-0.turn.peerjs.com:3478"],username:"peerjs",credential:"peerjsp"}],sdpSemantics:"unified-plan"},ef=new class extends n{noop(){}blobToArrayBuffer(e,t){let n=new FileReader;return n.onload=function(e){e.target&&t(e.target.result)},n.readAsArrayBuffer(e),n}binaryStringToArrayBuffer(e){let t=new Uint8Array(e.length);for(let n=0;n<e.length;n++)t[n]=255&e.charCodeAt(n);return t.buffer}isSecure(){return"https:"===location.protocol}constructor(...e){super(...e),this.CLOUD_HOST="0.peerjs.com",this.CLOUD_PORT=443,this.chunkedBrowsers={Chrome:1,chrome:1},this.defaultConfig=eu,this.browser=ed.getBrowser(),this.browserVersion=ed.getVersion(),this.pack=s,this.unpack=i,this.supports=function(){let e,t={browser:ed.isBrowserSupported(),webRTC:ed.isWebRTCSupported(),audioVideo:!1,data:!1,binaryBlob:!1,reliable:!1};if(!t.webRTC)return t;try{let n;e=new RTCPeerConnection(eu),t.audioVideo=!0;try{n=e.createDataChannel("_PEERJSTEST",{ordered:!0}),t.data=!0,t.reliable=!!n.ordered;try{n.binaryType="blob",t.binaryBlob=!ed.isIOS}catch(e){}}catch(e){}finally{n&&n.close()}}catch(e){}finally{e&&e.close()}return t}(),this.validateId=el,this.randomToken=eh}};"use strict";var em=new class{get logLevel(){return this._logLevel}set logLevel(e){this._logLevel=e}log(...e){this._logLevel>=3&&this._print(3,...e)}warn(...e){this._logLevel>=2&&this._print(2,...e)}error(...e){this._logLevel>=1&&this._print(1,...e)}setLogFunction(e){this._print=e}_print(e,...t){let n=["PeerJS: ",...t];for(let e in n)n[e]instanceof Error&&(n[e]="("+n[e].name+") "+n[e].message);e>=3?console.log(...n):e>=2?console.warn("WARNING",...n):e>=1&&console.error("ERROR",...n)}constructor(){this._logLevel=0}},e_={},eg=Object.prototype.hasOwnProperty,ey="~";function eC(){}function ev(e,t,n){this.fn=e,this.context=t,this.once=n||!1}function eb(e,t,n,r,i){if("function"!=typeof n)throw TypeError("The listener must be a function");var s=new ev(n,r||e,i),o=ey?ey+t:t;return e._events[o]?e._events[o].fn?e._events[o]=[e._events[o],s]:e._events[o].push(s):(e._events[o]=s,e._eventsCount++),e}function eT(e,t){0==--e._eventsCount?e._events=new eC:delete e._events[t]}function eS(){this._events=new eC,this._eventsCount=0}Object.create&&(eC.prototype=Object.create(null),new eC().__proto__||(ey=!1)),eS.prototype.eventNames=function(){var e,t,n=[];if(0===this._eventsCount)return n;for(t in e=this._events)eg.call(e,t)&&n.push(ey?t.slice(1):t);return Object.getOwnPropertySymbols?n.concat(Object.getOwnPropertySymbols(e)):n},eS.prototype.listeners=function(e){var t=ey?ey+e:e,n=this._events[t];if(!n)return[];if(n.fn)return[n.fn];for(var r=0,i=n.length,s=Array(i);r<i;r++)s[r]=n[r].fn;return s},eS.prototype.listenerCount=function(e){var t=ey?ey+e:e,n=this._events[t];return n?n.fn?1:n.length:0},eS.prototype.emit=function(e,t,n,r,i,s){var o=ey?ey+e:e;if(!this._events[o])return!1;var a,c,p=this._events[o],d=arguments.length;if(p.fn){switch(p.once&&this.removeListener(e,p.fn,void 0,!0),d){case 1:return p.fn.call(p.context),!0;case 2:return p.fn.call(p.context,t),!0;case 3:return p.fn.call(p.context,t,n),!0;case 4:return p.fn.call(p.context,t,n,r),!0;case 5:return p.fn.call(p.context,t,n,r,i),!0;case 6:return p.fn.call(p.context,t,n,r,i,s),!0}for(c=1,a=Array(d-1);c<d;c++)a[c-1]=arguments[c];p.fn.apply(p.context,a)}else{var l,h=p.length;for(c=0;c<h;c++)switch(p[c].once&&this.removeListener(e,p[c].fn,void 0,!0),d){case 1:p[c].fn.call(p[c].context);break;case 2:p[c].fn.call(p[c].context,t);break;case 3:p[c].fn.call(p[c].context,t,n);break;case 4:p[c].fn.call(p[c].context,t,n,r);break;default:if(!a)for(l=1,a=Array(d-1);l<d;l++)a[l-1]=arguments[l];p[c].fn.apply(p[c].context,a)}}return!0},eS.prototype.on=function(e,t,n){return eb(this,e,t,n,!1)},eS.prototype.once=function(e,t,n){return eb(this,e,t,n,!0)},eS.prototype.removeListener=function(e,t,n,r){var i=ey?ey+e:e;if(!this._events[i])return this;if(!t)return eT(this,i),this;var s=this._events[i];if(s.fn)s.fn!==t||r&&!s.once||n&&s.context!==n||eT(this,i);else{for(var o=0,a=[],c=s.length;o<c;o++)(s[o].fn!==t||r&&!s[o].once||n&&s[o].context!==n)&&a.push(s[o]);a.length?this._events[i]=1===a.length?a[0]:a:eT(this,i)}return this},eS.prototype.removeAllListeners=function(e){var t;return e?(t=ey?ey+e:e,this._events[t]&&eT(this,t)):(this._events=new eC,this._eventsCount=0),this},eS.prototype.off=eS.prototype.removeListener,eS.prototype.addListener=eS.prototype.on,eS.prefixed=ey,eS.EventEmitter=eS,e_=eS;var ek=function(e){return e.Data="data",e.Media="media",e}({}),eR=function(e){return e.BrowserIncompatible="browser-incompatible",e.Disconnected="disconnected",e.InvalidID="invalid-id",e.InvalidKey="invalid-key",e.Network="network",e.PeerUnavailable="peer-unavailable",e.SslUnavailable="ssl-unavailable",e.ServerError="server-error",e.SocketError="socket-error",e.SocketClosed="socket-closed",e.UnavailableID="unavailable-id",e.WebRTC="webrtc",e}({}),eP=function(e){return e.NegotiationFailed="negotiation-failed",e.ConnectionClosed="connection-closed",e}({}),ew=function(e){return e.NotOpenYet="not-open-yet",e.MessageToBig="message-too-big",e}({}),eE=function(e){return e.Binary="binary",e.BinaryUTF8="binary-utf8",e.JSON="json",e.None="raw",e}({}),ex=function(e){return e.Message="message",e.Disconnected="disconnected",e.Error="error",e.Close="close",e}({}),eD=function(e){return e.Heartbeat="HEARTBEAT",e.Candidate="CANDIDATE",e.Offer="OFFER",e.Answer="ANSWER",e.Open="OPEN",e.Error="ERROR",e.IdTaken="ID-TAKEN",e.InvalidKey="INVALID-KEY",e.Leave="LEAVE",e.Expire="EXPIRE",e}({});let eI="1.5.5";class eM extends e_.EventEmitter{start(e,t){this._id=e;let n=`${this._baseUrl}&id=${e}&token=${t}`;!this._socket&&this._disconnected&&(this._socket=new WebSocket(n+"&version="+eI),this._disconnected=!1,this._socket.onmessage=e=>{let t;try{t=JSON.parse(e.data),em.log("Server message received:",t)}catch(t){em.log("Invalid server message",e.data);return}this.emit(ex.Message,t)},this._socket.onclose=e=>{this._disconnected||(em.log("Socket closed.",e),this._cleanup(),this._disconnected=!0,this.emit(ex.Disconnected))},this._socket.onopen=()=>{this._disconnected||(this._sendQueuedMessages(),em.log("Socket open"),this._scheduleHeartbeat())})}_scheduleHeartbeat(){this._wsPingTimer=setTimeout(()=>{this._sendHeartbeat()},this.pingInterval)}_sendHeartbeat(){if(!this._wsOpen())return void em.log("Cannot send heartbeat, because socket closed");let e=JSON.stringify({type:eD.Heartbeat});this._socket.send(e),this._scheduleHeartbeat()}_wsOpen(){return!!this._socket&&1===this._socket.readyState}_sendQueuedMessages(){let e=[...this._messagesQueue];for(let t of(this._messagesQueue=[],e))this.send(t)}send(e){if(this._disconnected)return;if(!this._id)return void this._messagesQueue.push(e);if(!e.type)return void this.emit(ex.Error,"Invalid message");if(!this._wsOpen())return;let t=JSON.stringify(e);this._socket.send(t)}close(){this._disconnected||(this._cleanup(),this._disconnected=!0)}_cleanup(){this._socket&&(this._socket.onopen=this._socket.onmessage=this._socket.onclose=null,this._socket.close(),this._socket=void 0),clearTimeout(this._wsPingTimer)}constructor(e,t,n,r,i,s=5e3){super(),this.pingInterval=s,this._disconnected=!0,this._messagesQueue=[],this._baseUrl=(e?"wss://":"ws://")+t+":"+n+r+"peerjs?key="+i}}class eO{startConnection(e){let t=this._startPeerConnection();if(this.connection.peerConnection=t,this.connection.type===ek.Media&&e._stream&&this._addTracksToConnection(e._stream,t),e.originator){let n=this.connection,r={ordered:!!e.reliable},i=t.createDataChannel(n.label,r);n._initializeDataChannel(i),this._makeOffer()}else this.handleSDP("OFFER",e.sdp)}_startPeerConnection(){em.log("Creating RTCPeerConnection.");let e=new RTCPeerConnection(this.connection.provider.options.config);return this._setupListeners(e),e}_setupListeners(e){let t=this.connection.peer,n=this.connection.connectionId,r=this.connection.type,i=this.connection.provider;em.log("Listening for ICE candidates."),e.onicecandidate=e=>{e.candidate&&e.candidate.candidate&&(em.log(`Received ICE candidates for ${t}:`,e.candidate),i.socket.send({type:eD.Candidate,payload:{candidate:e.candidate,type:r,connectionId:n},dst:t}))},e.oniceconnectionstatechange=()=>{switch(e.iceConnectionState){case"failed":em.log("iceConnectionState is failed, closing connections to "+t),this.connection.emitError(eP.NegotiationFailed,"Negotiation of connection to "+t+" failed."),this.connection.close();break;case"closed":em.log("iceConnectionState is closed, closing connections to "+t),this.connection.emitError(eP.ConnectionClosed,"Connection to "+t+" closed."),this.connection.close();break;case"disconnected":em.log("iceConnectionState changed to disconnected on the connection with "+t);break;case"completed":e.onicecandidate=()=>{}}this.connection.emit("iceStateChanged",e.iceConnectionState)},em.log("Listening for data channel"),e.ondatachannel=e=>{em.log("Received data channel");let r=e.channel;i.getConnection(t,n)._initializeDataChannel(r)},em.log("Listening for remote stream"),e.ontrack=e=>{em.log("Received remote stream");let r=e.streams[0],s=i.getConnection(t,n);s.type===ek.Media&&this._addStreamToMediaConnection(r,s)}}cleanup(){em.log("Cleaning up PeerConnection to "+this.connection.peer);let e=this.connection.peerConnection;if(!e)return;this.connection.peerConnection=null,e.onicecandidate=e.oniceconnectionstatechange=e.ondatachannel=e.ontrack=()=>{};let t="closed"!==e.signalingState,n=!1,r=this.connection.dataChannel;r&&(n=!!r.readyState&&"closed"!==r.readyState),(t||n)&&e.close()}async _makeOffer(){let e=this.connection.peerConnection,t=this.connection.provider;try{let n=await e.createOffer(this.connection.options.constraints);em.log("Created offer."),this.connection.options.sdpTransform&&"function"==typeof this.connection.options.sdpTransform&&(n.sdp=this.connection.options.sdpTransform(n.sdp)||n.sdp);try{await e.setLocalDescription(n),em.log("Set localDescription:",n,`for:${this.connection.peer}`);let r={sdp:n,type:this.connection.type,connectionId:this.connection.connectionId,metadata:this.connection.metadata};if(this.connection.type===ek.Data){let e=this.connection;r={...r,label:e.label,reliable:e.reliable,serialization:e.serialization}}t.socket.send({type:eD.Offer,payload:r,dst:this.connection.peer})}catch(e){"OperationError: Failed to set local offer sdp: Called in wrong state: kHaveRemoteOffer"!=e&&(t.emitError(eR.WebRTC,e),em.log("Failed to setLocalDescription, ",e))}}catch(e){t.emitError(eR.WebRTC,e),em.log("Failed to createOffer, ",e)}}async _makeAnswer(){let e=this.connection.peerConnection,t=this.connection.provider;try{let n=await e.createAnswer();em.log("Created answer."),this.connection.options.sdpTransform&&"function"==typeof this.connection.options.sdpTransform&&(n.sdp=this.connection.options.sdpTransform(n.sdp)||n.sdp);try{await e.setLocalDescription(n),em.log("Set localDescription:",n,`for:${this.connection.peer}`),t.socket.send({type:eD.Answer,payload:{sdp:n,type:this.connection.type,connectionId:this.connection.connectionId},dst:this.connection.peer})}catch(e){t.emitError(eR.WebRTC,e),em.log("Failed to setLocalDescription, ",e)}}catch(e){t.emitError(eR.WebRTC,e),em.log("Failed to create answer, ",e)}}async handleSDP(e,t){t=new RTCSessionDescription(t);let n=this.connection.peerConnection,r=this.connection.provider;em.log("Setting remote description",t);try{await n.setRemoteDescription(t),em.log(`Set remoteDescription:${e} for:${this.connection.peer}`),"OFFER"===e&&await this._makeAnswer()}catch(e){r.emitError(eR.WebRTC,e),em.log("Failed to setRemoteDescription, ",e)}}async handleCandidate(e){em.log("handleCandidate:",e);try{await this.connection.peerConnection.addIceCandidate(e),em.log(`Added ICE candidate for:${this.connection.peer}`)}catch(e){this.connection.provider.emitError(eR.WebRTC,e),em.log("Failed to handleCandidate, ",e)}}_addTracksToConnection(e,t){if(em.log(`add tracks from stream ${e.id} to peer connection`),!t.addTrack)return em.error("Your browser does't support RTCPeerConnection#addTrack. Ignored.");e.getTracks().forEach(n=>{t.addTrack(n,e)})}_addStreamToMediaConnection(e,t){em.log(`add stream ${e.id} to media connection ${t.connectionId}`),t.addStream(e)}constructor(e){this.connection=e}}class eL extends e_.EventEmitter{emitError(e,t){em.error("Error:",t),this.emit("error",new eA(`${e}`,t))}}class eA extends Error{constructor(e,t){"string"==typeof t?super(t):(super(),Object.assign(this,t)),this.type=e}}class ej extends eL{get open(){return this._open}constructor(e,t,n){super(),this.peer=e,this.provider=t,this.options=n,this._open=!1,this.metadata=n.metadata}}class eB extends ej{get type(){return ek.Media}get localStream(){return this._localStream}get remoteStream(){return this._remoteStream}_initializeDataChannel(e){this.dataChannel=e,this.dataChannel.onopen=()=>{em.log(`DC#${this.connectionId} dc connection success`),this.emit("willCloseOnRemote")},this.dataChannel.onclose=()=>{em.log(`DC#${this.connectionId} dc closed for:`,this.peer),this.close()}}addStream(e){em.log("Receiving stream",e),this._remoteStream=e,super.emit("stream",e)}handleMessage(e){let t=e.type,n=e.payload;switch(e.type){case eD.Answer:this._negotiator.handleSDP(t,n.sdp),this._open=!0;break;case eD.Candidate:this._negotiator.handleCandidate(n.candidate);break;default:em.warn(`Unrecognized message type:${t} from peer:${this.peer}`)}}answer(e,t={}){if(this._localStream)return void em.warn("Local stream already exists on this MediaConnection. Are you answering a call twice?");for(let n of(this._localStream=e,t&&t.sdpTransform&&(this.options.sdpTransform=t.sdpTransform),this._negotiator.startConnection({...this.options._payload,_stream:e}),this.provider._getMessages(this.connectionId)))this.handleMessage(n);this._open=!0}close(){this._negotiator&&(this._negotiator.cleanup(),this._negotiator=null),this._localStream=null,this._remoteStream=null,this.provider&&(this.provider._removeConnection(this),this.provider=null),this.options&&this.options._stream&&(this.options._stream=null),this.open&&(this._open=!1,super.emit("close"))}constructor(e,t,n){super(e,t,n),this._localStream=this.options._stream,this.connectionId=this.options.connectionId||eB.ID_PREFIX+ef.randomToken(),this._negotiator=new eO(this),this._localStream&&this._negotiator.startConnection({_stream:this._localStream,originator:!0})}}eB.ID_PREFIX="mc_";class eU{_buildRequest(e){let t=this._options.secure?"https":"http",{host:n,port:r,path:i,key:s}=this._options,o=new URL(`${t}://${n}:${r}${i}${s}/${e}`);return o.searchParams.set("ts",`${Date.now()}${Math.random()}`),o.searchParams.set("version",eI),fetch(o.href,{referrerPolicy:this._options.referrerPolicy})}async retrieveId(){try{let e=await this._buildRequest("id");if(200!==e.status)throw Error(`Error. Status:${e.status}`);return e.text()}catch(t){em.error("Error retrieving ID",t);let e="";throw"/"===this._options.path&&this._options.host!==ef.CLOUD_HOST&&(e=" If you passed in a `path` to your self-hosted PeerServer, you'll also need to pass in that same path when creating a new Peer."),Error("Could not get an ID from the server."+e)}}async listAllPeers(){try{let e=await this._buildRequest("peers");if(200!==e.status){if(401===e.status){let e="";throw e=this._options.host===ef.CLOUD_HOST?"It looks like you're using the cloud server. You can email team@peerjs.com to enable peer listing for your API key.":"You need to enable `allow_discovery` on your self-hosted PeerServer to use this feature.",Error("It doesn't look like you have permission to list peers IDs. "+e)}throw Error(`Error. Status:${e.status}`)}return e.json()}catch(e){throw em.error("Error retrieving list peers",e),Error("Could not get list peers from the server."+e)}}constructor(e){this._options=e}}class eF extends ej{get type(){return ek.Data}_initializeDataChannel(e){this.dataChannel=e,this.dataChannel.onopen=()=>{em.log(`DC#${this.connectionId} dc connection success`),this._open=!0,this.emit("open")},this.dataChannel.onmessage=e=>{em.log(`DC#${this.connectionId} dc onmessage:`,e.data)},this.dataChannel.onclose=()=>{em.log(`DC#${this.connectionId} dc closed for:`,this.peer),this.close()}}close(e){if(e?.flush)return void this.send({__peerData:{type:"close"}});this._negotiator&&(this._negotiator.cleanup(),this._negotiator=null),this.provider&&(this.provider._removeConnection(this),this.provider=null),this.dataChannel&&(this.dataChannel.onopen=null,this.dataChannel.onmessage=null,this.dataChannel.onclose=null,this.dataChannel=null),this.open&&(this._open=!1,super.emit("close"))}send(e,t=!1){return this.open?this._send(e,t):void this.emitError(ew.NotOpenYet,"Connection is not open. You should listen for the `open` event before sending messages.")}async handleMessage(e){let t=e.payload;switch(e.type){case eD.Answer:await this._negotiator.handleSDP(e.type,t.sdp);break;case eD.Candidate:await this._negotiator.handleCandidate(t.candidate);break;default:em.warn("Unrecognized message type:",e.type,"from peer:",this.peer)}}constructor(e,t,n){super(e,t,n),this.connectionId=this.options.connectionId||eF.ID_PREFIX+eh(),this.label=this.options.label||this.connectionId,this.reliable=!!this.options.reliable,this._negotiator=new eO(this),this._negotiator.startConnection(this.options._payload||{originator:!0,reliable:this.reliable})}}eF.ID_PREFIX="dc_",eF.MAX_BUFFERED_AMOUNT=8388608;class eN extends eF{get bufferSize(){return this._bufferSize}_initializeDataChannel(e){super._initializeDataChannel(e),this.dataChannel.binaryType="arraybuffer",this.dataChannel.addEventListener("message",e=>this._handleDataMessage(e))}_bufferedSend(e){(this._buffering||!this._trySend(e))&&(this._buffer.push(e),this._bufferSize=this._buffer.length)}_trySend(e){if(!this.open)return!1;if(this.dataChannel.bufferedAmount>eF.MAX_BUFFERED_AMOUNT)return this._buffering=!0,setTimeout(()=>{this._buffering=!1,this._tryBuffer()},50),!1;try{this.dataChannel.send(e)}catch(e){return em.error(`DC#:${this.connectionId} Error when sending:`,e),this._buffering=!0,this.close(),!1}return!0}_tryBuffer(){if(!this.open||0===this._buffer.length)return;let e=this._buffer[0];this._trySend(e)&&(this._buffer.shift(),this._bufferSize=this._buffer.length,this._tryBuffer())}close(e){if(e?.flush)return void this.send({__peerData:{type:"close"}});this._buffer=[],this._bufferSize=0,super.close()}constructor(...e){super(...e),this._buffer=[],this._bufferSize=0,this._buffering=!1}}class ez extends eN{close(e){super.close(e),this._chunkedData={}}_handleDataMessage({data:e}){let t=i(e),n=t.__peerData;if(n)return"close"===n.type?void this.close():void this._handleChunk(t);this.emit("data",t)}_handleChunk(e){let t=e.__peerData,n=this._chunkedData[t]||{data:[],count:0,total:e.total};if(n.data[e.n]=new Uint8Array(e.data),n.count++,this._chunkedData[t]=n,n.total===n.count){delete this._chunkedData[t];let e=function(e){let t=0;for(let n of e)t+=n.byteLength;let n=new Uint8Array(t),r=0;for(let t of e)n.set(t,r),r+=t.byteLength;return n}(n.data);this._handleDataMessage({data:e})}}_send(e,t){let n=s(e);return n instanceof Promise?this._send_blob(n):!t&&n.byteLength>this.chunker.chunkedMTU?void this._sendChunks(n):void this._bufferedSend(n)}async _send_blob(e){let t=await e;if(t.byteLength>this.chunker.chunkedMTU)return void this._sendChunks(t);this._bufferedSend(t)}_sendChunks(e){let t=this.chunker.chunk(e);for(let e of(em.log(`DC#${this.connectionId} Try to send ${t.length} chunks...`),t))this.send(e,!0)}constructor(e,t,r){super(e,t,r),this.chunker=new n,this.serialization=eE.Binary,this._chunkedData={}}}class e$ extends eN{_handleDataMessage({data:e}){super.emit("data",e)}_send(e,t){this._bufferedSend(e)}constructor(...e){super(...e),this.serialization=eE.None}}class eV extends eN{_handleDataMessage({data:e}){let t=this.parse(this.decoder.decode(e)),n=t.__peerData;if(n&&"close"===n.type)return void this.close();this.emit("data",t)}_send(e,t){let n=this.encoder.encode(this.stringify(e));if(n.byteLength>=ef.chunkedMTU)return void this.emitError(ew.MessageToBig,"Message too big for JSON channel");this._bufferedSend(n)}constructor(...e){super(...e),this.serialization=eE.JSON,this.encoder=new TextEncoder,this.decoder=new TextDecoder,this.stringify=JSON.stringify,this.parse=JSON.parse}}class eG extends eL{get id(){return this._id}get options(){return this._options}get open(){return this._open}get socket(){return this._socket}get connections(){let e=Object.create(null);for(let[t,n]of this._connections)e[t]=n;return e}get destroyed(){return this._destroyed}get disconnected(){return this._disconnected}_createServerConnection(){let e=new eM(this._options.secure,this._options.host,this._options.port,this._options.path,this._options.key,this._options.pingInterval);return e.on(ex.Message,e=>{this._handleMessage(e)}),e.on(ex.Error,e=>{this._abort(eR.SocketError,e)}),e.on(ex.Disconnected,()=>{this.disconnected||(this.emitError(eR.Network,"Lost connection to server."),this.disconnect())}),e.on(ex.Close,()=>{this.disconnected||this._abort(eR.SocketClosed,"Underlying socket is already closed.")}),e}_initialize(e){this._id=e,this.socket.start(e,this._options.token)}_handleMessage(e){let t=e.type,n=e.payload,r=e.src;switch(t){case eD.Open:this._lastServerId=this.id,this._open=!0,this.emit("open",this.id);break;case eD.Error:this._abort(eR.ServerError,n.msg);break;case eD.IdTaken:this._abort(eR.UnavailableID,`ID "${this.id}" is taken`);break;case eD.InvalidKey:this._abort(eR.InvalidKey,`API KEY "${this._options.key}" is invalid`);break;case eD.Leave:em.log(`Received leave message from ${r}`),this._cleanupPeer(r),this._connections.delete(r);break;case eD.Expire:this.emitError(eR.PeerUnavailable,`Could not connect to peer ${r}`);break;case eD.Offer:{let e=n.connectionId,t=this.getConnection(r,e);if(t&&(t.close(),em.warn(`Offer received for existing Connection ID:${e}`)),n.type===ek.Media){let i=new eB(r,this,{connectionId:e,_payload:n,metadata:n.metadata});t=i,this._addConnection(r,t),this.emit("call",i)}else{if(n.type!==ek.Data)return void em.warn(`Received malformed connection type:${n.type}`);let i=new this._serializers[n.serialization](r,this,{connectionId:e,_payload:n,metadata:n.metadata,label:n.label,serialization:n.serialization,reliable:n.reliable});t=i,this._addConnection(r,t),this.emit("connection",i)}for(let n of this._getMessages(e))t.handleMessage(n);break}default:{if(!n)return void em.warn(`You received a malformed message from ${r} of type ${t}`);let i=n.connectionId,s=this.getConnection(r,i);s&&s.peerConnection?s.handleMessage(e):i?this._storeMessage(i,e):em.warn("You received an unrecognized message:",e)}}}_storeMessage(e,t){this._lostMessages.has(e)||this._lostMessages.set(e,[]),this._lostMessages.get(e).push(t)}_getMessages(e){let t=this._lostMessages.get(e);return t?(this._lostMessages.delete(e),t):[]}connect(e,t={}){if(t={serialization:"default",...t},this.disconnected){em.warn("You cannot connect to a new Peer because you called .disconnect() on this Peer and ended your connection with the server. You can create a new Peer to reconnect, or call reconnect on this peer if you believe its ID to still be available."),this.emitError(eR.Disconnected,"Cannot connect to new Peer after disconnecting from server.");return}let n=new this._serializers[t.serialization](e,this,t);return this._addConnection(e,n),n}call(e,t,n={}){if(this.disconnected){em.warn("You cannot connect to a new Peer because you called .disconnect() on this Peer and ended your connection with the server. You can create a new Peer to reconnect."),this.emitError(eR.Disconnected,"Cannot connect to new Peer after disconnecting from server.");return}if(!t)return void em.error("To call a peer, you must provide a stream from your browser's `getUserMedia`.");let r=new eB(e,this,{...n,_stream:t});return this._addConnection(e,r),r}_addConnection(e,t){em.log(`add connection ${t.type}:${t.connectionId} to peerId:${e}`),this._connections.has(e)||this._connections.set(e,[]),this._connections.get(e).push(t)}_removeConnection(e){let t=this._connections.get(e.peer);if(t){let n=t.indexOf(e);-1!==n&&t.splice(n,1)}this._lostMessages.delete(e.connectionId)}getConnection(e,t){let n=this._connections.get(e);if(!n)return null;for(let e of n)if(e.connectionId===t)return e;return null}_delayedAbort(e,t){setTimeout(()=>{this._abort(e,t)},0)}_abort(e,t){em.error("Aborting!"),this.emitError(e,t),this._lastServerId?this.disconnect():this.destroy()}destroy(){this.destroyed||(em.log(`Destroy peer with ID:${this.id}`),this.disconnect(),this._cleanup(),this._destroyed=!0,this.emit("close"))}_cleanup(){for(let e of this._connections.keys())this._cleanupPeer(e),this._connections.delete(e);this.socket.removeAllListeners()}_cleanupPeer(e){let t=this._connections.get(e);if(t)for(let e of t)e.close()}disconnect(){if(this.disconnected)return;let e=this.id;em.log(`Disconnect peer with ID:${e}`),this._disconnected=!0,this._open=!1,this.socket.close(),this._lastServerId=e,this._id=null,this.emit("disconnected",e)}reconnect(){if(this.disconnected&&!this.destroyed)em.log(`Attempting reconnection to server with ID ${this._lastServerId}`),this._disconnected=!1,this._initialize(this._lastServerId);else if(this.destroyed)throw Error("This peer cannot reconnect to the server. It has already been destroyed.");else if(this.disconnected||this.open)throw Error(`Peer ${this.id} cannot reconnect because it is not disconnected from the server!`);else em.error("In a hurry? We're still trying to make the initial connection!")}listAllPeers(e=e=>{}){this._api.listAllPeers().then(t=>e(t)).catch(e=>this._abort(eR.ServerError,e))}constructor(e,t){let n;if(super(),this._serializers={raw:e$,json:eV,binary:ez,"binary-utf8":ez,default:ez},this._id=null,this._lastServerId=null,this._destroyed=!1,this._disconnected=!1,this._open=!1,this._connections=new Map,this._lostMessages=new Map,e&&e.constructor==Object?t=e:e&&(n=e.toString()),t={debug:0,host:ef.CLOUD_HOST,port:ef.CLOUD_PORT,path:"/",key:eG.DEFAULT_KEY,token:ef.randomToken(),config:ef.defaultConfig,referrerPolicy:"strict-origin-when-cross-origin",serializers:{},...t},this._options=t,this._serializers={...this._serializers,...this.options.serializers},"/"===this._options.host&&(this._options.host=window.location.hostname),this._options.path&&("/"!==this._options.path[0]&&(this._options.path="/"+this._options.path),"/"!==this._options.path[this._options.path.length-1]&&(this._options.path+="/")),void 0===this._options.secure&&this._options.host!==ef.CLOUD_HOST?this._options.secure=ef.isSecure():this._options.host==ef.CLOUD_HOST&&(this._options.secure=!0),this._options.logFunction&&em.setLogFunction(this._options.logFunction),em.logLevel=this._options.debug||0,this._api=new eU(t),this._socket=this._createServerConnection(),!ef.supports.audioVideo&&!ef.supports.data)return void this._delayedAbort(eR.BrowserIncompatible,"The current browser does not support WebRTC");if(n&&!ef.validateId(n))return void this._delayedAbort(eR.InvalidID,`ID "${n}" is invalid`);n?this._initialize(n):this._api.retrieveId().then(e=>this._initialize(e)).catch(e=>this._abort(eR.ServerError,e))}}eG.DEFAULT_KEY="peerjs",PeerClass=eG})();
        return PeerClass;
    }
})(typeof window !== 'undefined' ? window : globalThis);
