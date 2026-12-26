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
