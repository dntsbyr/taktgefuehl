/* Hauptschleife: läuft ab dem ersten Besuch weiter, auch wenn man das Pult verlässt. */
import { TRACKS } from './tracks';
import { E, A, B, createEngine, clamp } from './engine';
import { LV, level, sLaut, setLevel, store, sTracks, sBusy } from './speicher';
import { regal } from './kiste';
import { mounted, mountDesk, paintDeck, paintDesk, setLessonClasses } from './desk';
import { Co, record, coachFree, suggest, loadTo, onMix } from './coach';
import * as songs from './songs';
import { LESSONS } from './lektionen';
import { Le, tickLesson, onTap, onHot, onExamMix, startLesson, stopLesson } from './ablauf';

export const training = { on: false }; // Trainingsübungen benutzen die Decks, zählen aber nicht als Übergang

export function boot() {
  if (!createEngine()) return;
  const laut = () => { const { v, aus } = sLaut.get(); E.setLaut(aus ? 0 : v); }; sLaut.sub(laut); laut();
  setLevel(store.get('level', 0), false); setLessonClasses(() => Le.cur?.cls || []);
  E.hook('load', paintDeck); E.hook('tap', onTap); E.hook('hot', onHot); E.hook('mix', r => { onExamMix(r); onMix(r); });
  store.get('lock', []).forEach((on, i) => E.decks[i].setLock(!!on));
  for (const n of ['pointerdown', 'keydown']) addEventListener(n, () => { if (E.ctx.state !== 'running') E.ctx.resume(); }, true);
  if (process.env.NODE_ENV === 'development') window.__dj = { E, A, B, Co, Le, LESSONS, songs, startLesson, stopLesson }; // Zugriff aus der Konsole beim Entwickeln
  setTimeout(() => { loadTo(0, 'presswerk'); loadTo(1, 'sperrstunde'); A.set('vol', 1); sBusy.set(false); requestAnimationFrame(frame); regal(); }, 60);
}
export function openDesk() { boot(); return mountDesk(); }

let last = 0, key = '';
function frame(t) {
  requestAnimationFrame(frame); const dt = clamp((t - last) / 1000, 0, .25); last = t; if (!A.track || !B.track) return;
  for (const d of E.decks) if (d.playing && !d.scr && d.now > d.t0 && d.pos() >= d.dur - .02) d.halt();
  if (!training.on) record(dt);
  if (mounted) paintDesk(E.ctx.currentTime - (E.ctx.outputLatency || 0), { grid: LV[level].grid, tol: LV[level].tol });
  if (Le.laedt && Le.nr === Le.wartet) ; else if (Le.cur) tickLesson(dt); else if (mounted) coachFree();
  crate();
}
// Plattenkiste: nur melden, wenn sich etwas geändert hat
function crate() {
  const M = E.decks[Co.lead], rec = suggest(M), k = [M.track.id, M.eff.toFixed(1), M.pitch.toFixed(1), M.o.lock, rec?.id, E.own.map(t => t.id + t.bpm + t.key + t.eher + t.halb + t.dropmix + t.stil + t.erkannt + t.neu)].join();
  if (k !== key) { key = k; sTracks.set({ id: M.track.id, deck: M.i, cam: M.track.cam, eff: M.eff, pitch: M.pitch, lock: M.o.lock, rec: rec?.id, all: [...E.own, ...TRACKS] }); }
}
