/* Übungstracks: alles wird im Browser synthetisiert, es gibt keine fremde Musik.
   Aufbau immer in 8-Takt-Phrasen, damit man Phrasen wirklich lernen kann. */
import { abschnitte, profil, raster, findeDrops, vonDropZuDrop } from './raster';
import { tempo } from './tempo';
import { mitTon } from './tonart';
import { genre } from './genres';
import { beatbild, erkenne } from './erkennen';
const SR = 44100;
const BIN = 294; // Samples pro Wellenform-Punkt (ca. 150 pro Sekunde)

export const TRACKS = [
  { id: 'tunnel', name: 'Tunnelblick', genre: 'Dub Techno', bpm: 130, key: 'Am', cam: '8A', style: 'dub', prog: [[57, 60, 64, 67], [57, 60, 64, 67], [55, 60, 64, 67], [57, 60, 64, 69]], energy: 4, lvl: 1, seed: 103 },
  { id: 'endlos', name: 'Endlosschleife', genre: 'Hypnotic Techno', bpm: 134, key: 'Em', cam: '9A', style: 'hypno', prog: [[52, 59, 64, 67], [52, 59, 64, 67], [52, 59, 62, 67], [52, 59, 64, 71]], energy: 5, lvl: 1, seed: 117 },
  { id: 'stahlwerk', name: 'Stahlwerk Ost', genre: 'Techno', bpm: 130, key: 'Dm', cam: '7A', style: 'techno', prog: [[50, 57, 62, 65], [50, 57, 62, 65], [50, 58, 62, 65], [48, 55, 60, 64]], energy: 8, lvl: 1, seed: 45 },
  { id: 'nachtbus', name: 'Nachtbus N7', genre: 'Techno', bpm: 132, key: 'Am', cam: '8A', style: 'techno', prog: [[57, 60, 64, 69], [57, 60, 64, 69], [53, 57, 60, 65], [55, 59, 62, 67]], energy: 9, lvl: .5, seed: 58 },
  { id: 'druckluft', name: 'Druckluft', genre: 'Peak Time Techno', bpm: 138, key: 'Em', cam: '9A', style: 'peak', prog: [[52, 59, 64, 67], [52, 59, 64, 67], [48, 55, 60, 64], [50, 57, 62, 66]], energy: 8, lvl: 1, seed: 129 },
  { id: 'saeurebad', name: 'Säurebad', genre: 'Acid Techno', bpm: 145, key: 'Am', cam: '8A', style: 'acid', prog: [[45, 57, 60, 64], [45, 57, 60, 64], [45, 57, 60, 67], [45, 57, 62, 64]], energy: 8, lvl: 1, seed: 131 },
  { id: 'presswerk', name: 'Presswerk', genre: 'Hard Techno', bpm: 150, key: 'Dm', cam: '7A', style: 'hard', prog: [[50, 57, 62, 65], [50, 57, 62, 65], [50, 58, 62, 65], [50, 56, 62, 65]], energy: 9, lvl: 1, seed: 149 },
  { id: 'sperrstunde', name: 'Sperrstunde', genre: 'Hard Techno', bpm: 155, key: 'Am', cam: '8A', style: 'hard', prog: [[57, 60, 64, 69], [57, 60, 64, 69], [56, 60, 64, 69], [57, 60, 63, 69]], energy: 9, lvl: 1, seed: 157 },
  { id: 'abriss', name: 'Abrissparty', genre: 'Hard Techno', bpm: 160, key: 'Em', cam: '9A', style: 'rave', prog: [[52, 59, 64, 67], [52, 59, 64, 67], [48, 55, 60, 67], [50, 57, 62, 66]], energy: 10, lvl: 1, seed: 163 },
  { id: 'kellerlicht', name: 'Kellerlicht', genre: 'House', bpm: 122, key: 'Am', cam: '8A', style: 'house', prog: [[57, 60, 64, 67], [53, 57, 60, 64], [50, 57, 60, 65], [52, 55, 59, 62]], energy: 5, lvl: 1, seed: 3 },
  { id: 'morgenlinie', name: 'Morgenlinie', genre: 'House', bpm: 124, key: 'Em', cam: '9A', style: 'house', prog: [[52, 55, 59, 62], [48, 55, 59, 64], [57, 60, 64, 67], [47, 54, 59, 62]], energy: 6, lvl: 1, seed: 11 },
  { id: 'sonnendeck', name: 'Sonnendeck', genre: 'Disco House', bpm: 120, key: 'C', cam: '8B', style: 'disco', prog: [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 65]], energy: 6, lvl: 1, seed: 21 },
  { id: 'glasdach', name: 'Glasdach', genre: 'Melodic', bpm: 123, key: 'Cm', cam: '5A', style: 'melodic', prog: [[48, 55, 60, 63], [56, 60, 63, 67], [51, 58, 63, 67], [58, 62, 65, 70]], energy: 7, lvl: 1, seed: 33 },
  { id: 'halbmond', name: 'Halbmond', genre: 'Hip-Hop', bpm: 92, key: 'Dm', cam: '7A', style: 'hiphop', prog: [[50, 57, 60, 65], [55, 58, 62, 65], [58, 62, 65, 69], [57, 61, 64, 67]], energy: 4, lvl: 1, seed: 61 },
  { id: 'bordstein', name: 'Bordstein', genre: 'Hip-Hop', bpm: 90, key: 'Gm', cam: '6A', style: 'hiphop', prog: [[55, 58, 62, 65], [51, 58, 62, 67], [48, 55, 60, 63], [50, 57, 60, 66]], energy: 4, lvl: 1, seed: 77 },
  { id: 'unterfuehrung', name: 'Unterführung', genre: 'Drum & Bass', bpm: 174, key: 'Am', cam: '8A', style: 'dnb', prog: [[57, 60, 64, 71], [53, 57, 60, 67], [48, 55, 60, 64], [55, 59, 62, 69]], energy: 9, lvl: 1, seed: 82 },
  { id: 'fernlicht', name: 'Fernlicht', genre: 'Drum & Bass', bpm: 172, key: 'Dm', cam: '7A', style: 'dnb', prog: [[50, 57, 62, 65], [58, 62, 65, 69], [53, 57, 60, 65], [48, 55, 60, 64]], energy: 8, lvl: 1, seed: 95 }
];

const TEK = ['techno', 'dub', 'hypno', 'peak', 'acid', 'hard', 'rave'];
export const isTechno = t => !!t?.own || /Techno/.test(t?.genre || ''); // eigene Musik zählt mit

// [Name, Takte, aktive Spuren]
const ARR = {
  four: [
    ['Intro', 8, 'kick hat'], ['Intro', 8, 'kick hat clap perc'],
    ['Groove', 8, 'kick hat clap perc bass'], ['Groove', 8, 'kick hat clap perc bass chord'],
    ['Break', 8, 'pad chord lead'],
    ['Drop', 16, 'kick hat clap perc bass chord lead'],
    ['Outro', 8, 'kick hat clap perc bass'], ['Outro', 8, 'kick hat']
  ],
  tek: [ // länger gebaut: viel Groove, kurzer Break, 16 Takte Intro und Outro zum Mixen
    ['Intro', 8, 'kick hat'], ['Intro', 8, 'kick hat perc'],
    ['Groove', 8, 'kick hat clap perc bass'], ['Groove', 16, 'kick hat clap perc bass lead'],
    ['Break', 8, 'pad chord lead'],
    ['Drop', 16, 'kick hat clap perc bass chord lead'], ['Groove', 8, 'kick hat clap perc bass chord'],
    ['Outro', 8, 'kick hat clap perc bass'], ['Outro', 8, 'kick hat']
  ],
  hiphop: [
    ['Intro', 8, 'kick hat clap'], ['Strophe', 16, 'kick hat clap bass chord'],
    ['Break', 8, 'pad chord'], ['Hook', 16, 'kick hat clap perc bass chord lead'], ['Outro', 8, 'kick hat clap']
  ],
  dnb: [
    ['Intro', 8, 'kick hat'], ['Intro', 8, 'kick hat clap perc'], ['Groove', 16, 'kick hat clap perc bass'],
    ['Break', 16, 'pad chord lead'], ['Drop', 32, 'kick hat clap perc bass chord lead'],
    ['Outro', 8, 'kick hat clap bass'], ['Outro', 8, 'kick hat clap']
  ]
};

function rng(a) {
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const hz = m => 440 * 2 ** ((m - 69) / 12);

function sampleKick(style) {
  const tek = TEK.includes(style), drive = { hard: 6, rave: 5, peak: 2.6, acid: 2.4 }[style] || 1.9, hart = style === 'hard' || style === 'rave';
  const n = SR * (hart ? .36 : tek ? .34 : style === 'hiphop' ? .4 : .28) | 0, o = new Float32Array(n);
  let ph = 0; const lo = tek ? 46 : 50, k = style === 'dnb' ? 38 : 28;
  for (let i = 0; i < n; i++) {
    const t = i / SR; ph += (lo + 170 * Math.exp(-t * k)) / SR;
    const e = Math.min(1, i / 40) * Math.exp(-t * (hart ? 5.5 : style === 'hiphop' ? 8 : 10)) * Math.min(1, (n - i) / 800);
    o[i] = Math.tanh(Math.sin(ph * 2 * Math.PI) * drive) * e + (t < .004 ? (1 - t / .004) * .35 : 0);
  }
  return o;
}
function sampleNoise(r, dur, decay, hp, lp, bursts) {
  const n = SR * dur | 0, o = new Float32Array(n); let a = 0, b = 0;
  const ka = 1 - Math.exp(-2 * Math.PI * hp / SR), kb = 1 - Math.exp(-2 * Math.PI * lp / SR);
  for (let i = 0; i < n; i++) {
    const t = i / SR, x = r() * 2 - 1; a += ka * (x - a); b += kb * (x - a - b);
    let e = Math.exp(-t * decay);
    if (bursts && t < .03) e = 1 - (t % .01) / .014;
    o[i] = b * e * Math.min(1, (n - i) / 200);
  }
  return o;
}
function snare(r) {
  const s = sampleNoise(r, .24, 17, 900, 9000);
  for (let i = 0; i < s.length; i++) { const t = i / SR; s[i] = s[i] * .9 + Math.sin(2 * Math.PI * (185 + 60 * Math.exp(-t * 40)) * t) * Math.exp(-t * 22) * .7; }
  return s;
}

export function renderTrack(T) {
  const r = rng(T.seed), spb = SR * 60 / T.bpm, L = Math.round(spb * 16), st = spb / 4, style = T.style;
  const swing = style === 'hiphop' ? .22 : style === 'house' || style === 'disco' ? .08 : 0;
  const at = s => Math.round((s + (s % 2 === 1 ? swing : 0)) * st);
  const layer = () => ({ l: new Float32Array(L), r: new Float32Array(L) });
  const Y = { kick: layer(), hat: layer(), clap: layer(), perc: layer(), bass: layer(), chord: layer(), lead: layer(), pad: layer() };
  const put = (y, s, g, pan, pos) => {
    const gl = g * Math.min(1, 1 - pan), gr = g * Math.min(1, 1 + pan);
    for (let i = 0; i < s.length; i++) { const j = (pos + i) % L; y.l[j] += s[i] * gl; y.r[j] += s[i] * gr; }
  };
  // subtraktiver Synth mit einfachem Zustandsfilter
  const note = (y, step, midi, len, o) => {
    const dur = len * st / SR, rel = o.rel || .06, n = (dur + rel) * SR | 0, out = new Float32Array(n), f = hz(midi) / SR, d = o.det || 0;
    let p1 = r(), p2 = r(), lo = 0, bp = 0; const atk = o.atk || .004, q = o.q || .9;
    for (let i = 0; i < n; i++) {
      const t = i / SR; p1 += f * (1 + d); p2 += f * (1 - d); if (p1 > 1) p1 -= 1; if (p2 > 1) p2 -= 1;
      const x = o.w === 'sin' ? Math.sin(6.28318 * p1) + .25 * Math.sin(12.56636 * p1) : o.w === 'sq' ? (p1 < .5 ? .7 : -.7) + (p2 < .5 ? .3 : -.3) : p1 + p2 - 1;
      const g = 2 * Math.sin(Math.PI * Math.min(9000, o.cut * (1 + (o.env || 0) * Math.exp(-t * (o.ek || 12)))) / SR);
      lo += g * bp; const h = x - lo - q * bp; bp += g * h;
      const e = Math.min(1, t / atk) * (o.dk ? Math.exp(-t * o.dk) : 1) * (t > dur ? Math.max(0, 1 - (t - dur) / rel) : 1);
      out[i] = lo * e;
    }
    put(y, out, o.g, o.pan || 0, at(step));
  };

  const K = sampleKick(style), H = sampleNoise(r, .05, 75, 7000, 16000), O = sampleNoise(r, .22, 17, 6500, 15000);
  const C = style === 'hiphop' || style === 'dnb' ? snare(r) : sampleNoise(r, .2, 22, 900, 6500, true), P = sampleNoise(r, .04, 90, 1800, 5200);
  const bars = [0, 1, 2, 3], each = (list, fn) => bars.forEach(b => list.forEach(s => fn(b * 16 + s, s, b)));
  const ch = b => T.prog[b], root = b => { let m = T.prog[b][0]; while (m > 43) m -= 12; while (m < 31) m += 12; return m; };

  if (style === 'hiphop') {
    bars.forEach(b => (b % 2 ? [0, 7, 10] : [0, 6, 10]).forEach(s => put(Y.kick, K, .95, 0, at(b * 16 + s))));
    each([4, 12], s => put(Y.clap, C, .8, 0, at(s)));
    each([0, 2, 4, 6, 8, 10, 12, 14], (s, i) => put(Y.hat, H, i % 4 ? .5 : .75, .15, at(s))); each([11], s => put(Y.hat, H, .4, .15, at(s)));
    each([3, 9, 15], s => put(Y.perc, P, .35, -.4, at(s)));
    each([0, 6, 10], (s, i, b) => note(Y.bass, s, root(b) + (i === 10 ? 7 : 0), i ? 3 : 5, { w: 'sin', cut: 900, g: .55, rel: .08 }));
    each([0, 8], (s, i, b) => ch(b).forEach((m, k) => note(Y.chord, s, m, 7, { w: 'sin', cut: 1800, dk: 2.2, g: .13, pan: k * .2 - .3, rel: .2 })));
    each([2, 5, 10, 13], (s, i, b) => note(Y.lead, s, ch(b)[(i + b) % 4] + 12, 2, { w: 'sq', cut: 1500, env: 1, dk: 6, g: .13, pan: .3 }));
  } else if (style === 'dnb') {
    each([0, 10], s => put(Y.kick, K, .95, 0, at(s))); each([4, 12], s => put(Y.clap, C, .85, 0, at(s)));
    each([0, 2, 4, 6, 8, 10, 12, 14], (s, i) => put(Y.hat, H, i % 4 ? .75 : .45, .2, at(s)));
    each([7, 9, 15], s => put(Y.perc, C, .2, -.2, at(s))); each([3, 11], s => put(Y.perc, P, .4, .5, at(s)));
    each([0, 6, 11], (s, i, b) => note(Y.bass, s, root(b) + (i === 11 ? 3 : 0), i ? 4 : 6, { cut: 380, env: 1.4, ek: 5, det: .008, g: .42, q: .7 }));
    each([0], (s, i, b) => ch(b).forEach((m, k) => note(Y.chord, s, m, 12, { cut: 1300, det: .004, dk: 2, g: .09, pan: k * .3 - .45, rel: .3 })));
    each([0, 3, 6, 8, 11, 14], (s, i, b) => note(Y.lead, s, ch(b)[(i * 3 + b) % 4] + 12, 2, { w: 'sq', cut: 2200, env: 1, dk: 7, g: .1, pan: -.25 }));
  } else {
    each([0, 4, 8, 12], s => put(Y.kick, K, 1, 0, at(s)));
    each([2, 6, 10, 14], s => put(Y.hat, O, .5, .1, at(s))); each([0, 1, 3, 4, 5, 7, 8, 9, 11, 12, 13, 15], s => put(Y.hat, H, .22 + .14 * r(), -.2, at(s)));
    if (!TEK.includes(style)) each([4, 12], s => put(Y.clap, C, .75, 0, at(s))); else each([4, 12], s => put(Y.clap, C, .4, 0, at(s)));
    each(TEK.includes(style) ? [3, 6, 11, 14] : [3, 7, 10, 15], s => put(Y.perc, P, .45, .45, at(s)));
    if (style === 'house') {
      each([2, 5, 10, 14], (s, i, b) => note(Y.bass, s, root(b) + (i === 14 ? 12 : i === 5 ? 7 : 0), 2, { cut: 420, env: 2, ek: 16, g: .5, q: .8 }));
      each([3, 6, 11], (s, i, b) => ch(b).forEach((m, k) => note(Y.chord, s, m + 12, 1.6, { cut: 1500, env: 1.4, det: .003, dk: 7, g: .12, pan: k * .25 - .37, rel: .15 })));
      each([0, 6, 9, 14], (s, i, b) => note(Y.lead, s, ch(b)[(i + b) % 4] + 24, 2, { w: 'sin', cut: 4000, dk: 5, g: .14, pan: .3, rel: .3 }));
    } else if (style === 'disco') {
      each([0, 2, 4, 6, 8, 10, 12, 14], (s, i, b) => note(Y.bass, s, root(b) + (i % 4 ? 12 : 0), 1.5, { cut: 600, env: 1.5, ek: 14, g: .42 }));
      each([2, 5, 8, 11, 14], (s, i, b) => ch(b).forEach((m, k) => note(Y.chord, s, m + 12, 1, { cut: 2600, env: 1, dk: 10, g: .11, pan: k * .25 - .37 })));
      each([0, 4, 6, 10, 12], (s, i, b) => note(Y.lead, s, ch(b)[(i / 2 + b | 0) % 4] + 12, 3, { cut: 1900, env: .8, det: .005, g: .1, pan: -.2, rel: .15 }));
    } else if (style === 'melodic') {
      each([2, 3, 6, 7, 10, 11, 14, 15], (s, i, b) => note(Y.bass, s, root(b), 1, { cut: 340, env: 2, ek: 14, g: .46 }));
      each([0], (s, i, b) => ch(b).forEach((m, k) => note(Y.chord, s, m + 12, 15, { cut: 900, det: .005, atk: .1, g: .07, pan: k * .3 - .45, rel: .3 })));
      each([0, 2, 3, 5, 6, 8, 10, 11, 13, 14], (s, i, b) => note(Y.lead, s, ch(b)[(i * 2 + b) % 4] + 12 + (i % 3 ? 0 : 12), 1.4, { cut: 1700, env: 1.5, dk: 8, g: .14, pan: (i % 4 - 1.5) * .25, rel: .2 }));
    } else if (TEK.includes(style) && style !== 'techno') {
      // Rumble: der Bass füllt die Lücken zwischen den Kicks
      const heavy = style === 'hard' || style === 'peak' || style === 'rave';
      each([1, 2, 3, 5, 6, 7, 9, 10, 11, 13, 14, 15], (s, i, b) => note(Y.bass, s, root(b), .95, { w: 'sin', cut: heavy ? 340 : 240, g: (i % 4 === 2 ? .46 : .32) * (heavy ? 1.15 : 1), rel: .05 }));
      if (style === 'dub') {
        each([3, 6, 9, 12], (s, i, b) => ch(b).forEach((m, k) => note(Y.chord, s, m + 12, 1.2, { cut: 700, env: 1.6, ek: 9, det: .005, dk: 5, g: [.13, .08, .05, .03][i / 3 - 1], pan: k * .3 - .45, rel: .3 })));
        each([14], (s, i, b) => note(Y.lead, s, ch(b)[2] + 12, 2, { w: 'sin', cut: 2500, dk: 4, g: .13, pan: .4, rel: .4 }));
      } else if (style === 'hypno') { // Dreiergruppen gegen den Vierer: läuft immer weiter
        for (let k = 0; k < 21; k++) note(Y.lead, k * 3, T.prog[0][[1, 3, 2][k % 3]] + 12, 1.2, { cut: 900 + 350 * Math.sin(k / 21 * 6.283), env: 1.5, q: .4, dk: 7, g: .15, pan: k % 2 ? .3 : -.3, rel: .15 });
        each([0], (s, i, b) => ch(b).forEach((m, k) => note(Y.chord, s, m, 14, { cut: 600, det: .006, atk: .2, g: .07, pan: k * .3 - .45, rel: .3 })));
      } else if (style === 'acid') { // 303-artig: hohe Resonanz, wandernder Filter, Akzente
        const seq = [0, 12, 0, 3, 0, 0, 10, 12, 0, 3, 0, 15, 0, 7, 10, 0];
        for (let k = 0; k < 64; k++) if (k % 16 !== 5 && k % 16 !== 12) note(Y.lead, k, 45 + seq[k % 16], k % 4 === 3 ? 1.3 : .75, { cut: 380 + 700 * (.5 - .5 * Math.cos(k / 64 * 6.283)), env: k % 3 ? 1.6 : 3.2, ek: 14, q: .16, g: k % 3 ? .15 : .21 });
        each([2, 10], (s, i, b) => ch(b).slice(1).forEach((m, k) => note(Y.chord, s, m + 12, 1, { cut: 1300, env: 1, dk: 9, g: .1, pan: k * .4 - .4 })));
      } else if (style === 'rave') { // rollender Bass plus Rave-Stabs
        each([1, 2, 3, 5, 6, 7, 9, 10, 11, 13, 14, 15], (s, i, b) => note(Y.perc, s, root(b) + 12, .7, { cut: 520, env: 2.5, ek: 22, q: .5, g: .16 }));
        each([0, 3, 6, 10, 12], (s, i, b) => ch(b).slice(1).forEach((m, k) => note(Y.lead, s, m + 12, 1.3, { cut: 2600, env: 1.2, det: .012, dk: 7, g: .1, pan: k * .4 - .4, rel: .12 })));
        each([4, 12], (s, i, b) => note(Y.chord, s, ch(b)[0] + 24, 2, { cut: 3000, env: 1, det: .015, dk: 4, g: .12, rel: .2 }));
      } else {
        each([0, 2, 3, 6, 8, 10, 11, 14], (s, i, b) => note(Y.lead, s, ch(b)[i % 3 ? 0 : 3] + 12, .8, { cut: heavy && style === 'hard' ? 1500 : 1000, env: 2, ek: 16, q: .35, det: .01, dk: 9, g: .15, pan: (i % 4 - 1.5) * .2 }));
        each([4, 12], (s, i, b) => ch(b).forEach((m, k) => note(Y.chord, s, m + 12, 1.5, { cut: 1700, env: 1.5, det: .008, dk: 6, g: .1, pan: k * .3 - .45, rel: .25 })));
      }
    } else {
      each([1, 2, 3, 5, 6, 7, 9, 10, 11, 13, 14, 15], (s, i, b) => note(Y.bass, s, root(b), .9, { w: 'sin', cut: 260, g: i % 2 ? .3 : .42 }));
      each([0, 3, 6, 9, 12, 14], (s, i, b) => note(Y.chord, s, ch(b)[0] + 12 + (i === 9 ? 3 : 0), .9, { cut: 900, env: 2.2, ek: 20, q: .35, g: .16, pan: .15 }));
      each([4, 10, 13], (s, i, b) => note(Y.lead, s, ch(b)[2] + 12, 1, { w: 'sq', cut: 1600, env: 1.5, dk: 9, g: .13, pan: -.4, rel: .2 }));
    }
  }
  each([0], (s, i, b) => ch(b).forEach((m, k) => note(Y.pad, s, m, 16, { cut: 750, det: .006, atk: .25, g: .11, pan: k * .4 - .6, rel: .35 })));

  const arr = ARR[style] || (TEK.includes(style) && style !== 'techno' ? ARR.tek : ARR.four), total = arr.reduce((a, s) => a + s[1], 0), N = Math.ceil(total * 4 * spb) + SR;
  const left = new Float32Array(N), right = new Float32Array(N), sections = [];
  const crash = sampleNoise(r, 1.6, 2.6, 4500, 14000);
  let bar = 0;
  for (const [name, len, on] of arr) {
    const names = on.split(' '), kick = names.includes('kick');
    const last = sections[sections.length - 1];
    if (last && last.name === name) last.beats += len * 4; else sections.push({ name, start: bar * 4, beats: len * 4 });
    for (let b = 0; b < len; b += 4) {
      const p0 = Math.round((bar + b) * 4 * spb);
      for (const nm of names) {
        const y = Y[nm], duck = kick && (nm === 'pad' || nm === 'chord' || nm === 'bass') && style !== 'hiphop' && style !== 'dnb';
        for (let i = 0; i < L; i++) {
          const g = duck ? Math.min(1, .3 + (i % spb) / spb * 1.5) : 1;
          left[p0 + i] += y.l[i] * g; right[p0 + i] += y.r[i] * g;
        }
      }
    }
    const s0 = Math.round(bar * 4 * spb);
    if (bar) for (let i = 0; i < crash.length && s0 + i < N; i++) { left[s0 + i] += crash[i] * .3; right[s0 + i] += crash[i] * .26; }
    if (name === 'Break') { // Riser in den letzten 4 Takten
      const n = Math.round(16 * spb), e0 = Math.round((bar + len) * 4 * spb) - n; let a = 0;
      for (let i = 0; i < n; i++) { const k = i / n, x = r() * 2 - 1; a += (.03 + .5 * k * k) * (x - a); const v = (x - a) * k * k * .22; left[e0 + i] += v; right[e0 + i] += v; }
    }
    bar += len;
  }
  let pk = 0; for (let i = 0; i < N; i += 3) pk = Math.max(pk, Math.abs(left[i]), Math.abs(right[i]));
  const k = 1.5 / pk; for (let i = 0; i < N; i++) { left[i] = Math.tanh(left[i] * k) * .62 * T.lvl; right[i] = Math.tanh(right[i] * k) * .62 * T.lvl; }
  const buffer = new AudioBuffer({ length: N, numberOfChannels: 2, sampleRate: SR });
  buffer.copyToChannel(left, 0); buffer.copyToChannel(right, 1);
  return { ...T, buffer, off: 0, sections, beats: total * 4, bins: bands(left, SR) };
}

// Lautstärke je Frequenzband für die farbige Wellenform
export function bands(d, sr) {
  const n = Math.ceil(d.length / BIN), lo = new Float32Array(n), mi = new Float32Array(n), hi = new Float32Array(n);
  const ka = 1 - Math.exp(-2 * Math.PI * 150 / sr), kb = 1 - Math.exp(-2 * Math.PI * 3500 / sr); let a = 0, a2 = 0, b = 0, mx = .001, my = .001;
  for (let i = 0; i < d.length; i++) {
    const x = d[i], j = i / BIN | 0; a += ka * (x - a); a2 += ka * (a - a2); b += kb * (x - b);
    const l = Math.abs(a2) * 1.5, h = Math.abs(x - b), m = Math.abs(b - a2);
    if (l > lo[j]) lo[j] = l; if (m > mi[j]) mi[j] = m; if (h > hi[j]) hi[j] = h; if (l > mx) mx = l; if (m > my) my = m;
  }
  for (let j = 0; j < n; j++) { lo[j] /= mx; mi[j] /= my; hi[j] /= my; }
  return { lo, mi, hi, rate: sr / BIN, n };
}

// Tempo-Erkennung für eigene Dateien: Bass-Anschläge auf ein Taktraster falten
export function detectBpm(B, g) { // g: Genre, in dessen Tempobereich zuerst gesucht wird
  const f = new Float32Array(B.n);
  for (let i = 1; i < B.n; i++) f[i] = Math.max(0, B.lo[i] - B.lo[i - 1]) + .3 * Math.max(0, B.hi[i] - B.hi[i - 1]);
  const Q = 48, fold = (bpm, a, b) => {
    const h = new Float32Array(Q), k = bpm / 60 / B.rate;
    for (let i = a; i < b; i++) if (f[i]) { const x = i * k; h[(x - Math.floor(x)) * Q | 0] += f[i]; }
    let best = 0, bi = 0, sum = 0;
    for (let i = 0; i < Q; i++) { const v = h[i] + .6 * (h[(i + 1) % Q] + h[(i + Q - 1) % Q]); sum += h[i]; if (v > best) { best = v; bi = i; } }
    return { s: best / (sum || 1), ph: (bi + .5) / Q };
  };
  const mid = B.n >> 1, w = Math.min(mid, 20 * B.rate | 0), w2 = Math.min(mid, 60 * B.rate | 0);
  const scan = (from, to, step, a, b, bias) => { let r = { s: -1 }; for (let x = from; x <= to; x += step) { const q = fold(x, a, b), s = q.s * (bias ? Math.exp(-(Math.log2(x / 138) ** 2) * .5) : 1); if (s > r.s) r = { s, bpm: x, ph: q.ph }; } return r; };
  let c = scan(72, 180, .2, mid - w, mid + w, true);
  if (g && (c.bpm < g.von - 1 || c.bpm > g.bis + 1)) { const e = scan(g.von, g.bis, .2, mid - w, mid + w); if (e.s > fold(c.bpm, mid - w, mid + w).s * .8) c = e; } // passt das Genre fast genauso gut, zählt es
  c = scan(c.bpm - .3, c.bpm + .3, .02, mid - w2, mid + w2);
  c = scan(c.bpm - .03, c.bpm + .03, .004, 0, B.n);
  const near = Math.round(c.bpm); if (Math.abs(near - c.bpm) < .025) { const q = fold(near, 0, B.n); if (q.s > c.s * .94) c = { bpm: near, ph: q.ph }; }
  const bl = 60 / c.bpm; let off = c.ph * bl, thr = 0; for (let i = 0; i < B.n; i++) thr = Math.max(thr, B.lo[i]);
  for (let k = 0; k < 256; k++) { const i = (off + k * bl) * B.rate | 0; let m = 0; for (let j = i - 2; j < i + 5; j++) m = Math.max(m, B.lo[j] || 0); if (m > thr * .45) { off += k * bl; break; } }
  return { bpm: Math.round(c.bpm * 1000) / 1000, off };
}

function miss(l, sr, start, g, fest) { // start: erste Schätzung des Tempos
  const { bpm, teil } = tempo(l, sr, start), p = profil(l, sr), von = teil?.[0] || 0, d = raster(teil ? l.subarray(von * sr | 0, teil[1] * sr | 0) : l, sr, bpm, { halb: g ? !!g.halb : null, fest });
  if (teil) { d.off += von; const z = 128 * 60 / d.bpm; d.off -= Math.floor(d.off / z) * z; d.druck.forEach((v, i) => { p.druck[von * 4 + i] = v; }); } else p.druck = d.druck; // das Raster läuft auch vor dem passenden Teil in ganzen Phrasen weiter
  const d2 = { bpm: d.bpm, off: d.off, ...p, teil, pegel: d.pegel, halb: d.halb }, oben = v => [...v].sort((a, b) => b - a)[v.length >> 3] || 1;
  const beat = beatbild(teil ? l.subarray(von * sr | 0, teil[1] * sr | 0) : l, sr, { bpm: d.bpm, off: d.off - von, halb: d.halb }), e = erkenne({ bpm: d.bpm, halb: d.halb, beat, hell: oben(p.hell) / oben(p.druck) });
  return { ...d2, beat, erkannt: e.id, tipp: e.tipp };
}
// Eine Aufnahme auswerten. wunsch.stil hilft beim Suchen, wunsch.fest legt den Beat fest. Ohne Genre bestimmt die App es selbst
export function pruefe(l, sr, { stil, fest } = {}) {
  const g = genre(stil), B = bands(l, sr); let d = miss(l, sr, detectBpm(B, g).bpm, g, fest); if (g) return d;
  if (d.beat.statt) { const n = miss(l, sr, d.beat.statt); if (n.erkannt) d = n; } // bei einem verwandten Tempo ist der Beat klar
  const e = genre(d.erkannt); if (e && (d.bpm < e.von - 4 || d.bpm > e.bis + 4)) { const n = miss(l, sr, d.bpm / 2 >= e.von && d.bpm / 2 <= e.bis ? d.bpm / 2 : detectBpm(B, e).bpm, e); if (n.bpm >= e.von - 4 && n.bpm <= e.bis + 4) d = { ...n, erkannt: e.id, tipp: [] }; } // Hip-Hop zählt die Suche oft doppelt so schnell
  return d;
}
export function eigenerTrack(name, d, stil = '') { // d kommt aus untersuche()
  return mitTon(regrid({ id: 'own-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6), name, genre: 'Eigene Datei', stil, bpm: d.bpm, off: d.off, druck: d.druck, mitte: d.mitte, hell: d.hell, teil: d.teil, pegel: d.pegel, halb: d.halb, erkannt: d.erkannt, tipp: d.tipp, energy: 0, lvl: 1, own: true, dur: d.dur }), d.ton);
}
// Aufbau einer eigenen Datei aus dem Raster ableiten (die letzten Phrasen gelten als Outro)
export function regrid(t) {
  const beats = t.beats = Math.floor((t.dur - t.off) * t.bpm / 60), out = Math.max(32, Math.floor((beats - 48) / 32) * 32);
  t.drops = findeDrops(t); t.dropmix = vonDropZuDrop(t); // dropmix: wird von Drop zu Drop gemischt
  t.sections = abschnitte(t) || (beats > 96 ? [{ name: 'Track', start: 0, beats: out }, { name: 'Outro?', start: out, beats: beats - out }] : [{ name: 'Track', start: 0, beats }]); return t;
}

export function keyFit(a, b) { // Camelot: gleich, ±1 oder A/B-Wechsel
  if (!a || !b) return null;
  const n = parseInt(a), m = parseInt(b), l = a.slice(-1), k = b.slice(-1), d = Math.min((n - m + 12) % 12, (m - n + 12) % 12);
  return d === 0 || (d === 1 && l === k);
}
