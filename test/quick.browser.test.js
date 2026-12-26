const test = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

test('quick pairing releases both PeerJS sockets before approval and syncs over WebRTC', async t => {
    const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
    t.after(() => browser.close());
    const context = await browser.newContext();
    context.setDefaultTimeout(7000);
    const clients = new Map();
    const errors = [];
    let attempts = 0;
    // Route only signaling locally. Chromium still negotiates a real RTC data channel.
    await context.routeWebSocket('**/*', socket => {
        const url = new URL(socket.url());
        assert.equal(url.hostname, '0.peerjs.com');
        const id = url.searchParams.get('id');
        if (++attempts === 1) return socket.send(JSON.stringify({ type: 'ID-TAKEN' }));
        clients.set(id, socket);
        socket.onClose(() => clients.delete(id));
        socket.onMessage(raw => {
            const msg = JSON.parse(raw);
            if (msg.type === 'HEARTBEAT') return;
            const dest = clients.get(msg.dst);
            if (dest) dest.send(JSON.stringify({ ...msg, src: id }));
            else if (msg.type === 'OFFER') socket.send(JSON.stringify({ type: 'EXPIRE', src: msg.dst }));
        });
        socket.send(JSON.stringify({ type: 'OPEN' }));
    });
    await context.route('https://local.test/', route => route.fulfill({ contentType: 'text/html', body: '<body></body>' }));
    async function client() {
        const page = await context.newPage();
        page.on('pageerror', error => errors.push(error.message));
        await page.goto('https://local.test/');
        await page.evaluate(() => {
            window.RTCPeerConnection = class extends RTCPeerConnection {
                constructor() { super({ iceServers: [] }); }
            };
            window.Spicetify = {
                Platform: {},
                Topbar: { Button: class {
                    constructor(name, icon, toggle) {
                        this.element = document.body.appendChild(document.createElement('button'));
                        this.element.onclick = toggle;
                    }
                } },
                Player: {
                    addEventListener() {}, removeEventListener() {},
                    isPlaying: () => false, getProgress: () => 0,
                    data: { item: { name: 'Test track', uri: 'spotify:track:test' } }
                }
            };
        });
        await page.addScriptTag({ path: 'extension.js' });
        await page.click('#spotify-p2p-topbar-toggle');
        return page;
    }
    const host = await client();
    const guest = await client();
    assert.equal(attempts, 0);
    await host.click('#p2p-quick-host');
    await host.waitForSelector('#p2p-copy-pin:enabled');
    assert.equal(attempts, 2);
    const pin = await host.textContent('#p2p-invite');
    assert.match(pin, /^\d{6}$/);
    await guest.fill('#p2p-pin', pin);
    await guest.press('#p2p-pin', 'Enter');
    await host.waitForSelector('#p2p-host-approve');
    await guest.waitForSelector('#p2p-sync-btn:disabled');
    assert.equal(clients.size, 0);
    assert.equal(await guest.isVisible('#p2p-now-playing'), false);
    await host.click('#p2p-host-approve');
    await guest.waitForSelector('#p2p-now-playing:has-text("Test track")');
    await host.evaluate(() => { Spicetify.Player.data.item.name = 'Updated title'; });
    await guest.waitForSelector('#p2p-now-playing:has-text("Updated title")');
    assert.equal(attempts, 3);
    await host.click('#p2p-host-leave');
    await guest.click('#p2p-session-reconnect');
    await guest.fill('#p2p-pin', pin);
    await guest.click('#p2p-quick-join');
    await guest.waitForSelector('#p2p-quick-status:has-text("expired")');
    await host.click('#p2p-quick-host');
    await host.waitForSelector('#p2p-copy-pin:enabled');
    await host.click('#p2p-host-leave');
    await host.clock.install();
    await host.click('#p2p-quick-host');
    await host.waitForSelector('#p2p-copy-pin:enabled');
    await host.clock.fastForward(300001);
    await host.waitForSelector('#p2p-quick-status:has-text("expired")');
    await host.click('#p2p-advanced summary');
    await host.click('#p2p-host-btn');
    await host.waitForSelector('#p2p-host-copy:enabled');
    assert.equal(clients.size, 0);
    await guest.click('#p2p-advanced summary');
    await guest.click('#p2p-join-btn');
    await guest.fill('#p2p-join-offer', await host.textContent('#p2p-host-offer'));
    await guest.click('#p2p-join-connect');
    await guest.waitForSelector('#p2p-join-copy');
    await host.fill('#p2p-host-answer', await guest.textContent('#p2p-join-answer'));
    await host.click('#p2p-host-accept');
    await host.click('#p2p-host-approve');
    await guest.waitForSelector('#p2p-now-playing:has-text("Updated title")');
    assert.equal(attempts, 6);
    assert.deepEqual(errors, []);
});
