'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { setup, groupCode, joinWithCode, invite, requestFor, approve } = require('./browser-fixture');

test('one copyable code handles simultaneous requests and individual decisions', async t => {
    const { client, clients, signaling } = await setup(t, { collisions: 1 });
    const host = await client('Morgan', { initialQueue: [2] });
    const [first, second, third] = await Promise.all(['Sam', 'Sam', 'Kai'].map(name => client(name)));
    assert.equal(signaling.length, 0);
    assert.equal(await host.locator('#p2p-advanced, #p2p-join-offer, #p2p-host-offer').count(), 0);
    const code = await groupCode(host, true);
    assert.equal(signaling.length, 2, 'retry a code already in use');
    await host.evaluate(() => {
        Object.defineProperty(navigator, 'clipboard', { value: { writeText: async value => { window.copied = value; } } });
    });
    await host.click('#p2p-copy-pin');
    assert.equal(await host.evaluate(() => window.copied), code);
    await Promise.all([first, second, third].map(page => joinWithCode(page, code)));
    await host.waitForSelector('.request:nth-child(3)');
    assert.equal(await host.textContent('#p2p-request-count'), '3');
    assert.equal(await host.textContent('#p2p-invite'), code);
    assert.deepEqual([...clients.keys()], ['spotify-p2p-v3-' + code]);
    assert.deepEqual(await host.evaluate(() => sent), []);
    await approve(host, second);
    await host.evaluate(() => action('play'));
    await second.waitForFunction(() => action('isPlaying'));
    for (const guest of [first, third]) {
        assert.equal(await guest.isEnabled('#p2p-sync-btn'), false);
        assert.equal(await guest.isVisible('#p2p-queue'), false);
        assert.equal(await guest.evaluate(() => action('isPlaying')), false);
    }
    const firstRequest = await requestFor(host, first);
    await firstRequest.locator('.reject').click();
    await first.waitForSelector('#p2p-session-reconnect');
    assert.equal(await host.textContent('#p2p-request-count'), '1');
    assert.equal(await host.textContent('#p2p-invite'), code);
    await host.click('#p2p-close-invites');
    await approve(host, third);
    await third.waitForFunction(() => action('isPlaying'));
    assert.equal(clients.size, 0);
    await first.click('#p2p-session-reconnect');
    await first.fill('#p2p-pin', code);
    await first.click('#p2p-quick-join');
    await first.waitForSelector('#p2p-quick-status:has-text("expired")');
    await third.evaluate(() => action('pause'));
    await second.waitForFunction(() => !action('isPlaying'));
    assert.equal(await host.locator('#p2p-host-guests .peer').count(), 2);
    assert.equal(clients.size, 0);
});

test('a dropped host signaling socket leaves existing direct connections intact', async t => {
    const { client, clients } = await setup(t);
    const host = await client('Host');
    const a = await client('A');
    const b = await client('B');
    const code = await invite(host, a, true);
    await approve(host, a);
    await invite(host, b);
    const id = 'spotify-p2p-v3-' + code;
    await clients.get(id).close();
    clients.delete(id);
    await host.waitForSelector('#p2p-host-reconnect');
    assert.equal(await host.isVisible('#p2p-invite-box'), false);
    await approve(host, b);
    await a.evaluate(() => action('play'));
    await b.waitForFunction(() => action('isPlaying'));
    assert.equal(clients.size, 0);
});

test('expiry with the panel hidden releases the code and keeps pending approvals', async t => {
    const { client, clients } = await setup(t);
    const host = await client('Host');
    const guest = await client('Guest');
    const start = Date.now();
    await host.clock.setFixedTime(start);
    await invite(host, guest, true);
    await host.click('#p2p-close');
    await host.clock.setFixedTime(start + 300000);
    await host.waitForFunction(() => document.getElementById('p2p-invite-box').hidden);
    assert.equal(clients.size, 0);
    await host.click('#spotify-p2p-topbar-toggle');
    assert.equal(await guest.isEnabled('#p2p-sync-btn'), false);
    await approve(host, guest);
    await host.evaluate(() => action('play'));
    await guest.waitForFunction(() => action('isPlaying'));
});

test('canceling the last pending request leaves the code available to a new guest', async t => {
    const { client, clients } = await setup(t);
    const host = await client('Host');
    const guest = await client('Canceled');
    const other = await client('New');
    const code = await invite(host, guest, true);
    await guest.click('#p2p-session-leave');
    await host.waitForSelector('#p2p-host-approval', { state: 'hidden' });
    assert.equal(await invite(host, other), code);
    await approve(host, other);
    await host.evaluate(() => { Spicetify.Player.data.item.name = 'Updated title'; });
    await other.waitForSelector('#p2p-now-playing:has-text("Updated title")');
    await host.click('#p2p-host-leave');
    await other.waitForSelector('#p2p-session-reconnect');
    assert.equal(clients.size, 0);
});

test('a late profile does not move or refocus an approval already under review', async t => {
    const { client } = await setup(t);
    const host = await client('Host');
    const slow = await client('Slow');
    const first = await client('First');
    const code = await groupCode(host, true);
    await slow.evaluate(() => { window.dropPackets = true; });
    await joinWithCode(slow, code);
    await invite(host, first);
    await host.focus('.request .approve');
    await slow.evaluate(() => {
        window.dropPackets = false;
        testSend({ type: 'profile', profile: { name: 'Slow' } });
    });
    await host.waitForSelector('.request:nth-child(2)');
    assert.deepEqual(await host.locator('.request-name').allTextContents(), ['First', 'Slow']);
    assert.equal(await host.locator('.request:first-child .approve:focus').count(), 1);
    await host.keyboard.press('Enter');
    await first.waitForSelector('#p2p-now-playing');
    assert.equal(await slow.isEnabled('#p2p-sync-btn'), false);
    assert.equal(await host.textContent('.request-name'), 'Slow');
});

test('closing an empty invitation releases its socket and permits another code', async t => {
    const { client, clients } = await setup(t);
    const host = await client('Host');
    await groupCode(host, true);
    await host.click('#p2p-close-invites');
    await host.waitForSelector('#p2p-host-reconnect');
    assert.equal(clients.size, 0);
    await groupCode(host);
    assert.equal(clients.size, 1);
    await host.click('#p2p-host-leave');
    await host.waitForSelector('#p2p-quick-host');
    assert.equal(clients.size, 0);
});
