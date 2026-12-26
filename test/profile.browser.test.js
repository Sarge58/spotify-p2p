'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { setup, invite, approve } = require('./browser-fixture');

const settings = 'spotify-p2p:preferences:v1';

test('the preview and join request use only the public display name, preserving saved friends', async t => {
    const { client, signaling } = await setup(t);
    const host = await client('Host 🎧', { profile: { display_name: 'Host 🎧', id: 'private-host-id' } });
    const friend = { key: 'A'.repeat(22), name: 'Local label' };
    const guest = await client('Guest', {
        preferences: { name: 'Old nickname', friends: [friend] },
        profile: {
            displayName: '  Renée <i>test</i>  ', username: 'private-login',
            uri: 'spotify:user:private-login', accountId: 'private-account',
            email: 'private@example.com', images: [{ url: 'private-image' }]
        }
    });
    const name = 'Renée <i>test</i>';
    assert.equal(await guest.locator('#p2p-name').count(), 0);
    assert.equal(await guest.textContent('#p2p-display-name'), name);
    assert.equal(await guest.locator('#p2p-display-name i').count(), 0);
    assert.deepEqual(await guest.evaluate(key => JSON.parse(localStorage.getItem(key)), settings),
        { friends: [friend] });
    assert.equal(signaling.length, 0);
    await invite(host, guest, true);
    assert.equal(await host.textContent('.request-name'), name);
    assert.deepEqual(await guest.evaluate(() => sent.find(m => m.type === 'profile').profile), { name });
    assert.deepEqual(await host.evaluate(() => sent), []);
    await approve(host, guest);
    assert.equal(await guest.textContent('#p2p-peer-info strong'), 'Host 🎧');
    assert.deepEqual(await host.evaluate(() => sent.find(m => m.type === 'profile').profile), { name: 'Host 🎧' });
    assert.doesNotMatch(signaling.join(' '), /private-|private@|Old nickname|Renée|Host 🎧/);
    assert.equal(await host.evaluate(key => localStorage.getItem(key), settings), null);
});

test('profile errors and login ID fallbacks still allow anonymous pairing', async t => {
    const { client } = await setup(t);
    const host = await client('No user', { profile: null });
    const guest = await client('No public name', {
        profile: { displayName: 'private-identifier', username: 'private-identifier' }
    });
    for (const page of [host, guest]) assert.equal(await page.textContent('#p2p-display-name'), 'Host or Guest');
    await host.click('#p2p-close');
    await host.evaluate(() => { Spicetify.Platform.UserAPI.getUser = async () => { throw Error('offline'); }; });
    await host.click('#spotify-p2p-topbar-toggle');
    await invite(host, guest, true);
    assert.equal(await host.textContent('.request-name'), 'Guest 1');
    await approve(host, guest);
    assert.equal(await guest.textContent('#p2p-peer-info strong'), 'Host');
    assert.doesNotMatch(await guest.evaluate(() => JSON.stringify(sent)), /private-identifier/);
});

test('a delayed profile cannot replace a newer preview or change the session name', async t => {
    const { client } = await setup(t);
    const host = await client('Original');
    const guest = await client('Guest');
    await host.click('#p2p-close');
    await host.evaluate(() => {
        Spicetify.Platform.UserAPI.getUser = () => new Promise(resolve => { window.finishLookup = resolve; });
    });
    await host.click('#spotify-p2p-topbar-toggle');
    assert.equal(await host.isEnabled('#p2p-quick-host'), false);
    await host.click('#p2p-close');
    await host.evaluate(() => { Spicetify.Platform.UserAPI.getUser = async () => ({ displayName: 'Current' }); });
    await host.click('#spotify-p2p-topbar-toggle');
    await host.waitForSelector('#p2p-display-name:has-text("Current")');
    await host.evaluate(() => finishLookup({ displayName: 'Stale' }));
    assert.equal(await host.textContent('#p2p-display-name'), 'Current');
    await invite(host, guest, true);
    await host.click('#p2p-close');
    await host.evaluate(() => { Spicetify.Platform.UserAPI.getUser = async () => ({ displayName: 'Next' }); });
    await host.click('#spotify-p2p-topbar-toggle');
    await approve(host, guest);
    assert.equal(await guest.textContent('#p2p-peer-info strong'), 'Current');
    await host.click('#p2p-host-leave');
    await host.waitForSelector('#p2p-display-name:has-text("Next")');
});

test('an unavailable or stalled Spotify API cannot block hosting', async t => {
    const { client, clients } = await setup(t);
    const page = await client('Original');
    await page.click('#p2p-close');
    await page.evaluate(() => { delete Spicetify.Platform.UserAPI; });
    await page.click('#spotify-p2p-topbar-toggle');
    await page.waitForSelector('#p2p-display-name:has-text("Host or Guest")');
    await page.click('#p2p-close');
    await page.clock.install();
    await page.evaluate(() => { Spicetify.Platform.UserAPI = { getUser: () => new Promise(() => {}) }; });
    await page.click('#spotify-p2p-topbar-toggle');
    assert.equal(await page.isEnabled('#p2p-quick-join'), false);
    await page.clock.fastForward(1510);
    assert.equal(await page.textContent('#p2p-display-name'), 'Host or Guest');
    assert.equal(clients.size, 0);
    await page.click('#p2p-quick-host');
    await page.waitForSelector('#p2p-copy-pin:enabled');
});
