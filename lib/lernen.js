/* Inkrementelles Lernen für „Zuschauen“. Ein kleines Modell schätzt, wie gut ein Übergang ankommt, und passt sich nach jedem einzelnen ein
   Stück an. Es fängt nie von vorn an und braucht keine alten Beispiele: Alles Gelernte steckt in den Gewichten.
   Sie liegen in lernstand.json im Projektordner, gemeinsam für alle Browser, und als Kopie im Browser. Ist der Server gerade weg, wartet das Neue dort.
   Zwei Quellen: dein Urteil (zählt voll) und was die App selbst am Ausgang misst (zählt weniger, denn Messen ist nicht Hören).
   Rechnerisch ist es eine logistische Regression, die mit jedem Beispiel einen Schritt weitergeht. */
import { signal, store } from './speicher';
import { LEER, dazu, eigen, ergaenze } from './lernstand';

export const sLernen = signal(0), sDatei = signal(null); // sLernen zählt hoch, wenn sich etwas geändert hat. sDatei: steht alles in der Datei? null heißt: noch nicht gefragt
let S = null, L = []; // S: Stand mit allem, L: Päckchen, die noch nicht in der Datei stehen
const fertig = new Set(), offene = new Map(); // fertig: Päckchen, die erledigt sind. offene: Lernschritte, die man noch zurücknehmen kann
function stand() { // Gespeicherte Päckchen sind zu: Ein anderer Tab könnte sie auch geladen haben, und unter einer Nummer darf nie Verschiedenes stehen
  if (!S) { const x = store.get('lernstand', null); S = x?.S?.v === 2 && x.S.w ? ergaenze(x.S) : LEER(); L = Array.isArray(x?.L) ? x.L.filter(p => p?.id).map(p => ({ ...p, zu: true })) : []; } return S;
}
const neueId = () => Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
function sichere() { // Alle Tabs teilen sich einen Speicher. Päckchen, die ein anderer Tab dort abgelegt hat, bleiben liegen
  const da = store.get('lernstand', null)?.L, mein = new Set(L.map(p => p.id)), fremd = Array.isArray(da) ? da.filter(p => p?.id && !mein.has(p.id) && !fertig.has(p.id)) : []; store.set('lernstand', { S, L: [...fremd, ...L] }); sLernen.bump();
}
function buche(p) { // p: was dazukommt
  if (p.leer) { const neu = { id: neueId(), ...p }; S = dazu(stand(), neu); offene.clear(); L = L.filter(x => x.zu || !fertig.add(x.id)); L.push(neu); }
  else { S = dazu(stand(), p); let z = L.at(-1); if (!z || z.zu) L.push(z = { id: neueId(), n: 0, urteile: 0, m: 0, w: {}, h: {} });
    for (const k of ['n', 'urteile', 'm']) z[k] = (z[k] || 0) + (p[k] || 0); for (const t of ['w', 'h']) { z[t] ||= {}; for (const k in p[t]) z[t][k] = (z[t][k] || 0) + p[t][k]; } }
  sichere(); sende();
}
// Die Datei ist eine andere und weiß weniger als wir: Sie wurde gelöscht oder war kaputt. Dann bringt der erste Browser das Wissen zurück. Die Nummer ist für alle gleich, darum zählt es nur einmal
function rettung(da) {
  if (!S.stamm || da.stamm === S.stamm || da.n + da.urteile >= S.n + S.urteile || L.some(p => p.leer)) return null;
  const r = { id: 'rettung-' + S.stamm, zu: true, n: S.n, urteile: S.urteile, m: S.m - LEER().m, w: { ...S.w }, h: { ...S.h } }; // ohne das, was in L noch einzeln unterwegs ist
  for (const p of L) { for (const k of ['n', 'urteile', 'm']) r[k] -= p[k] || 0; for (const t of ['w', 'h']) for (const k in p[t]) r[t][k] = (r[t][k] || 0) - p[t][k]; } return r;
}
let laeuft = false, wecker = null;
async function sende() {
  if (laeuft) return; laeuft = true; clearTimeout(wecker); stand(); let menge = 20;
  try { do {
    const bereit = L.filter(p => !p.quer), alt = bereit.filter(p => p.zu), weg = (alt.length ? alt : bereit).slice(0, menge); // Erst muss das Alte durch. So lange sammelt sich Neues in einem einzigen Päckchen
    if (weg.some(p => !p.zu)) { weg.forEach(p => { p.zu = true; }); sichere(); } // zu: Es kommt nichts mehr hinein, denn vielleicht ist es schon angekommen
    const a = await fetch('/api/lernen', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(weg.map(({ zu, ...p }) => p)), signal: AbortSignal.timeout?.(15000) });
    if (weg.length && (a.status === 400 || a.status === 413)) { if (weg.length > 1) menge = weg.length >> 1; else { weg[0].quer = true; sichere(); sDatei.set(false); } continue; } // ein unbrauchbares Päckchen hält die anderen nicht auf. Es bleibt liegen
    if (!a.ok) throw new Error(a.status); const da = await a.json(); if (da?.v !== 2 || !da.w || typeof da.w !== 'object') throw new Error('unbekannte Antwort');
    if (da.gen !== S.gen) offene.clear(); // anderswo wurde alles vergessen: Dort gibt es nichts mehr zurückzunehmen
    const r = rettung(da); for (const p of weg) fertig.add(p.id); L = L.filter(p => !fertig.has(p.id)); if (r) L.unshift(r); S = L.reduce(dazu, ergaenze(da)); sichere(); sDatei.set(!L.some(p => p.quer));
  } while (L.some(p => !p.quer)); } catch { sDatei.set(false); wecker = setTimeout(sende, 30000); } finally { laeuft = false; } // bleibt in L. Nächster Versuch in 30 Sekunden oder beim nächsten Übergang
}
/* Beim Öffnen von „Zuschauen“: Stand aus der Datei holen und Liegengebliebenes nachreichen. songs: eigene Songs, um Älteres zu übernehmen.
   Das lag nur im Browser und nannte Songs bei einer Kennung, die in jedem Browser anders ist. Ab jetzt zählt der Name.
   Was zu einem Song gehört, der noch nicht in der Liste steht, wartet auf das nächste Mal */
export function abgleich(songs) {
  stand(); const alt = store.get('lernen', null);
  if (alt?.v === 1 && alt.w) {
    const N = new Map(songs.map(t => [t.id, t.name])), w = {}, rest = {}; for (const k in alt.w) { let da = true; const neu = k.replace(/own-\d+-[a-z0-9]*/g, id => N.get(id) ?? (da = false, id)); (da ? w : rest)[da ? neu : k] = alt.w[k]; }
    if (alt.n || alt.urteile || Object.keys(w).length) buche({ n: alt.n || 0, urteile: alt.urteile || 0, m: (alt.m ?? LEER().m) - LEER().m, w, h: alt.urteile || alt.mensch ? { ...w } : {} });
    store.set('lernen', Object.keys(rest).length ? { v: 1, n: 0, urteile: 0, mensch: !!(alt.urteile || alt.mensch), w: rest } : null);
  } sende();
}

/* Stellschrauben, jeweils [eigen, allgemein]. Was eigen ist (dieses Songpaar, dieser Drop), lernt schnell. Was für alle Übergänge gilt, lernt langsam und verzeiht Ausreißer.
   SCHRITT: So weit bewegt sich ein Gewicht höchstens auf einmal. GRENZE: So groß wird es höchstens. Eigenes bleibt kleiner, damit ein einzelner Song nicht alles übertönt.
   ZUSATZ: So viel darf die Messung höchstens beitragen. L2: Bei jedem Schritt schrumpft ein Gewicht um Lernrate mal L2, also unter 1 %. Wer schneller lernt, vergisst auch schneller */
const RATE = [.9, .3], SCHRITT = [.5, .2], GRENZE = [1.5, 3], ZUSATZ = [.4, .4], L2 = .01, MESSUNG = .25, je = (T, k) => T[eigen(k) ? 0 : 1];

/* Merkmale eines Übergangs: M läuft, N kommt, x ist der Ausstieg in M, d der Drop in N (in Beats) */
export function merkmale(M, N, key, x, d, extra = {}) {
  const f = { ['t:' + key]: 1, ['m:' + key + '|' + (M.stil || M.erkannt || (M.dropmix ? 'dubstep' : 'gerade'))]: .7, ['e@' + N.name + '|' + d]: 1, ['a@' + M.name + '|' + x]: .8, ['p@' + M.name + '>' + N.name]: .8 };
  for (const k in extra) if (extra[k]) f['z:' + k] = extra[k]; return f;
}
export const neigung = f => { const { w } = stand(); let z = 0; for (const k in f) z += (w[k] || 0) * f[k]; return z; };
export const gehoert = () => new Set(Object.keys(stand().w).filter(k => k.startsWith('e@')).map(k => k.slice(2, k.lastIndexOf('|')))); // Namen aller Songs, zu denen es schon einmal einen Übergang gab
const chance = z => 1 / (1 + Math.exp(-z));

/* Ein Schritt weiter: y ist 1 für gut und 0 für schlecht, g sagt, wie viel das Urteil zählt. Gibt die Änderung zurück, damit man sie zurücknehmen kann.
   Dein Urteil darf jedes Gewicht bewegen. Die Messung (urteil = false) ist nur ein Zusatz und hält sich an drei Regeln: Ein gutes Ergebnis macht nichts schlechter
   und ein schlechtes nichts besser, sie bewegt kein Gewicht gegen dein Urteil, und ihr Anteil bleibt klein */
export function lerne(f, y, g = 1, urteil = false, dm = 0) {
  const s = stand(), p = chance(neigung(f)), fehler = urteil ? y - p : y > .5 ? Math.max(0, y - p) : Math.min(0, y - p), weg = {}, h = {}, schrumpf = {};
  for (const k in f) {
    const w0 = s.w[k] || 0, h0 = s.h[k] || 0, teil = urteil ? w0 : w0 - h0, max = Math.max(Math.abs(teil), je(urteil ? GRENZE : ZUSATZ, k)), klemme = (x, m) => Math.max(-m, Math.min(m, x)); // was schon größer ist, wird nicht gekappt, es wächst nur nicht weiter
    let e = klemme(je(RATE, k) * g * fehler * f[k], je(SCHRITT, k) * g); if (!urteil && e * h0 < 0 && Math.abs(h0) > .02) e = 0;
    const c = schrumpf[k] = je(RATE, k) * g * L2, d = klemme(teil * (1 - c) + e, max) - teil; if (d) weg[k] = d; if (urteil) { const dh = klemme(h0 * (1 - c) + e, Math.max(Math.abs(h0), je(GRENZE, k))) - h0; if (dh) h[k] = dh; }
  }
  for (const [v, o] of offene) for (const k in schrumpf) if (v[k]) { const q = 1 - schrumpf[k], a = o.h[k] || 0; v[k] = urteil ? v[k] * q : a + (v[k] - a) * q; if (urteil && a) o.h[k] = a * q; } // ältere Schritte schrumpfen mit, dann nimmt man später genau den Rest zurück
  offene.set(weg, { h, urteil }); if (offene.size > 500) offene.delete(offene.keys().next().value);
  buche({ n: urteil ? 0 : 1, urteile: urteil ? 1 : 0, m: dm, w: weg, h }); return weg;
}
// weg ist das, was lerne() zurückgab. Zweimal zurücknehmen geht nicht, und nach „Vergessen“ gibt es nichts mehr zurückzunehmen
export function nimmZurueck(weg) {
  const o = offene.get(weg); if (!o) return; offene.delete(weg); const minus = x => Object.fromEntries(Object.entries(x).map(([k, v]) => [k, -v])); buche({ n: o.urteil ? 0 : -1, urteile: o.urteil ? -1 : 0, w: minus(weg), h: minus(o.h) });
}
// Eigene Messung y (0 bis 1). Gut ist, was besser war als sonst: Auch der Vergleichswert wandert mit jedem Übergang ein Stück mit. beurteilt: Du hast schon entschieden, dann zählt sie nur für den Vergleichswert
export function lerneMessung(f, y, beurteilt = false) { const s = stand(), ziel = Math.max(0, Math.min(1, .5 + (y - s.m) * 1.2)); return lerne(beurteilt ? {} : f, ziel, MESSUNG, false, .08 * (y - s.m)); }
export const gelernt = () => { const { n, urteile, w } = stand(); return { n, urteile, w }; };
export const vergissAlles = () => buche({ leer: true, n: 0, urteile: 0, m: 0, w: {}, h: {} });

/* Was die App selbst hört: Bass und Lautstärke am Ausgang, je Beat ab dem Start des neuen Songs. drop ist der Beat, auf dem es knallen soll.
   Kommt der Bass dort wirklich, und ist der neue Drop so laut wie der alte? Gibt 0 bis 1 zurück, oder null, wenn zu wenig zu hören war */
export function hoereHin(B, L, drop, vor) {
  const m = (l, a, b) => { const v = []; for (let i = a; i < b; i++) if (l[i] != null) v.push(l[i]); return v.length >= (b - a) * .7 ? v.reduce((x, y) => x + y) / v.length : null; }, stufe = (x, a, b) => Math.max(0, Math.min(1, (x - a) / (b - a)));
  if (drop == null) { const a = m(L, vor - 16, vor), e = m(L, vor + 80, vor + 96); return a && e ? 1 - stufe(Math.abs(20 * Math.log10(e / a)), 2, 9) : null; } // gerade Kick: Die Lautstärke soll bleiben
  const nach = m(B, drop, drop + 8), kurz = [m(B, drop - 4, drop), m(B, drop - 8, drop)].filter(v => v != null), alt = m(L, vor - 16, vor), neu = m(L, drop, drop + 8); if (nach == null || !kurz.length || neu == null) return null;
  const schlag = stufe(20 * Math.log10((nach + 1e-4) / (Math.min(...kurz) + 1e-4)), 0, 8), pegel = alt ? 1 - stufe(20 * Math.log10(alt / neu), 1, 8) : .7; return .6 * schlag + .4 * pegel;
}
