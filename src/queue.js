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
