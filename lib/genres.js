/* Genres für eigene Musik. Beim Hochladen sind sie eine Starthilfe: von und bis sagen, wo das Tempo zuerst gesucht wird, halb sagt,
   ob der Beat Halftime ist (Kick auf der 1, Snare auf der 3). Was wirklich im Song steckt, entscheidet trotzdem die Erkennung. */
export const GENRES = [
  { id: 'dubstep', name: 'Dubstep', g: 'Dubstep', von: 134, bis: 160, halb: true },
  { id: 'riddim', name: 'Riddim', g: 'Dubstep', von: 134, bis: 156, halb: true },
  { id: 'brostep', name: 'Brostep', g: 'Dubstep', von: 134, bis: 156, halb: true },
  { id: 'tearout', name: 'Tearout', g: 'Dubstep', von: 134, bis: 160, halb: true },
  { id: 'colour', name: 'Colour Bass', g: 'Dubstep', von: 134, bis: 160, halb: true },
  { id: 'melodic', name: 'Melodic Dubstep', g: 'Dubstep', von: 134, bis: 160, halb: true },
  { id: 'deep', name: 'Deep Dubstep', g: 'Dubstep', von: 134, bis: 146, halb: true },
  { id: 'techno', name: 'Techno', g: 'Gerade Kick', von: 122, bis: 150 },
  { id: 'hardtechno', name: 'Hard Techno', g: 'Gerade Kick', von: 140, bis: 172 },
  { id: 'house', name: 'House', g: 'Gerade Kick', von: 114, bis: 132 },
  { id: 'trance', name: 'Trance', g: 'Gerade Kick', von: 126, bis: 150 },
  { id: 'dnb', name: 'Drum & Bass', g: 'Andere', von: 164, bis: 180 },
  { id: 'hiphop', name: 'Hip-Hop', g: 'Andere', von: 72, bis: 112 }
];
/* Wie man die Dubstep-Stile mischt: Reihenfolge der Techniken in „Zuschauen“. Riddim ist fast nur Rhythmus, da passen zwei Drops
   gut übereinander, darum fängt es damit an. Colour Bass und Melodic Dubstep leben von Akkorden: Dort laufen zwei Drops nur zusammen, wenn beide Tonarten sicher sind und passen.
   Deep Dubstep braucht Luft und Ruhe, darum nur der Wechsel. */
const MIX = {
  dubstep: ['wechsel', 'direkt', 'doppel', 'echo'], riddim: ['doppel', 'direkt', 'wechsel', 'chop', 'echo'], brostep: ['wechsel', 'direkt', 'doppel', 'echo'], tearout: ['direkt', 'wechsel', 'doppel', 'chop', 'echo'],
  colour: ['wechsel', 'direkt', 'doppel', 'echo'], melodic: ['wechsel', 'doppel', 'direkt', 'echo'], deep: ['wechsel', 'echo']
};
export const mischung = t => MIX[t.stil] || MIX.dubstep;
export const klangvoll = t => t.stil === 'colour' || t.stil === 'melodic';
export const genre = id => GENRES.find(g => g.id === id);
export const artVon = t => genre(t.stil || t.erkannt); // was der Mensch gewählt hat, zählt vor dem, was die App erkannt hat
export const GRUPPEN = [...new Set(GENRES.map(g => g.g))].map(name => ({ name, l: GENRES.filter(g => g.g === name) }));
