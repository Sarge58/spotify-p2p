# SpotifyP2P

[![Tests](https://github.com/Sarge58/spotify-p2p/actions/workflows/test.yml/badge.svg)](https://github.com/Sarge58/spotify-p2p/actions/workflows/test.yml)

Listen to Spotify with a friend in sync, directly from the Spotify desktop app.

SpotifyP2P is a [Spicetify](https://spicetify.app/) extension that uses WebRTC to create a direct peer-to-peer connection. The host controls playback and broadcasts playback state so guests stay aligned.

![SpotifyP2P host and guest connected through direct WebRTC](assets/preview.png)

## What it does

- Adds a native SpotifyP2P button to Spotify's top bar.
- Connects two Spotify desktop clients with WebRTC and public STUN servers.
- Synchronizes play, pause, track changes, seek position, and periodic host-state heartbeats.
- Lets an approved guest control the host through Spotify's native track, play/pause, and seek controls.
- Provides manual re-sync and automatic correction when playback drifts.
- Connects friends with a six-digit invite through PeerJS Cloud. Manual offer and answer codes remain available under **Advanced options**.
- Binds signaling and data messages to a random session identifier and protocol version.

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

1. Open SpotifyP2P in the Spotify top bar and click **Host Session**.
2. Share the six digits privately. The code expires after five minutes if nobody joins.
3. Your friend enters the digits and clicks **Join Session**. No response code is needed.
4. Confirm your friend just connected, then click **Approve Guest** to share playback state and controls. Reject unexpected requests.

Both clients need an updated extension. To reconnect, generate a fresh code. Leaving a pending session cancels the invite. Closing the side panel only hides it.

### Connection privacy

Hosting or submitting a code connects to [PeerJS Cloud](https://peerjs.com/server/cloud). The service can see connection metadata including IP addresses, peer IDs (including the code) and WebRTC setup details. Each client calls [peer.disconnect()](https://peerjs.com/client/api/peer) as soon as its direct data channel opens, before approval. Playback commands and track information travel over that channel. The extension sends no Spotify credentials to PeerJS. Disconnecting does not guarantee deletion of server logs.

Six digits can be guessed. The first compatible connection takes the slot and can see network information before approval. The host can reject it and start again. Codes can be reused by other hosts after release.

### Manual pairing

To avoid PeerJS Cloud or work around an outage, both people open **Advanced options**. The host selects **Host Manually** and sends the long code. The guest selects **Join Manually**, pastes the offer and sends the generated response back. The host clicks **Accept Answer** and approves the guest after connecting. Both modes use Google STUN for network discovery.

## Notes and limitations

- Each person needs Spotify desktop with Spicetify and access to the same music in their own Spotify account.
- Spotify local files are intentionally not synchronized because the other peer cannot be assumed to have the same file.
- SpotifyP2P uses direct WebRTC data channels. It has no relay server, so restrictive firewalls or symmetric NATs can prevent a connection.
- Sessions currently support one host and one guest. Adding more guests requires a separate peer connection per guest or a relay architecture.
- Google public STUN servers help peers find each other. The extension does not host or proxy your Spotify credentials or audio.
- Direct WebRTC connections reveal connection metadata, which can include network IP addresses, to the invited peer. Only exchange codes with someone you trust.
- Peer labels are generic and are not proof of identity. Only approve the person with whom you exchanged the current session code.
- This is playback synchronization, not shared audio streaming.
- Treat an offer/answer code as a one-time invite. The host must explicitly approve each connected guest before sharing playback state.
- Connection codes are version-specific. Clients running incompatible SpotifyP2P protocol versions will need to update before connecting.

## Development

Run the protocol regression tests with Node.js 18 or newer:

```bash
npm test
```

The test suite includes protocol unit tests and an in-memory two-peer integration flow covering signaling, approval, synchronization, controls, stale sessions, and incompatible versions. It does not replace testing against two current Spotify desktop clients with Spicetify installed.

The installable `extension.js` includes PeerJS and its license notices. Run `npm ci` and `npm run bundle` after updating the pinned library. The bundle loads only on quick pairing.

For the two-client browser test, run `npm ci`, `npx playwright install chromium` and `npm run test:browser`. It uses real WebRTC in Chromium, a local signaling fixture and simulated Spotify players. GitHub Actions runs `npm test` on pushes to `main` and pull requests. Run the browser test locally.

## Troubleshooting

If the button is missing, run `spicetify apply` and restart Spotify. If a peer connection fails, try a different network or check that the firewall permits WebRTC/UDP traffic.

## License

[MIT](LICENSE)
