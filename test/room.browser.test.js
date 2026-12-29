const test = require('node:test');
const assert = require('node:assert/strict');
const { setup, groupCode, joinWithCode, invite, approve, uri } = require('./browser-fixture');

test('independent approvals, group fan-out, rejection and member cleanup', async t => {
    const { client, clients, signaling } = await setup(t);
    const host = await client('Host Alice', { initialQueue: [2, 3] });
    const b = await client('Bea');
    const c = await client('Chris');
    const other = await client('<i>untrusted</i>');
    const code = await invite(host, b, true);
    assert.equal(await host.textContent('.request-name'), 'Bea');
    await approve(host, b);
    assert.equal(await invite(host, c), code);
    assert.equal(await c.isVisible('#p2p-queue'), false);
    assert.equal(await c.isVisible('#p2p-now-playing'), false);
    await host.evaluate(() => action('play'));
    await b.waitForFunction(() => action('isPlaying'));
    assert.equal(await c.evaluate(() => action('isPlaying')), false);
    await approve(host, c);
    await c.waitForFunction(() => action('isPlaying'));
    await b.waitForSelector('#p2p-listeners:has-text("Chris")');
    assert.equal(await invite(host, other), code);
    assert.equal(await host.textContent('.request-name'), '<i>untrusted</i>');
    assert.equal(await host.locator('.request-name i').count(), 0);
    await host.click('.request .reject');
    await other.waitForSelector('#p2p-session-reconnect');
    assert.equal(await host.locator('#p2p-host-guests .peer').count(), 2);
    assert.equal(clients.size, 1);
    for (const page of [host, b, c]) await page.evaluate(() => { calls.length = 0; });
    await b.evaluate(() => action('pause'));
    await c.waitForFunction(() => !action('isPlaying'));
    await b.evaluate(() => action('seek', 68901));
    await c.waitForFunction(() => action('getProgress') === 68901);
    await c.evaluate(id => action('playUri', id), uri(7));
    await b.waitForSelector('#p2p-now-playing:has-text("Track 7")');
    await host.getByRole('button', { name: 'Remove Bea' }).click();
    await b.waitForSelector('#p2p-session-reconnect');
    await host.evaluate(() => action('pause'));
    await c.waitForFunction(() => !action('isPlaying'));
    assert.equal(await host.locator('#p2p-host-guests .peer').count(), 1);
    assert.equal(await b.evaluate(() => action('isPlaying')), true);
    await host.click('#p2p-host-leave');
    await c.waitForSelector('#p2p-session-reconnect');
    assert.equal(clients.size, 0);
    assert.doesNotMatch(signaling.join(' '), /Bea|Host Alice|Chris|spotify:track:|untrusted/);
});

test('priority queue edits use native references and never touch another listener’s volume or queue', async t => {
    const { client } = await setup(t);
    const host = await client('Host', { volume: .21, initialQueue: [2, 3] });
    const guest = await client('Listener', { volume: .73, initialQueue: [99] });
    await invite(host, guest, true);
    await approve(host, guest);
    await guest.waitForSelector('#p2p-queue-list li:nth-child(2)');
    assert.doesNotMatch(await guest.textContent('#p2p-queue-list'), /Track 555|Track 99/);
    await guest.fill('#p2p-queue-input', 'https://open.spotify.com/track/' + uri(4).split(':')[2] + '?si=test');
    await guest.click('#p2p-queue-add');
    await host.waitForSelector('#p2p-queue-list li:nth-child(3):has-text("Track 4")');
    await guest.getByRole('button', { name: 'Move Track 4 up' }).click();
    await host.waitForSelector('#p2p-queue-list li:nth-child(2):has-text("Track 4")');
    await host.getByRole('button', { name: 'Move Track 2 down' }).click();
    await guest.waitForSelector('#p2p-queue-list li:first-child:has-text("Track 4")');
    await host.evaluate(id => { if (menu.shouldAdd([id])) menu.onClick([id]); }, uri(5));
    await guest.waitForSelector('#p2p-queue-list li:nth-child(4):has-text("Track 5")');
    await guest.click('#p2p-skip');
    await guest.waitForSelector('#p2p-now-playing:has-text("Track 4")');
    assert.equal(await guest.locator('#p2p-queue-list li').count(), 3);
    assert.equal(await guest.evaluate(() => Spicetify.Platform.PlayerAPI.getQueue().queued[0].name), 'Track 99');
    assert.equal(await guest.evaluate(() => action('getVolume')), .73);
    for (const page of [host, guest]) {
        assert.equal(await page.locator('#p2p-volume-row, #p2p-volume').count(), 0);
    }
    await guest.evaluate(() => action('setVolume', .38));
    await host.click('#p2p-host-sync');
    await guest.click('#p2p-session-leave');
    assert.equal(await guest.evaluate(() => action('getVolume')), .38);
    assert.equal(await host.evaluate(() => action('getVolume')), .21);
    assert.deepEqual(await host.evaluate(() => calls.filter(c => c[0] === 'volume')), []);
    assert.deepEqual(await guest.evaluate(() => calls.filter(c => c[0] === 'volume')), [['volume', .38]]);
    assert.equal(await guest.evaluate(() => sent.some(m => JSON.stringify(m).includes('volume'))), false);
});

test('mutual save, extension reload, private invite in reverse roles and local forget', async t => {
    const { client, clients, signaling } = await setup(t);
    const a = await client('Ada');
    const b = await client('Lee');
    await invite(a, b, true);
    await approve(a, b);
    await b.getByRole('button', { name: 'Remember Ada' }).click();
    await a.getByRole('button', { name: 'Decline' }).click();
    await b.getByRole('button', { name: 'Remember Ada' }).waitFor();
    await a.getByRole('button', { name: 'Remember Lee' }).click();
    await b.getByRole('button', { name: 'Save friend' }).click();
    await a.waitForSelector('.peer:has-text("Saved as Lee")');
    const key = await a.evaluate(() => JSON.parse(localStorage.getItem('spotify-p2p:preferences:v1')).friends[0].key);
    await a.click('#p2p-host-leave');
    await b.click('#p2p-session-leave');
    for (const page of [a, b]) {
        await page.addScriptTag({ path: 'extension.js' });
        await page.click('#spotify-p2p-topbar-toggle');
        await page.waitForSelector('#p2p-friends');
    }
    assert.equal(await a.textContent('#p2p-display-name'), 'Ada');
    assert.equal(clients.size, 0);
    await b.locator('#p2p-friend-list').getByText('Host', { exact: true }).click();
    await b.waitForSelector('#p2p-countdown:has-text(":")');
    await a.locator('#p2p-friend-list').getByText('Join', { exact: true }).click();
    await b.waitForSelector('.request .verified:has-text("verified")');
    assert.equal(await a.isVisible('#p2p-now-playing'), false);
    await approve(b, a);
    assert.equal(clients.size, 0);
    assert.equal(signaling.join(' ').includes(key), false);
    await a.click('#p2p-session-leave');
    await a.getByRole('button', { name: 'Forget Lee' }).click();
    await a.getByText('Forget', { exact: true }).click();
    assert.equal(await a.isVisible('#p2p-friends'), false);
    assert.equal(await a.evaluate(k => JSON.stringify(localStorage).includes(k), key), false);
});

test('native host changes send in the event turn, and delayed playback catches up without echoes', async t => {
    const { client } = await setup(t);
    const host = await client('Alex', { delay: 65 });
    const guest = await client('Jules', { delay: 65 });
    await invite(host, guest, true);
    await approve(host, guest);
    await guest.waitForSelector('.quality:has-text("round trip")');
    const latency = Number((await guest.textContent('.quality')).split(' ')[0]);
    assert.ok(latency >= 110 && latency < 450, 'round trip ' + latency);
    // Deliberately offset wall clocks. Playback progress still uses monotonic time.
    await guest.evaluate(() => {
        const clock = Date.now;
        Date.now = () => clock() + 700000;
        window.loadDelay = 370;
        calls.length = sent.length = 0;
    });
    assert.deepEqual(await host.evaluate(() => {
        sent.length = 0;
        action('play');
        action('pause');
        action('play');
        return sent.filter(m => m.type === 'sync').map(m => m.state.playing);
    }), [true, false, true]);
    await guest.waitForFunction(() => action('isPlaying'));
    assert.equal(await host.evaluate(() => {
        action('seek', 54000);
        return sent.at(-1).state.pos;
    }) >= 54000, true);
    await guest.waitForFunction(() => action('getProgress') >= 54000);
    const track = uri(20);
    assert.equal(await host.evaluate(async id => {
        await action('playUri', id);
        return sent.at(-1).state.uri;
    }, track), track);
    await guest.waitForSelector('#p2p-now-playing:has-text("Track 20")');
    const loadedSeek = await guest.evaluate(() => calls.filter(c => c[0] === 'seek').at(-1)?.[1]);
    assert.ok(loadedSeek > 350 && loadedSeek < 850, 'load and wire compensation ' + loadedSeek);
    const positions = await Promise.all([host, guest].map(page => page.evaluate(() => action('getProgress'))));
    assert.ok(Math.abs(positions[0] - positions[1]) < 150, 'residual drift ' + positions);
    await host.waitForSelector('.quality:has-text("round trip")');
    assert.deepEqual(await guest.evaluate(() => sent.filter(m => m.type === 'control')), []);
    await host.evaluate(() => action('pause'));
    await guest.waitForFunction(() => !action('isPlaying'));
    await host.evaluate(() => action('seek', 16789));
    await guest.waitForFunction(() => action('getProgress') === 16789);
    await guest.evaluate(() => action('play'));
    await host.waitForFunction(() => action('isPlaying'));
});

test('transient WebRTC interruption restores the session and queue without another signaling socket', async t => {
    const { client, signaling, clients } = await setup(t);
    const host = await client('Alice', { initialQueue: [3] });
    const guest = await client('Bob');
    await invite(host, guest, true);
    await approve(host, guest);
    await host.click('#p2p-close-invites');
    const signals = signaling.length;
    for (const page of [guest, host]) {
        await page.evaluate(() => {
            window.dropPackets = true;
            connections.at(-1).simulate('disconnected');
        });
        await page.waitForSelector('.quality:has-text("Reconnecting")');
    }
    await host.evaluate(async id => {
        await action('playUri', id);
        await Spicetify.Platform.PlayerAPI.addToQueue([{ uri: id }]);
    }, uri(31));
    assert.equal(await guest.isEnabled('#p2p-sync-btn'), false);
    for (const page of [guest, host]) await page.evaluate(() => {
        window.dropPackets = false;
        connections.at(-1).simulate('connected');
    });
    await guest.waitForSelector('#p2p-now-playing:has-text("Track 31")');
    await guest.waitForSelector('#p2p-queue-list li:nth-child(2):has-text("Track 31")');
    assert.equal(signaling.length, signals);
    assert.equal(clients.size, 0);
    await guest.clock.install();
    await guest.evaluate(() => {
        window.dropPackets = true;
        connections.at(-1).simulate('disconnected');
    });
    await guest.clock.fastForward(15010);
    await guest.waitForSelector('#p2p-session-reconnect');
    assert.equal(signaling.length, signals);
    await host.waitForSelector('#p2p-host-reconnect');
});

test('countdown follows the deadline even while closed and a second expired invite leaves the room intact', async t => {
    const { client, clients } = await setup(t);
    const host = await client('Alex');
    const guest = await client('Zoë');
    await invite(host, guest, true);
    await approve(host, guest);
    await host.click('#p2p-close-invites');
    const start = await host.evaluate(() => Date.now());
    await host.clock.setFixedTime(start);
    await host.click('#p2p-host-reconnect');
    await host.waitForSelector('#p2p-copy-pin:enabled');
    assert.equal(await host.textContent('#p2p-countdown'), '5:00');
    await host.click('#p2p-close');
    await host.clock.setFixedTime(start + 120000);
    await host.click('#spotify-p2p-topbar-toggle');
    assert.equal(await host.textContent('#p2p-countdown'), '3:00');
    await host.clock.setFixedTime(start + 300000);
    await host.waitForSelector('#p2p-host-note:has-text("expired")');
    await host.evaluate(() => action('play'));
    await guest.waitForFunction(() => action('isPlaying'));
    assert.equal(clients.size, 0);
});

test('unapproved requests cannot edit the queue, control playback or save a contact', async t => {
    const { client } = await setup(t);
    const host = await client('Host', { initialQueue: [3] });
    const guest = await client('Guest');
    await invite(host, guest, true);
    await guest.evaluate(id => {
        testSend({ type: 'edit', action: 'add', uri: id });
        testSend({ type: 'control', action: 'play' });
        testSend({ type: 'save-request', key: 'a'.repeat(22) });
        testSend({ type: 'request-sync' });
        testSend({ type: 'profile', profile: { name: 'Substituted name' } });
    }, uri(8));
    await guest.waitForTimeout(180);
    assert.equal(await host.textContent('.request-name'), 'Guest 1');
    assert.deepEqual(await host.evaluate(() => [calls, sent]), [[], []]);
    assert.equal(await host.isVisible('#p2p-controls'), false);
    await approve(host, guest);
    assert.equal(await host.getByText('Save friend', { exact: true }).count(), 0);
    await guest.evaluate(() => testSend({ type: 'control', action: 'pause', sessionId: 'x'.repeat(22) }));
    await guest.evaluate(() => testSend({ type: 'control', action: 'volume', level: 1 }));
    await host.waitForTimeout(100);
    assert.deepEqual(await host.evaluate(() => calls), []);
});

test('closely spaced adds serialize and a stale move cannot change the next item', async t => {
    const { client } = await setup(t);
    const host = await client('Host', { initialQueue: [2] });
    const guest = await client('Listener');
    await invite(host, guest, true);
    await approve(host, guest);
    await guest.waitForSelector('#p2p-queue-list li');
    await host.evaluate(() => { window.queueDelay = 130; });
    await guest.evaluate(id => menu.onClick([id]), uri(3));
    await host.evaluate(id => menu.onClick([id]), uri(4));
    await guest.waitForSelector('#p2p-queue-list li:nth-child(3)');
    await guest.evaluate(() => testSend({ type: 'edit', action: 'move', direction: 1, index: 0, revision: 1 }));
    await guest.waitForSelector('#p2p-toast:has-text("queue changed")');
    assert.equal(await host.evaluate(() => calls.some(c => c[0] === 'reorder')), false);
    await host.evaluate(() => {
        for (const track of Spicetify.Platform.PlayerAPI.getQueue().queued) track.uid = '';
        const q = Spicetify.Platform.PlayerAPI.getQueue().queued;
        q.push({ ...q[0] });
        fire('queue_update');
    });
    await guest.waitForSelector('#p2p-queue-list li:nth-child(4)');
    await guest.getByRole('button', { name: 'Move Track 2 down' }).first().click();
    await guest.waitForSelector('#p2p-toast:has-text("duplicates")');
    assert.equal(await host.evaluate(() => calls.some(c => c[0] === 'reorder')), false);
});

test('six concurrent requests reserve six spots, close on approval and allow later replacement', async t => {
    const { client, clients } = await setup(t);
    const host = await client('Morgan');
    const guests = await Promise.all(Array.from({ length: 6 }, (_, i) => client('Friend ' + i)));
    const extra = await client('Extra');
    const code = await groupCode(host, true);
    await Promise.all(guests.map(guest => joinWithCode(guest, code)));
    await host.waitForSelector('.request:nth-child(6)');
    await extra.fill('#p2p-pin', code);
    await extra.click('#p2p-quick-join');
    await extra.waitForSelector('#p2p-connection-label2:has-text("All guest spots are taken")');
    assert.equal(await extra.isVisible('#p2p-controls'), false);
    assert.equal(await host.locator('.request').count(), 6);
    assert.equal(await host.textContent('#p2p-invite'), code);
    for (const guest of guests) await approve(host, guest);
    assert.equal(clients.size, 0);
    assert.equal(await host.isVisible('#p2p-invite-box'), false);
    assert.equal(await host.locator('#p2p-host-guests .peer').count(), 6);
    assert.equal(await host.isVisible('#p2p-host-reconnect'), false);
    await guests[3].evaluate(() => action('play'));
    await Promise.all(guests.map(page => page.waitForFunction(() => action('isPlaying'))));
    await guests[2].click('#p2p-session-leave');
    await host.waitForSelector('#p2p-host-reconnect');
    await invite(host, guests[2]);
    await approve(host, guests[2]);
    await host.evaluate(() => action('pause'));
    await Promise.all(guests.map(page => page.waitForFunction(() => !action('isPlaying'))));
    await host.click('#p2p-host-leave');
    await Promise.all(guests.map(page => page.waitForSelector('#p2p-session-reconnect')));
    assert.equal(clients.size, 0);
});

test('a slow host does not send guests back to the previous song during a requested change', async t => {
    const { client } = await setup(t);
    const host = await client('Host');
    const guest = await client('Guest');
    await invite(host, guest, true);
    await approve(host, guest);
    await host.evaluate(() => { window.loadDelay = 1350; calls.length = sent.length = 0; });
    await guest.evaluate(async id => {
        calls.length = sent.length = 0;
        await action('playUri', id);
    }, uri(9));
    await guest.waitForSelector('#p2p-now-playing:has-text("Track 9")');
    assert.deepEqual(await guest.evaluate(() => calls.filter(c => c[0] === 'play-uri')), [['play-uri', uri(9)]]);
    assert.deepEqual(await host.evaluate(() => calls.filter(c => c[0] === 'play')), []);
    assert.deepEqual(await guest.evaluate(() => sent.filter(m => m.type === 'control').map(m => m.action)), ['play-uri']);
});

test('new invitations can close independently of earlier guests', async t => {
    const { client, clients } = await setup(t);
    const host = await client('Taylor');
    const guest = await client('Ollie');
    const other = await client('Jules');
    await invite(host, guest, true);
    await approve(host, guest);
    await host.click('#p2p-close-invites');
    await invite(host, other);
    await host.click('#p2p-close-invites');
    await approve(host, other);
    await other.evaluate(() => action('play'));
    await guest.waitForFunction(() => action('isPlaying'));
    assert.equal(clients.size, 0);
    await other.click('#p2p-session-leave');
    await host.waitForSelector('#p2p-connection-label:has-text("1 / 6")');
    await host.evaluate(() => action('pause'));
    await guest.waitForFunction(() => !action('isPlaying'));
});

test('manual resync retries a temporarily unavailable guest track and preserves local volume', async t => {
    const { client } = await setup(t);
    const host = await client('Host');
    const guest = await client('Friend', { volume: .13 });
    await invite(host, guest, true);
    await approve(host, guest);
    await guest.evaluate(id => { window.unavailable = id; }, uri(11));
    await host.evaluate(id => action('playUri', id), uri(11));
    await guest.waitForSelector('#p2p-toast:has-text("unavailable")');
    await guest.evaluate(() => { window.unavailable = null; });
    await guest.click('#p2p-sync-btn');
    await guest.waitForSelector('#p2p-now-playing:has-text("Track 11")');
    assert.equal(await guest.evaluate(() => action('getVolume')), .13);
    assert.equal(await guest.evaluate(() => calls.filter(c => c[0] === 'play-uri').length), 2);
});

test('rapid song changes converge on the latest item and a departed guest ignores late async work', async t => {
    const { client } = await setup(t);
    const host = await client('Host');
    const guest = await client('Guest');
    await invite(host, guest, true);
    await approve(host, guest);
    await guest.evaluate(() => { window.loadDelay = 240; calls.length = 0; });
    await host.evaluate(async ids => { for (const id of ids) await action('playUri', id); }, [uri(2), uri(3), uri(4)]);
    await guest.waitForSelector('#p2p-now-playing:has-text("Track 4")');
    assert.equal(await guest.evaluate(() => calls.some(c => c[1]?.endsWith?.('003'))), false);
    await host.evaluate(id => action('playUri', id), uri(5));
    await guest.waitForFunction(id => calls.some(c => c[1] === id), uri(5));
    await guest.click('#p2p-session-leave');
    await guest.evaluate(() => { calls.length = 0; });
    await guest.waitForTimeout(325);
    assert.deepEqual(await guest.evaluate(() => calls), []);
    assert.equal(await guest.isVisible('#p2p-home'), true);
});
