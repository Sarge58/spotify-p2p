'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {
    validatePeerMessage, createPeerMessage, validateQueueSnapshot, validateQueueEdit, parseQueueInput,
    validateControlMessage, normalizeProfile, targetPosition, timeLeft, MAX_QUEUE, median, DRIFT_THRESHOLD
} = require('../extension.js');

const id = 'a'.repeat(22);
const uri = 'spotify:track:' + id;
const message = (payload, recipient) => validatePeerMessage(createPeerMessage(payload, id), recipient, id);

test('countdown rounds up to an actual expiration and survives late timers', () => {
    assert.deepEqual([300000, 299999, 299000, 59001, 59000, 1, 0, -4000].map(timeLeft),
        ['5:00', '5:00', '4:59', '1:00', '0:59', '0:01', '0:00', '0:00']);
});

test('offset correction uses elapsed playback and a bounded half RTT, never the remote wall clock', () => {
    const track = { playing: true, pos: 10000, ts: Date.now() + 900000 };
    assert.equal(targetPosition(track, 120, 400), 10460);
    assert.equal(targetPosition({ ...track, ts: 0 }, 120, 400), 10460);
    assert.equal(targetPosition({ ...track, playing: false }, 120, 400), 10000);
    assert.equal(targetPosition(track, 9000, 0), 10500);
    assert.equal(targetPosition(track, 500, 500, 10350), 10350);
    assert.equal(targetPosition(track, null, 0), 10000);
    assert.equal(median([100, 115, 45, 4010, 95]), 100);
    assert.ok(DRIFT_THRESHOLD >= 150 && DRIFT_THRESHOLD <= 250);
});

test('queue accepts Spotify song and episode links, rejects non-catalog inputs', () => {
    assert.equal(parseQueueInput(uri), uri);
    assert.equal(parseQueueInput('https://open.spotify.com/intl-de/track/' + id + '?si=test'), uri);
    assert.equal(parseQueueInput('https://open.spotify.com/episode/' + id), 'spotify:episode:' + id);
    for (const text of ['spotify:local:' + id, 'spotify:track:abc', 'https://example.com/track/' + id,
        'https://open.spotify.com/playlist/' + id, 'https://open.spotify.com/track/' + id + '/extra']) {
        assert.equal(parseQueueInput(text), null);
    }
});

test('queue edits are limited to bounded adjacent moves or one add, assigned by role', () => {
    const edit = { type: 'edit', action: 'move', revision: 2, index: 1, direction: -1 };
    assert.deepEqual(message(edit, 'host'), edit);
    assert.equal(message(edit, 'guest'), null);
    assert.equal(message({ type: 'edit', action: 'add', uri }, 'host').uri, uri);
    for (const bad of [{ direction: 2 }, { index: 0 }, { index: MAX_QUEUE }, { revision: -1 },
        { revision: 1.5 }, { action: 'clear' }, { action: 'add', uri: 'spotify:local:test' }]) {
        assert.equal(validateQueueEdit({ ...edit, ...bad }), null);
    }
    const snapshot = { type: 'queue', canAdd: true, canMove: true, revision: 2, more: false,
        items: [{ name: 'Test', uri, artist: 'Listener' }] };
    assert.deepEqual(message(snapshot, 'guest'), snapshot);
    assert.equal(message(snapshot, 'host'), null);
    assert.equal(validateQueueSnapshot({ ...snapshot, items: Array(MAX_QUEUE + 1).fill(snapshot.items[0]) }), null);
    assert.equal(validateQueueSnapshot({ ...snapshot, items: [{ ...snapshot.items[0], artist: 'x'.repeat(101) }] }), null);
});

test('reject malformed quality reports, profile spoofing controls and unknown actions', () => {
    const ping = { type: 'ping', seq: 4, rtt: 90, drift: -22 };
    assert.deepEqual(message(ping, 'host'), ping);
    assert.equal(message(ping, 'guest'), null);
    for (const bad of [{ seq: -1 }, { rtt: Infinity }, { drift: NaN }, { seq: null }, { drift: '0' }]) {
        assert.equal(message({ ...ping, ...bad }, 'host'), null);
    }
    for (const key of ['constructor', 'toString', '__proto__', 'setVolume', 'volume', 'setMute']) {
        assert.equal(message({ type: key }, 'host'), null);
        assert.equal(validateControlMessage({ action: key }), null);
    }
    assert.equal(normalizeProfile({ name: '\u202eHi\tthere' }).name, 'Hithere');
    assert.equal(message({ type: 'save-request', key: 'short' }, 'guest'), null);
    assert.equal(message({ type: 'challenge', nonce: id }, 'guest').nonce, id);
});

test('a late packet alone cannot trigger a small correction, but intentional changes can', () => {
    const { shouldCorrect } = require('../extension.js');
    assert.equal(shouldCorrect(179, null), false);
    assert.equal(shouldCorrect(-180, 179), false);
    assert.equal(shouldCorrect(-180, -179), true);
    assert.equal(shouldCorrect(151, null, true), true);
    assert.equal(shouldCorrect(150, 500, true), false);
    assert.equal(shouldCorrect(-500, null), true);
    assert.equal(shouldCorrect(NaN, null, true), false);
});
