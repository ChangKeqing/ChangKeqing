// The film's score: a felt piano at 120 bpm, one 2 s bar per shot (cuts fall on the downbeats), C major pentatonic
// with a Chinese folk lilt. 2 bars of hook, 24 bars for the terms (spring, summer, autumn, winter: the melody climbs a
// little each season), 2 bars of ending that resolve on a bell. Built on the kit's renderScoreOffline.
const CH = {   // [root, fifth, third/octave, top] per chord, broken across the bar for drive
  C: [36, 43, 48, 52], G: [31, 38, 47, 50], Am: [33, 40, 45, 48], Em: [28, 35, 43, 47], F: [29, 36, 45, 48], Dm: [26, 33, 45, 50], Gsus: [31, 38, 48, 50],
};
const PROG = ['C', 'G', 'Am', 'Em', 'F', 'C', 'Dm', 'G'];
const MOTIFS = [   // [beat, midi] in C pentatonic (C D E G A)
  [[0, 76], [0.5, 74], [1, 72], [2, 69], [2.5, 72], [3, 74]],
  [[0, 74], [1, 71], [1.5, 74], [2, 79], [3, 76]],
  [[0, 72], [0.5, 74], [1, 76], [2, 72], [3, 69]],
  [[0, 71], [1, 67], [2, 69], [2.5, 71], [3, 74]],
  [[0, 72], [1, 69], [1.5, 72], [2, 77], [3, 76]],
  [[0, 76], [0.5, 79], [1, 76], [2, 74], [3, 72]],
  [[0, 74], [1, 72], [1.5, 69], [2, 74], [3, 77]],
  [[0, 79], [1, 74], [2, 71], [3, 74]],
];
const bar = (chord, i, { lift = 0, vel = 0.26, sparse = false } = {}) => {
  const [r, f, t, top] = CH[chord];
  return {
    beats: 4, chord: [t + 12, top + 12, top + 19].slice(0, sparse ? 2 : 3), chordVel: 0.1,
    bass: [[0, r, 0.32], [0.5, f, 0.15], [1, t, 0.16], [1.5, f, 0.14], [2, r + 12, 0.2], [2.5, f, 0.14], [3, t, 0.16], [3.5, f, 0.13]].filter((_, k) => !sparse || k % 2 === 0),
    melody: sparse ? [] : MOTIFS[i % 8].map(([b, m]) => [b, m + lift, vel]),
  };
};
const bars = [
  bar('C', 0, { sparse: true }), bar('Gsus', 1, { sparse: true }),                         // the hook: sparse
  ...Array.from({ length: 24 }, (_, i) => bar(PROG[i % 8], i, { vel: 0.24 + Math.floor(i / 6) * 0.015 })),
  bar('F', 2, { vel: 0.22 }), bar('C', 7, { sparse: true }),                                // the ending
];
export const SCORE = {
  bpm: 120, bars, startOffset: 0, fadeIn: 0.05, fadeOut: 1.6, gain: 0.62, wet: 0.28, reverbDuration: 2.2, seed: 2026,
  flourishes: [{ t: 0.05, notes: [60, 62, 64, 67, 69, 72, 74, 76], step: 0.06, vel: 0.13 }, ...[16, 28, 40].map((t) => ({ t: t - 0.42, notes: [67, 69, 72, 74, 76, 79], step: 0.06, vel: 0.1 }))],
  bells: [{ t: 52.0, midi: 84, vel: 0.1 }, { t: 54.0, midi: 79, vel: 0.12, dur: 3 }],
};
