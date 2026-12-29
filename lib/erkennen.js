/* Genre erkennen, allein am Beat: Wo im Takt sitzen Kick und Snare, und wie schnell ist der Song? Gemessen wird, wie hart ein Schlag einsetzt,
   in vier Frequenzbändern und nur dort, wo der Bass voll da ist. Daraus werden vier Zahlen von 0 bis 1:
   vier   auf allen vier Schlägen gleich stark: Techno, House
   bass   dasselbe nur im Tiefbass. Im House spielt die Basslinie dazwischen, da ist es weniger gleichmäßig
   halb   zwei Schläge stechen heraus, die anderen beiden sind schwach: Halftime
   bruch  Kick auf der 1 und kurz nach der 3, Snare auf 2 und 4: Drum & Bass, bei halbem Tempo Hip-Hop
   Riddim, Tearout oder Trance unterscheiden sich im Klang, nicht im Beat. Die wählt weiter der Mensch.
   Die Grenzen sind an echten Songs eingestellt (Dubstep, Hard Techno). Drum & Bass und Hip-Hop kennt die App bisher nur von erzeugten Stücken */
import { genre } from './genres';
const HOP = 128, BAND = [110, 400, 2000, 6000], VIER = .71; // echter Techno liegt ab .74, Dubstep mit gerader Kick bis .67

function schlaege(d, sr) { // Anschlag je Band
  const n = d.length / HOP | 0, k = BAND.map(f => 1 - Math.exp(-2 * Math.PI * f / sr)), a = new Float64Array(4), b = new Float64Array(4), E = BAND.map(() => new Float32Array(n)), W = 5;
  for (let i = 0; i < n * HOP; i++) { const x = d[i], j = i / HOP | 0; let u = 0; for (let q = 0; q < 4; q++) { a[q] += k[q] * (x - a[q]); b[q] += k[q] * (a[q] - b[q]); const v = b[q] - u; E[q][j] += v * v; u = b[q]; } }
  return { n, rate: sr / HOP, sub: E[0], O: E.map(e => { const l = e.map(v => Math.sqrt(v / HOP)), o = new Float32Array(n); for (let i = W; i + W < n; i++) { let v = 0; for (let j = 0; j < W; j++) v += l[i + j] - l[i - 1 - j]; o[i] = Math.max(0, v / W); } return o; }) };
}
const mitte = v => [...v].sort((a, b) => a - b)[v.length >> 1] ?? 0, norm = v => { const m = Math.max(...v) || 1; return v.map(x => x / m); };
function bild(x, bpm, off) {
  const P = 240 / bpm * x.rate, s0 = ((off * x.rate) % P + P) % P, B = [];
  for (let A = s0; A + 4 * P <= x.n; A += 4 * P) { // je 4 Takte ein Bild mit 16 Feldern. Der mittlere Wert zählt, Füller und Effekte fallen damit heraus
    let s = 0; for (let i = A | 0; i < A + 4 * P; i++) s += x.sub[i] || 0;
    B.push({ s: Math.sqrt(s), h: x.O.map(o => norm(Array.from({ length: 16 }, (_, q) => { const v = [0, 1, 2, 3].map(j => { const m = A + (j + q / 16) * P; let y = 0; for (let i = Math.round(m - P / 50); i <= m + P / 40; i++) y = Math.max(y, o[i] || 0); return y; }).sort((a, b) => a - b); return (v[1] + v[2]) / 2; }))) });
  }
  const voll = B.map(b => b.s).sort((a, b) => b - a)[B.length >> 3] || 1, L = B.filter(b => b.s > voll * .6), gleich = v => { const l = [0, 4, 8, 12].map(q => v[q]); return Math.min(...l) / (Math.max(...l) || 1); };
  const eins = L.map(({ h: [K, T, M, S] }) => {
    const C = norm(M.map((m, q) => m + S[q])), kk = norm(K.map((v, q) => v + T[q])), p = C[0] + C[8] > C[4] + C[12] ? 0 : 4; let bruch = 0;
    for (let r = 0; r < 16; r++) { const g = (v, q) => v[(r + q) % 16]; bruch = Math.max(bruch, Math.min(1, Math.min(g(kk, 0), g(kk, 10)) * 1.3) * Math.min(1, Math.min(g(C, 4), g(C, 12)) * 1.2) * (1 - g(K, 8) * .8) * (1 - g(K, 4)) * (1 - g(C, 8) * .7)); } // die Eins kann verrutscht sein, darum alle Lagen
    return { vier: (gleich(K) + gleich(T) + gleich(M) + gleich(S)) / 4, bass: gleich(K), halb: 1 - (C[4 - p] + C[12 - p]) / (C[p] + C[8 + p] || 1), bruch };
  });
  return Object.fromEntries(['vier', 'bass', 'halb', 'bruch'].map(k => [k, Math.round(mitte(eins.map(e => e[k])) * 100) / 100]));
}

/* d: Audiodaten, dazu bpm, off und halb aus dem Raster. Gibt die vier Zahlen zurück. Läuft beim gemessenen Tempo kein klarer Beat, bei einem
   verwandten aber eine gerade Kick, hat die Tempo-Suche danebengelegen: Dann steht in statt das bessere Tempo */
export function beatbild(d, sr, { bpm, off, halb }) {
  const x = schlaege(d, sr), b = bild(x, bpm, off); if (halb || b.vier >= .5) return b; // Halftime ist schon ein klarer Beat
  for (const v of [5 / 4, 4 / 3, 3 / 2, 4 / 5, 3 / 4, 2 / 3]) { const t = bpm * v; if (t < 114 || t > 178) continue;
    let g = 0; for (let k = 0; k < 8 && g < VIER; k++) g = bild(x, t, off + k * 60 / t / 8).vier; if (g >= VIER) return { ...b, statt: t }; }
  if (bpm < 92 && bpm >= 80 && bild(x, bpm * 2, off).bruch >= .45) return { ...b, statt: bpm * 2 }; // Drum & Bass, mit halbem Tempo gemessen
  return b;
}

/* t: { bpm, halb (Halftime laut Raster), beat (aus beatbild), drops }. Gibt { id } zurück, wenn der Beat eindeutig ist,
   sonst { id: '', tipp: [Genres, die infrage kommen] } */
const ja = id => ({ id, tipp: [] }), nein = (...tipp) => ({ id: '', tipp }), in_ = (id, t, luft = 0) => t.bpm >= genre(id).von - luft && t.bpm <= genre(id).bis + luft;
export function erkenne(t) {
  const { vier, bass, halb, bruch } = t.beat || {}; if (vier == null) return nein();
  if (bruch >= .45 && in_('dnb', t, 2)) return ja('dnb');
  if (!t.halb && vier >= .62) {
    if (t.bpm >= 146) return vier >= VIER && in_('hardtechno', t, 4) ? ja('hardtechno') : nein('hardtechno', 'dubstep');
    if (t.bpm >= 132) return vier >= VIER ? ja('techno') : nein('techno', 'trance');
    if (in_('house', t)) return t.bpm > 124 && bass >= .77 ? nein('house', 'techno') : t.bpm > 124 && vier < .66 ? nein('house', 'dubstep') : ja('house'); // ab 125 BPM gibt es auch Techno, und Dubstep kommt nah heran
    return nein();
  }
  if (t.halb && in_('dubstep', t, 2)) return t.hell < .22 ? nein('hiphop', 'dubstep') : t.bpm > 152 && vier > .64 ? nein('dubstep', 'hardtechno') : ja('dubstep');
  if (!t.halb && t.bpm >= 138 && t.bpm <= 152) return halb >= .28 && vier < .5 ? ja('dubstep') : nein('dubstep');
  if (in_('hiphop', t) && vier < .4 && (bruch >= .3 || halb >= .4)) return ja('hiphop');
  if (t.bpm > 162 && t.bpm <= 2 * genre('hiphop').bis && !t.halb && halb >= .43 && vier < .4) return ja('hiphop'); // doppelt so schnell gemessen
  return in_('dnb', t, 2) ? nein('dnb', 'hiphop') : in_('hiphop', t) ? nein('hiphop') : nein();
}
