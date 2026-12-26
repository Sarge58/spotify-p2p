'use strict';

const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const uri = n => 'spotify:track:' + String(n).padStart(22, '0');

// The fixture does not load Spotify, play audio, contact STUN servers or
// connect to PeerJS Cloud. Only the browser-to-browser data path is real.
function installPlayer({ volume, initialQueue, delay, profile, preferences }) {
    const uri = n => 'spotify:track:' + String(n).padStart(22, '0');
    const item = (id, uid = '') => ({
        name: 'Track ' + Number(id.split(':').at(-1)), uri: id, uid,
        artists: [{ name: 'Artist' }], provider: 'queue'
    });
    window.sent = [];
    window.connections = [];
    window.nativeSend = RTCDataChannel.prototype.send;
    RTCDataChannel.prototype.send = function (raw) {
        if (this.label !== 'spotify-p2p') return nativeSend.call(this, raw);
        const message = JSON.parse(raw);
        sent.push(message);
        window.testSend = payload => nativeSend.call(this, JSON.stringify({
            protocol: message.protocol, sessionId: message.sessionId, ...payload
        }));
        if (window.dropPackets) return;
        if (window.delay > 0) {
            return setTimeout(() => {
                if (this.readyState === 'open') nativeSend.call(this, raw);
            }, window.delay);
        }
        nativeSend.call(this, raw);
    };
    window.delay = delay;
    window.RTCPeerConnection = class extends RTCPeerConnection {
        constructor() {
            super({ iceServers: [] });
            connections.push(this);
        }
        get connectionState() { return this.override || super.connectionState; }
        simulate(state) {
            this.override = state;
            this.dispatchEvent(new Event('connectionstatechange'));
        }
    };
    const listeners = new Map();
    const listen = (event, callback) => {
        if (!listeners.has(event)) listeners.set(event, new Set());
        listeners.get(event).add(callback);
    };
    const off = (event, callback) => listeners.get(event)?.delete(callback);
    window.fire = (event, data) => listeners.get(event)?.forEach(fn => fn({ data }));
    let time = performance.now();
    let pausedAt = 12000;
    let playing = false;
    let nativeVolume = volume;
    let uid = 1;
    const nextUid = () => 'local-queue-' + uid++;
    const queued = initialQueue.map(n => item(uri(n), nextUid()));
    window.calls = [];
    window.action = (name, ...args) => window.Spicetify.Player[name](...args);
    const player = {
        addEventListener: listen, removeEventListener: off,
        data: { item: item(uri(1)) },
        getDuration: () => 300000, isPlaying: () => playing,
        getProgress: () => pausedAt + (playing ? performance.now() - time : 0),
        play() {
            if (playing) return;
            calls.push(['play']);
            time = performance.now();
            playing = true;
            fire('onplaypause', this.data);
        },
        pause() {
            if (!playing) return;
            calls.push(['pause']);
            pausedAt = this.getProgress();
            playing = false;
            fire('onplaypause', this.data);
        },
        seek(position) {
            calls.push(['seek', position]);
            pausedAt = position;
            time = performance.now();
            if (playing) fire('onprogress', position);
        },
        async playUri(id) {
            calls.push(['play-uri', id]);
            if (window.loadDelay) await new Promise(resolve => setTimeout(resolve, window.loadDelay));
            if (window.unavailable === id) throw Error('unavailable');
            this.data.item = item(id);
            time = performance.now();
            pausedAt = 0;
            const paused = !playing;
            playing = true;
            fire('songchange', this.data);
            if (paused) fire('onplaypause', this.data);
        },
        next() {
            const track = queued.shift();
            fire('queue_update');
            return this.playUri(track?.uri || uri(2));
        },
        getVolume: () => nativeVolume,
        setVolume(value) { calls.push(['volume', value]); nativeVolume = value; }
    };
    setInterval(() => { if (playing) fire('onprogress', player.getProgress()); }, 100);
    const api = {
        _events: { addListener: listen, removeListener: off },
        getQueue: () => ({ queued, nextUp: [item(uri(555))] }),
        async addToQueue(tracks) {
            calls.push(['add', tracks]);
            if (window.queueDelay) await new Promise(resolve => setTimeout(resolve, window.queueDelay));
            for (const track of tracks) queued.push(item(track.uri, nextUid()));
            fire('queue_update');
        },
        async reorderQueue([from], target) {
            calls.push(['reorder', from, target]);
            const index = queued.findIndex(t => t.uid === from.uid);
            const [moving] = queued.splice(index, 1);
            const dest = queued.findIndex(t => t.uid === (target.before || target.after).uid);
            queued.splice(dest + (target.after ? 1 : 0), 0, moving);
            fire('queue_update');
        }
    };
    if (preferences) localStorage.setItem('spotify-p2p:preferences:v1', JSON.stringify(preferences));
    window.Spicetify = {
        Platform: { PlayerAPI: api, UserAPI: { getUser: async () => profile } },
        Player: player,
        Topbar: { Button: class {
            constructor(name, icon, toggle) {
                this.element = document.body.appendChild(document.createElement('button'));
                this.element.textContent = name;
                this.element.onclick = toggle;
            }
        } },
        ContextMenu: { Item: class {
            constructor(name, onClick, shouldAdd) { Object.assign(this, { name, onClick, shouldAdd }); }
            register() { window.menu = this; }
            deregister() { window.menu = null; }
        } }
    };
}

async function setup(t, { collisions = 0 } = {}) {
    const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
    const clients = new Map();
    const signaling = [];
    const errors = [];
    t.after(async () => {
        await browser.close();
        assert.deepEqual(errors, []);
    });
    async function client(name, {
        volume = .5, initialQueue = [], delay = 0, profile = { displayName: name }, preferences
    } = {}) {
        const context = await browser.newContext({ viewport: { width: 880, height: 900 } });
        context.setDefaultTimeout(6000);
        await context.routeWebSocket('**/*', socket => {
            const url = new URL(socket.url());
            assert.equal(url.hostname, '0.peerjs.com');
            const id = url.searchParams.get('id');
            signaling.push(id);
            if (collisions > 0 && id.startsWith('spotify-p2p-')) {
                collisions--;
                return socket.send(JSON.stringify({ type: 'ID-TAKEN' }));
            }
            if (clients.has(id)) return socket.send(JSON.stringify({ type: 'ID-TAKEN' }));
            clients.set(id, socket);
            socket.onClose(() => clients.delete(id));
            socket.onMessage(raw => {
                const msg = JSON.parse(raw);
                if (msg.type === 'HEARTBEAT') return;
                signaling.push(raw);
                const dest = clients.get(msg.dst);
                if (dest) dest.send(JSON.stringify({ ...msg, src: id }));
                else if (msg.type === 'OFFER') socket.send(JSON.stringify({ type: 'EXPIRE', src: msg.dst }));
            });
            socket.send(JSON.stringify({ type: 'OPEN' }));
        });
        await context.route('**/*', route => route.request().url() === 'https://local.test/' ?
            route.fulfill({ contentType: 'text/html', body: '<body style="background:#090909"></body>' }) : route.abort());
        const page = await context.newPage();
        page.on('pageerror', error => errors.push(name + ': ' + error.message));
        await page.goto('https://local.test/');
        await page.evaluate(installPlayer, { volume, initialQueue, delay, profile, preferences });
        await page.addScriptTag({ path: 'extension.js' });
        await page.click('#spotify-p2p-topbar-toggle');
        await page.waitForSelector('#p2p-home:enabled');
        return page;
    }
    return { client, clients, signaling, errors };
}

async function groupCode(host, first = false) {
    if (first) await host.click('#p2p-quick-host');
    else if (!await host.isVisible('#p2p-invite-box')) await host.click('#p2p-host-reconnect');
    await host.waitForSelector('#p2p-copy-pin:enabled');
    const code = await host.textContent('#p2p-invite');
    assert.match(code, /^\d{6}$/);
    return code;
}

async function joinWithCode(guest, code) {
    await guest.fill('#p2p-pin', code);
    await guest.press('#p2p-pin', 'Enter');
    await guest.waitForSelector('#p2p-connection-label2:has-text("Waiting for host approval")');
}

async function invite(host, guest, first = false) {
    const code = await groupCode(host, first);
    await joinWithCode(guest, code);
    await host.waitForSelector('.request .approve:enabled');
    return code;
}

async function requestFor(host, guest) {
    const label = await guest.textContent('#p2p-connection-label2');
    const id = label.match(/Request ([a-zA-Z0-9_-]{5})$/)?.[1];
    assert.ok(id, 'The guest must be able to confirm their request ID');
    return host.locator('.request').filter({ has: host.getByText(id, { exact: true }) });
}

async function approve(host, guest) {
    const card = await requestFor(host, guest);
    await card.locator('.approve').click();
    await guest.waitForSelector('#p2p-sync-btn:enabled');
    await guest.waitForSelector('#p2p-now-playing');
}

module.exports = { setup, groupCode, joinWithCode, invite, requestFor, approve, uri };
