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
