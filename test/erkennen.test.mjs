/* Tests für die Genre-Erkennung: erzeugte Stücke mit bekanntem Genre, dazu Messwerte echter Songs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { erkenne } from '@/lib/erkennen.js';
import { artVon } from '@/lib/genres.js';
import { TRACKS, eigenerTrack, pruefe, renderTrack } from '@/lib/tracks.js';

globalThis.AudioBuffer = class { constructor(o) { Object.assign(this, o); this.d = [0, 1].map(() => new Float32Array(o.length)); } copyToChannel(x, c) { this.d[c].set(x); } getChannelData(c) { return this.d[c]; } };
const hoer = (id, bpm) => { const T = TRACKS.find(t => t.id === id), b = renderTrack({ ...T, bpm: bpm || T.bpm }).buffer; return pruefe(b.getChannelData(0), b.sampleRate); };
for (const [id, bpm, soll] of [['kellerlicht', 122, 'house'], ['druckluft', 138, 'techno'], ['abriss', 160, 'hardtechno'], ['unterfuehrung', 174, 'dnb'], ['bordstein', 90, 'hiphop']])
  test(`${id} mit ${bpm} BPM ist ${soll}`, () => { const d = hoer(id, bpm); assert.equal(d.erkannt, soll, JSON.stringify(d.beat)); assert.ok(Math.abs(d.bpm - bpm) < .1, `${d.bpm} BPM`); });

const e = (bpm, halb, vier, bass, h, bruch, hell = .5) => erkenne({ bpm, halb, hell, beat: { vier, bass, halb: h, bruch } });
test('echte Songs: Techno, Dubstep und House werden erkannt', () => {
  assert.equal(e(160, false, .78, .86, .04, .04).id, 'hardtechno'); assert.equal(e(170, false, .9, .83, .01, .09).id, 'hardtechno'); assert.equal(e(155, false, .87, .92, .05, .05).id, 'hardtechno');
  assert.equal(e(150, true, .35, .27, .23, .07).id, 'dubstep'); assert.equal(e(140, true, .74, .87, .08, .07).id, 'dubstep'); assert.equal(e(140, false, .37, .42, .49, .13).id, 'dubstep'); assert.equal(e(127, false, .69, .62, .09, .12).id, 'house'); assert.equal(e(160, false, .74, .87, .06, .06).id, 'hardtechno');
});
test('unsicher heißt nicht erkannt, mit einem Vorschlag', () => {
  for (const [x, tipp] of [[e(150, false, .66, .63, .13, .08), 'hardtechno'], [e(160, true, .66, .6, .17, .03), 'dubstep'], [e(130, false, .94, .93, .02, .14), 'techno'], [e(150, false, .66, .67, .2, .16), 'dubstep'], [e(130, false, .62, .64, .14, .12), 'house'], [e(174, false, .53, .53, .39, .07), 'dnb'], [e(156, true, .25, .36, .49, .06, .17), 'hiphop']]) { assert.equal(x.id, ''); assert.ok(x.tipp.includes(tipp), x.tipp.join()); }
  assert.deepEqual(e(130, false, .57, .42, .21, .12), { id: '', tipp: [] }); assert.deepEqual(erkenne({ bpm: 150 }), { id: '', tipp: [] });
});
test('erkannter Techno wird nicht von Drop zu Drop gemischt, und die eigene Wahl geht vor', () => {
  const n = 960, laut = i => i % 160 < 64 ? 20 : 900, d = { bpm: 150, off: 0, dur: n / 4, druck: Array.from({ length: n }, (_, i) => laut(i)), mitte: Array.from({ length: n }, (_, i) => laut(i)), hell: Array.from({ length: n }, (_, i) => laut(i)), halb: false, tipp: [] };
  assert.equal(eigenerTrack('x', { ...d, erkannt: '' }).dropmix, true); assert.equal(eigenerTrack('x', { ...d, erkannt: 'hardtechno' }).dropmix, false);
  assert.equal(artVon({ stil: 'riddim', erkannt: 'hardtechno' }).id, 'riddim'); assert.equal(artVon({ stil: '', erkannt: 'house' }).id, 'house'); assert.equal(artVon({ stil: '', erkannt: '' }), undefined);
});
