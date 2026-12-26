'use strict';
// Deterministic sensitivity study, not measured Spotify or network data.
// One update per second for 20 minutes. Playheads run normally between updates.
// Both inputs and expected positions use milliseconds.
const { targetPosition, median, shouldCorrect } = require('../extension.js');
const profiles = [
    { label: 'steady', delay: 25, jitter: 5, spike: 0 },
    { label: 'variable', delay: 75, jitter: 45, spike: 180 },
    { label: 'long path', delay: 170, jitter: 80, spike: 320 }
];
function run(profile, threshold, compensate, filter = false) {
    let seed = 258;
    const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32;
    const wire = () => profile.delay + (random() * 2 - 1) * profile.jitter + (random() < .035 ? profile.spike : 0);
    let lastDelta = null;
    let offset = 0;
    let seeks = 0;
    const error = [];
    const probes = [];
    for (let tick = 0; tick < 1200; tick++) {
        const delay = wire();
        if (tick % 2 === 0) {
            probes.push(wire() + wire());
            if (probes.length > 5) probes.shift();
        }
        // Periodic track load and an occasional guest playback stall.
        const loading = tick % 180 === 0 ? 300 : 0;
        if (loading) offset = -loading - delay;
        if (tick % 47 === 15) offset -= 100 + random() * 200;
        offset -= .1;
        const host = { pos: tick * 1000, playing: true };
        const guest = host.pos + delay + loading + offset;
        const target = compensate ? targetPosition(host, median(probes), loading) : host.pos;
        const delta = guest - target;
        const correct = shouldCorrect(delta, lastDelta, !filter || loading > 0, threshold);
        lastDelta = correct ? null : delta;
        if (correct) {
            offset += target - guest;
            seeks++;
        }
        error.push(Math.abs(offset));
    }
    error.sort((a, b) => a - b);
    return { network: profile.label, threshold, compensate, filter, seeks,
        median: Math.round(median(error)), p95: Math.round(error[Math.floor(error.length * .95)]) };
}
console.table(profiles.flatMap(profile =>
    [run(profile, 500, false), ...[150, 200, 250].flatMap(limit => [run(profile, limit, true), run(profile, limit, true, true)])]));
