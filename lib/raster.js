/* Taktraster für eigene Musik: findet den Kick-Anschlag, die Eins und den Phrasenbeginn.
   Bei hartem Techno ist der Bass zwischen den Kicks oft lauter als die Kick selbst. Darum zählt nicht der lauteste Bass,
   sondern der typische Anschlag: kurzer Klick in den Höhen, danach volle Mitten, und der Tiefbass setzt neu an. */
import { halftime } from './halftime';
import { artVon } from './genres';
const HOP = 128, Q = 128;

function huell(d, sr) {
  const n = d.length / HOP | 0, lo = new Float32Array(n), mi = new Float32Array(n), hi = new Float32Array(n), k = f => 1 - Math.exp(-2 * Math.PI * f / sr), ka = k(130), kb = k(3500); let a = 0, a2 = 0, c = 0;
  for (let i = 0; i < n * HOP; i++) { const x = d[i], j = i / HOP | 0; a += ka * (x - a); a2 += ka * (a - a2); c += kb * (x - c); lo[j] += a2 * a2; mi[j] += (c - a2) ** 2; hi[j] += (x - c) ** 2; }
  return { lo, mi, hi, n, rate: sr / HOP };
}

function kick(x, bl) { // Lage der Kick im Beat, 0 bis 1
  const N = x.n / bl | 0, e = []; for (let b = 0; b < N; b++) { let s = 0; for (let i = b * bl | 0; i < (b + 1) * bl; i++) s += x.lo[i]; e.push(s); }
  const thr = [...e].sort((a, b) => a - b)[N * .45 | 0], F = {}; // nur Beats mit Druck, damit Breaks nicht stören
  for (const k of ['lo', 'mi', 'hi']) {
    const h = new Float32Array(Q), c = new Float32Array(Q), r = k === 'lo' ? 5 : 1;
    for (let i = 0; i < x.n; i++) { const p = i / bl, b = p | 0; if (!(e[b] >= thr)) continue; const u = (p - b) * Q, q = u | 0, f = u - q, v = Math.sqrt(x[k][i]); h[q] += v * (1 - f); c[q] += 1 - f; h[(q + 1) % Q] += v * f; c[(q + 1) % Q] += f; }
    const s = h.map((_, q) => { let t = 0; for (let j = -r; j <= r; j++) { const z = (q + j + Q) % Q; t += h[z] / (c[z] || 1); } return t; }), m = Math.min(...s), M = Math.max(...s); F[k] = s.map(v => (v - m) / (M - m || 1));
  }
  const av = (v, a, b) => { let s = 0; for (let i = a; i < b; i++) s += v[(i + 2 * Q) % Q]; return s / (b - a); }, S = [], H = [];
  for (let p = 0; p < Q; p++) { const l = av(F.lo, p, p + 14); H.push(av(F.hi, p, p + 5) - av(F.hi, p - 7, p - 1)); S.push(1.2 * H[p] + Math.max(1 - l, 1.3 * (av(F.lo, p + 3, p + 17) - av(F.lo, p - 14, p))) + .8 * (av(F.mi, p + 2, p + 26) - av(F.mi, p - 10, p))); }
  const m = S.indexOf(Math.max(...S)); let b = m; for (let i = m - 5; i <= m + 5; i++) { const q = (i + Q) % Q; if (H[q] > H[b % Q]) b = q; }
  let mx = b; for (let i = b; i < b + 8; i++) if (F.hi[i % Q] > F.hi[mx % Q]) mx = i;
  const half = (F.hi[(b - 4 + Q) % Q] + F.hi[mx % Q]) / 2; let u = b - 4; while (u < mx && F.hi[(u + Q) % Q] < half) u++;
  return ((u + Q) % Q) / Q;
}

/* Halftime, der Beat von Dubstep: eine Kick auf der 1 und nur eine Snare pro Takt, auf der 3. Techno und House haben auf jedem
   Schlag eine Kick, Hip-Hop und Drum & Bass zwei Snares pro Takt. Verraten wird es darum von der Snare: ein lauter Schlag in den
   Höhen und Mitten, der zwei Beats weiter fehlt. Gezählt wird nur, wo der Bass voll da ist, also im Drop.
   Gibt zurück: wert (ab HALB ist es Halftime), eins (Beat 0 bis 3, auf dem der Takt beginnt)
   und schlag (Anschlag in den Höhen je Beat). */
const HALB = .45, GERADE = .6, KLAR = .6;
function kontrast(schlag, b) { // Anschlag je Schlag im Takt über 4 Takte ab Beat b: c sticht heraus, wert sagt wie sehr (1 = nur dieser Schlag)
  const m = [0, 1, 2, 3].map(k => { const l = [0, 4, 8, 12].map(j => schlag[b + j + k] || 0).sort((a, b) => a - b); return (l[1] + l[2]) / 2; }), c = m.indexOf(Math.max(...m));
  return { c, wert: m[c] ? 1 - Math.max(...m.filter((_, k) => k !== c)) / m[c] : 0 };
}
function einzelneSnare(x, bl, s0) {
  const N = (x.n - s0) / bl | 0, m = (v, b, p, q) => { let s = 0, c = 0; for (let i = s0 + (b + p) * bl | 0, e = s0 + (b + q) * bl; i < e; i++) { s += v[i] || 0; c++; } return Math.sqrt(s / (c || 1)); };
  if (N < 64) return { wert: 0, eins: 0, schlag: [] };
  const druck = Array.from({ length: N >> 3 }, (_, k) => m(x.lo, k * 8, 0, 8)), thr = [...druck].sort((a, b) => b - a)[druck.length >> 2] * .75, schlag = [];
  for (let b = 0; b < N; b++) schlag.push(b ? Math.max(0, m(x.hi, b, 0, .18) - m(x.hi, b, -.14, -.02)) : 0);
  // je 4 Takte: Welcher Schlag sticht heraus, und wie deutlich? Builds und gerade Stellen dürfen dabei sein, darum zählen die besten 40 % der lauten Blöcke
  const G = [[], [], [], []]; let laut = 0;
  for (let b = 0; b + 16 <= N; b += 16) if (druck[b >> 3] >= thr && druck[(b >> 3) + 1] >= thr) { const k = kontrast(schlag, b); laut++; if (k.wert > 0) G[k.c].push(k.wert); }
  const W = G.map(l => l.sort((a, b) => b - a)[laut * .4 | 0] || 0), c = W.indexOf(Math.max(...W));
  return { wert: W[c], eins: (c + 2) % 4, schlag };
}

function phrase(x, bl, s0, eins) { // Beat (0 bis 31), auf dem die 8-Takt-Blöcke beginnen: dort ändert sich der Klang am stärksten
  const N = (x.n - s0) / bl | 0, B = []; if (N < 48) return 0;
  for (let b = 0; b < N; b++) { const z = (v, p, q) => { let s = 0, c = 0; for (let i = s0 + (b + p) * bl | 0; i < s0 + (b + q) * bl; i++) { s += v[i] || 0; c++; } return Math.sqrt(s / c); }; B.push([z(x.lo, 0, .5), z(x.lo, .5, 1), z(x.mi, 0, .12), z(x.mi, .12, .5), z(x.mi, .5, 1), z(x.hi, 0, .12), z(x.hi, .12, .45), z(x.hi, .45, .7), z(x.hi, .7, 1)]); }
  const D = B[0].length, md = B[0].map((_, c) => B.map(r => r[c]).sort((a, b) => a - b)[N * .8 | 0] || 1), L = B.map(r => r.map((v, c) => Math.min(1.5, v / md[c])));
  const nov = w => L.map((_, b) => { if (b < w || b > N - w) return 0; let t = 0; for (let c = 0; c < D; c++) { let s = 0; for (let i = 0; i < w; i++) s += L[b + i][c] - L[b - 1 - i][c]; t += (s / w) ** 2; } return Math.sqrt(t); });
  const n8 = nov(8), n2 = nov(2), g = n8.map((v, b) => v * (1 + n2[b])), s4 = Array(4).fill(0), s32 = Array(32).fill(0); let sum = 0;
  g.forEach((v, b) => { for (let i = -3; i <= 3; i++) if ((g[b + i] || 0) > v) return; s4[b % 4] += v * v; s32[b % 32] += v * v; sum += v * v; });
  const m4 = eins ?? s4.indexOf(Math.max(...s4)); let best = m4, bv = -1; for (let k = m4; k < 32; k += 4) { const v = s32[k] / (sum || 1) + (k === m4 ? .2 : 0); if (v > bv) { bv = v; best = k; } } // im Zweifel ab dem Anfang der Datei
  return best;
}

// wunsch.halb: So soll der Beat nach dem gewählten Genre sein (null: unbekannt). wunsch.fest: Das gilt, auch wenn die Messung etwas anderes sagt
export function raster(d, sr, bpm, wunsch = {}) {
  if (Math.abs(bpm - Math.round(bpm)) < .01) bpm = Math.round(bpm);
  const x = huell(d, sr), lage = (t, frei) => { // liegt der Bass neben dem Schlag, sitzt das Raster leicht einen halben Beat daneben: beide Lagen prüfen
    const bl = 60 / t * x.rate, s0 = kick(x, bl) * bl, h = einzelneSnare(x, bl, s0); if (!frei || h.wert >= HALB) return { bpm: t, bl, s0, h };
    const s1 = (s0 + bl / 2) % bl, g = einzelneSnare(x, bl, s1); return g.wert >= HALB ? { bpm: t, bl, s0: s1, h: g } : { bpm: t, bl, s0, h };
  }; let l = lage(bpm, true);
  // Dubstep hat seine eigene Erkennung. Sind Kick und Bass so dicht, dass sie den Beat nicht sauber sieht, zählt die einzelne Snare in den Höhen
  const neu = halftime(d, sr, bpm, wunsch.halb); let halb = wunsch.fest ? !!wunsch.halb : neu.halb;
  if (halb) { const bl = 60 / neu.bpm * x.rate, n = lage(neu.bpm, true); l = n.h.wert >= KLAR ? n : { bpm: neu.bpm, bl, s0: neu.eins * x.rate, h: { eins: 0 } }; }
  else if (!wunsch.fest) { const n = Math.abs(l.bpm - neu.bpm) < .3 ? l : lage(neu.bpm, true); if (n.h.wert >= HALB && n.bpm > 131 && n.bpm < 162 && Math.abs(bpm - n.bpm) < .3) { l = n; halb = true; } }
  const { bl, s0, h } = l, eins = halb ? s0 + phrase(x, bl, s0, h.eins) * bl : 0; bpm = l.bpm;
  // grobes Druckprofil, 4 Werte pro Sekunde: daraus entstehen Break, Drop und Outro
  const st = x.rate / 4, druck = Array.from({ length: x.n / st | 0 }, (_, i) => { let s = 0; for (let j = i * st | 0; j < (i + 1) * st; j++) s += x.lo[j]; return Math.round(Math.sqrt(s / st / HOP) * 1000); });
  // Im Build läuft oft eine gerade Kick, dann ist der Bass schon voll, aber es ist noch kein Drop. Wo alle vier Schläge gleich stark sind und die einzelne Snare fehlt, zählt der Druck nur halb
  if (halb) { const { schlag } = einzelneSnare(x, bl, s0), e0 = Math.round((eins - s0) / bl); for (let b = e0 % 16; b + 16 <= schlag.length; b += 16) {
    const c = [0, 1, 2, 3].map(k => { const l = [0, 4, 8, 12].map(j => schlag[b + j + k] || 0).sort((a, b) => a - b); return (l[1] + l[2]) / 2; });
    if (1 - Math.max(c[0], c[1], c[3]) / (c[2] || 1e-9) < .25 && neu.gerade((s0 + b * bl) / x.rate) > GERADE) for (let i = Math.round((s0 + b * bl) / st), e = Math.round((s0 + (b + 16) * bl) / st); i < e && i < druck.length; i++) druck[i] >>= 1;
  } }
  // fertig gemasterte Musik auf die Lautstärke der Übungstracks bringen, damit zwei Decks zusammen nicht verzerren
  let spitze = .01; const teil = []; for (let i = 0; i + sr < d.length; i += sr) { let s = 0; for (let j = i; j < i + sr; j++) { const v = Math.abs(d[j]); s += v * v; if (v > spitze) spitze = v; } teil.push(Math.sqrt(s / sr)); }
  const laut = teil.sort((a, b) => b - a)[teil.length >> 2] || .1, pegel = Math.min(1.5, .6 / spitze, .27 / laut);
  return { bpm, pegel, off: (halb ? eins : s0 + phrase(x, bl, s0) * bl) / x.rate, druck, halb };
}

// Grobes Lautstärkeprofil, 4 Werte pro Sekunde: Bass, Mitten und Höhen
export function profil(d, sr) {
  const x = huell(d, sr), st = x.rate / 4, mach = v => Array.from({ length: x.n / st | 0 }, (_, i) => { let s = 0; for (let j = i * st | 0; j < (i + 1) * st; j++) s += v[j]; return Math.round(Math.sqrt(s / st / HOP) * 1000); });
  return { druck: mach(x.lo), mitte: mach(x.mi), hell: mach(x.hi) };
}

/* Drops finden, in 4-Takt-Blöcken. Bass allein reicht nicht: Metal-Riffs, Strophen und reine Bass-Breaks haben ihn auch. Im echten Drop sind
   Mitten und Höhen genauso voll. Setzt der Song kurz aus und schlägt auf einer 4er-Grenze wieder ein, beginnt dort ein neuer Drop.
   Wechselt der Song das Tempo, zählt nur der Teil, auf den das Raster passt (t.teil) */
const BASS_AB = .68, VOLL_AB = .74, LUECKE = .5;
export function findeDrops(t) {
  if (!t.druck?.length) return []; const mitte = t.mitte?.length ? t.mitte : t.druck, hell = t.hell?.length ? t.hell : t.druck; // alte Einträge kennen nur den Bass, bis sie neu geprüft sind
  const N = t.beats / 4 | 0, T = 240 / t.bpm, je = v => Array.from({ length: N }, (_, k) => { const a = Math.round((t.off + k * T) * 4), b = Math.max(a + 1, Math.round((t.off + (k + 1) * T) * 4)); let s = 0; for (let i = a; i < b; i++) s += v[i] || 0; return s / (b - a); });
  const [von, bis] = t.teil || [0, 1e9], drin = k => t.off + k * T >= von - .1 && t.off + (k + 4) * T <= bis + .1, norm = v => { const l = v.filter((_, k) => drin(k)).sort((a, b) => b - a), m = l[l.length >> 3] || 1; return v.map(x => x / m); };
  const B = norm(je(t.druck)), M = norm(je(mitte)), H = norm(je(hell)), mit = (v, k) => (v[k] + v[k + 1] + v[k + 2] + v[k + 3]) / 4, D = [];
  const voll = (k, ab) => (mit(M, k) + mit(H, k)) / 2 >= ab, da = k => k >= 0 && k + 4 <= N && drin(k), stark = k => da(k) && mit(B, k) >= BASS_AB && voll(k, VOLL_AB);
  const weich = k => da(k) && mit(B, k) >= .5 && voll(k, VOLL_AB * .85), kurz = k => k < 2 ? 1 : 1 - Math.min(B[k - 1], (B[k - 1] + B[k - 2]) / 2);
  const leer = k => k < 2 ? 1 : 1 - Math.min(B[k - 1], (B[k - 1] + B[k - 2]) / 2, k > 3 ? mit(B, k - 4) : 1); // wie wenig Bass direkt vor Takt k noch da ist
  // Viele Drops fangen mit einem Takt Pause oder etwas dünner an. Dann gehört der Block davor schon dazu, wenn erst vor ihm die Lücke liegt
  const vorne = k => da(k - 4) && k - 4 >= (D.at(-1)?.e ?? 0) / 4 && Math.max(mit(B, k - 4), (B[k - 3] + B[k - 2] + B[k - 1]) / 3) >= .5 && voll(k - 4, VOLL_AB * .85) && kurz(k - 4) > kurz(k) + .2 ? k - 4 : k;
  for (let k = 0; k + 4 <= N; k += 4) if (stark(k)) { let e = k + 4; const a = vorne(k); while ((stark(e) || (weich(e) && stark(e + 4))) && !(e - a >= 16 && kurz(e) > 1 - LUECKE)) e += 4; if (e - a >= 8) D.push({ a: a * 4, e: e * 4, klar: Math.round(Math.max(0, Math.min(1, leer(a))) * 100) / 100 }); k = e - 4; }
  return D;
}
// Auch Songs mit gerader Kick können von Drop zu Drop gebaut sein. Dort sind die Drops kurz und schlagen aus der Stille ein, im Techno laufen sie doppelt so lang
export function vonDropZuDrop(t) {
  if (t.halb) return true; if (t.hand || t.bpm < 124 || t.bpm > 162 || artVon(t)?.g === 'Gerade Kick') return false; // Techno und House blendet man lang über
  // findeDrops trennt auch bei kurzen Pausen mitten im Drop. Läuft es trotzdem 32 Takte am Stück durch und ist der Song schneller als üblicher Dubstep, ist es Hard Techno
  let lauf = 0, ende = -1, max = 0; for (const d of t.drops) { lauf = d.a === ende ? lauf + d.e - d.a : d.e - d.a; ende = d.e; max = Math.max(max, lauf); }
  if (t.bpm > 152 && max >= 128) return false;
  const l = t.drops.filter(d => d.klar >= .5).map(d => d.e - d.a).sort((a, b) => a - b); return l.length > 1 && l[l.length >> 1] <= 80;
}
function ausDrops(t) { // Abschnitte rund um die Drops
  const D = t.drops, S = []; if (!D.length) return null; let z = 0; for (const d of D) { if (d.a > z) S.push({ name: z ? 'Break' : 'Intro', start: z, beats: d.a - z }); S.push({ name: 'Drop', start: d.a, beats: d.e - d.a }); z = d.e; }
  if (t.beats > z) S.push({ name: 'Outro', start: z, beats: t.beats - z }); return S;
}

export function abschnitte(t) { // 8-Takt-Blöcke nach Bassdruck benennen
  if (t.dropmix && t.beats >= 128) return ausDrops(t);
  const n = Math.ceil(t.beats / 32), bs = 60 / t.bpm; if (n < 5 || !t.druck?.length) return null;
  const v = Array.from({ length: n }, (_, k) => { const a = (t.off + k * 32 * bs) * 4 | 0, b = Math.min(t.druck.length, (t.off + Math.min(t.beats, (k + 1) * 32) * bs) * 4 | 0); let s = 0; for (let i = a; i < b; i++) s += t.druck[i]; return s / Math.max(1, b - a); });
  const voll = [...v].sort((a, b) => b - a)[n >> 2], out = t.beats - (n - 1) * 32 >= 24 ? n - 2 : Math.max(1, n - 3), S = []; let nach = false, hat = false;
  for (let k = 0; k < n; k++) {
    const leer = v[k] < voll * .55; let name = k >= out ? 'Outro' : leer ? (hat ? 'Break' : 'Intro') : nach ? 'Drop' : 'Groove'; if (!leer) hat = true; if (name === 'Break') nach = true; else if (name === 'Drop' && S.at(-1)?.name === 'Drop' && S.at(-1).beats >= 64) { nach = false; name = 'Groove'; }
    const beats = Math.min(32, t.beats - k * 32), l = S.at(-1); if (l?.name === name) l.beats += beats; else S.push({ name, start: k * 32, beats });
  }
  return S;
}
