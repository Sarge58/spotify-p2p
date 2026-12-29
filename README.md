# SpotifyP2P

[![Tests](https://github.com/Sarge58/spotify-p2p/actions/workflows/test.yml/badge.svg)](https://github.com/Sarge58/spotify-p2p/actions/workflows/test.yml)

Listen together on Spotify desktop with up to six friends. SpotifyP2P is a [Spicetify](https://spicetify.app/) extension. Each person plays music from their own account. The host connects directly to each guest over WebRTC.

![SpotifyP2P host and guest connected through direct WebRTC](assets/preview.png)

## What it does

- Share one six-digit code with up to six friends at once, or invite a saved friend directly.
- Approve and remove guests individually. Existing listeners stay connected when another person joins or leaves.
- Share play, pause, track changes and seeks from Spotify’s player. Everyone keeps their own volume.
- Add and rearrange songs in the host’s Spotify queue. Playlist recommendations and local files stay private.
- Check the round-trip time and estimated playback offset for each connection. Short interruptions get a chance to recover automatically.

## Install

### Spicetify Marketplace

Once Marketplace has indexed this repository, search for **SpotifyP2P** and install it from the Extensions tab.

### Manual install or update

The commands below download the newest `extension.js` from this repository, install it as `spotify-p2p.js`, enable it in Spicetify, and reapply Spicetify. They work for both a first installation and later updates.

Use the copy button in the upper-right corner of the code block for your operating system, paste the command into the named terminal, and press Enter.

#### Linux

Open a terminal and run:

```bash
config_dir="$(dirname "$(spicetify -c)")" && \
temp_file="$(mktemp)" && \
mkdir -p "$config_dir/Extensions" && \
curl -fL --retry 3 "https://raw.githubusercontent.com/Sarge58/spotify-p2p/main/extension.js" -o "$temp_file" && \
install -m 644 "$temp_file" "$config_dir/Extensions/spotify-p2p.js" && \
rm -f "$temp_file" && \
spicetify config extensions spotify-p2p.js && \
spicetify apply
```

#### Windows

Open **PowerShell** and run:

```powershell
$ErrorActionPreference = "Stop"
$configDir = Split-Path -Parent (spicetify -c)
$extensionsDir = Join-Path $configDir "Extensions"
$destination = Join-Path $extensionsDir "spotify-p2p.js"
$tempFile = New-TemporaryFile
New-Item -ItemType Directory -Force -Path $extensionsDir | Out-Null
try {
    Invoke-WebRequest "https://raw.githubusercontent.com/Sarge58/spotify-p2p/main/extension.js" -OutFile $tempFile.FullName
    Move-Item -Force $tempFile.FullName $destination
    spicetify config extensions spotify-p2p.js
    spicetify apply
} finally {
    Remove-Item $tempFile.FullName -Force -ErrorAction SilentlyContinue
}
```

The download comes from the `main` branch, so it installs the latest version published there rather than unpublished local changes.

## Start a session

Friends on earlier Protocol 3 releases can still join. Each person needs this update to use their Spotify display name automatically.

1. Open **SpotifyP2P** in the top bar. Check the Spotify display name shown before you host or join. If Spotify cannot provide a display name, you appear as **Host** or a numbered **Guest**.
2. Select **Host Session** and **Copy Code**. Paste the six digits once in your private Discord channel or group chat.
3. Each friend enters the same code and selects **Join Session**. They can all request to join at the same time.
4. Under **Join requests**, choose **Approve** or **Reject** for each person. Anyone with the code can request access. A display name alone cannot verify identity. If two names match or you are unsure who joined, ask your friend to read you the request ID shown on their waiting screen.

The code stays open for five minutes or until you approve six guests. Select **Close invitations** to stop new requests early. Guests already listening stay connected, and you can still decide any requests already on screen. Closing the panel only hides it.

Use **New group code** to invite latecomers after a code closes, provided there is space. **Remove** disconnects one guest. **End Session** disconnects everyone and closes invitations.

### Queue and playback

Approved guests can change the host’s playback and edit the host’s manually queued tracks. To add one song or episode, right-click it in Spotify and choose **Add to shared queue**, or paste its Spotify link or URI into the panel. Use the arrows to move a track. **Skip to next** advances the host’s native queue for the whole group.

The panel shows up to 40 supported items from the host’s priority queue. It excludes local files and the rest of the host’s playlist, history and autoplay suggestions. The host can also use Spotify’s native queue. These are real queue changes and remain on the host after the session ends. Guests’ personal queues are never used as the group queue.

Use Spotify’s own volume control. Each listener’s volume stays independent.

If two people reorder at once, a move based on the old order is rejected. Retry it against the updated list. Reordering needs Spotify’s queue API and may be unavailable on some client versions.

### Remember a friend

During an approved session, select **Remember**. The other person selects **Save friend** to accept, or **Decline**. Next time, one of you selects **Host** beside the saved name and the other selects **Join**. To invite a saved friend during a session, close the group code first and select **Invite a saved friend**. This invitation is for one person and still requires host approval.

Saved pairings are local to the Spotify desktop installation. Rename or forget them on the home screen. Forgetting removes the pairing from this device. Your friend can delete their copy separately. Pair again with a fresh code if either side loses its pairing. A saved entry is not an online status indicator. Neither client contacts PeerJS in the background to look for friends.

### Connection quality and recovery

- Play, pause and track events send state immediately. Progress changes detect seeks, including while paused. A one-second heartbeat keeps guests aligned.
- The indicator shows a rolling round-trip estimate and the guest’s estimated position relative to the host before correction. These are player positions, not measured speaker latency.
- Guests account for half the measured round-trip time and elapsed track-loading time while playing. Drift above 150 ms in the same direction on two successive samples triggers a seek. Larger jumps of at least 500 ms, intentional changes and paused playback can correct on the first sample.
- A temporary interruption gets 15 seconds to recover on the existing channel. On recovery the host resends playback and queue state. If the channel closes, rejoin with the current code while it is open, a new code or a saved invitation. Other guests can keep listening.
- Use **Sync Now** to request fresh state or retry a track after a playback error. Different account permissions, unavailable tracks and device buffering can prevent exact synchronization.

### Privacy

Invitations use [PeerJS Cloud](https://peerjs.com/server/cloud) for connection setup. It can observe IP addresses, peer IDs and WebRTC signaling metadata. The code is part of a temporary peer ID. Saved pairings use a stable opaque ID that can link repeated connection attempts. Disconnecting does not guarantee deletion of service logs.

Each guest disconnects from PeerJS Cloud as soon as their direct channel opens, before approval. The host keeps one signaling connection while the group code is open. It closes on expiry, when the host closes invitations or ends the session, or when six guests are approved. With a saved invitation, the host also disconnects as soon as the direct channel opens.

SpotifyP2P reads your display name through Spicetify when you open the starting panel. That name stays fixed for the session. The host sees a guest’s name when the guest requests to join. After approval, the guest receives the host’s name and the group sees the guest’s name. Your own display name stays out of the extension’s saved preferences. A friend who saves your pairing can keep a local label based on your name.

Names, queue edits, playback commands, quality reports and new pairing keys travel over direct data channels. The extension does not send Spotify credentials or audio to PeerJS. Approved participants receive the host’s currently playing item and the shared queue.

Saved friends use a random pairing key and Web Crypto challenge responses on repeat joins. A successful check establishes possession of the saved key. Keep your device trusted. Names and pairing keys are in local storage, accessible to other code with access to that Spotify profile. Saving requires Web Crypto and writable local storage.

The extension uses Google STUN for network discovery. Direct WebRTC connections can reveal network addresses to the peer before approval. There is no TURN relay. Some networks may block connections. Everyone needs access to the same Spotify content.

## Development

The installable `extension.js` is generated from the files in `src/`. Edit those files and rebuild the bundle. The PeerJS library and license notices are included in the download. The library initializes on demand.

```bash
npm ci
npm run bundle
npm run check:bundle
npm test
npx playwright install chromium
npm run test:browser
```

Use Node.js 20 or newer for development. GitHub Actions runs `npm test`. Browser tests use real WebRTC between Chromium clients, simulated Spicetify players and local signaling. To use an existing Chromium executable, set `CHROMIUM_PATH`. Run `node test/sync-study.js` for a reproducible simulation comparing correction thresholds. The simulation is synthetic and the browser tests do not replace listening on separate Spotify desktop clients.

## Troubleshooting

If the button is missing, run `spicetify apply` and restart Spotify. If a code fails, check the countdown, verify both versions and generate a new code. Start a track on the host if the queue is unavailable.

## License

[MIT](LICENSE)
