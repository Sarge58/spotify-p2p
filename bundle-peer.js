// Build the single installable file. All source sections share one private IIFE.
// PeerJS stays dormant until quick pairing and never replaces a Spotify global.
const fs = require('node:fs');
const read = path => fs.readFileSync(path, 'utf8').replace(/\r\n/g, '\n').trimEnd();
const version = JSON.parse(read('node_modules/peerjs/package.json')).version;
const licenses = ['peerjs/LICENSE', 'peerjs-js-binarypack/LICENSE', 'eventemitter3/LICENSE',
    'webrtc-adapter/LICENSE.md', 'sdp/LICENSE', '@msgpack/msgpack/LICENSE']
    .map(path => path + '\n' + read('node_modules/' + path).trim()).join('\n\n');
const src = read('node_modules/peerjs/dist/peerjs.min.js').split('//# sourceMappingURL')[0].trim();
const code = src.replace(/window\.peerjs=\{Peer:(\w+),util:\w+\},window\.Peer=\1\}\)\(\);$/, 'PeerClass=$1})();');
if (src === code) throw Error('Unexpected PeerJS build. Check its exports.');
const parts = ['protocol', 'friends', 'queue', 'playback', 'room', 'transport', 'panel', 'main'];
const sections = parts.map(name => {
    const body = read('src/' + name + '.js');
    return '    // src/' + name + '.js\n' + body.split('\n').map(line => line ? '    ' + line : '').join('\n');
});
function template(path) {
    const value = read(path);
    if (value.includes('`') || value.includes('${')) throw Error('Expected static HTML or CSS');
    return '`' + value + '`';
}
const output = `// SpotifyP2P - Listen Together Extension
// Generated from src/ by npm run bundle. Install this file alone.
(function(root) {
    'use strict';
    const isCommonJS = typeof document === 'undefined' && typeof module !== 'undefined' && module.exports;
    const EXTENSION_KEY = '__spotifyP2P';
    if (!isCommonJS) root[EXTENSION_KEY]?.dispose?.();

    const PANEL_HTML = ${template('src/panel.html')};
    const PANEL_CSS = ${template('src/panel.css')};

${sections.join('\n\n')}

    // Bundled PeerJS ${version}
    /* ${licenses.replaceAll('*/', '* /')} */
    function loadPeerJS() {
        if (!PeerClass) ${code}
        return PeerClass;
    }
})(typeof window !== 'undefined' ? window : globalThis);
`;
if (process.argv.includes('--check')) {
    if (read('extension.js') !== output.trimEnd()) throw Error('Run npm run bundle to update extension.js');
} else {
    fs.writeFileSync('extension.js', output);
}
