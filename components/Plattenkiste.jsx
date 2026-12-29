'use client';
import { Fragment, useEffect, useState } from 'react';
import { E } from '@/lib/engine';
import { isTechno, keyFit } from '@/lib/tracks';
import { sPruef, sTracks, store, toast } from '@/lib/speicher';
import { de, sg, wait } from '@/lib/format';
import { leg } from '@/lib/coach';
import { kennt, nachlegen, nimm, setzeStil, verwirf, wirf } from '@/lib/kiste';
import { GENRES, GRUPPEN, artVon, genre } from '@/lib/genres';
import { Le } from '@/lib/ablauf';
import { useSignal } from './useSignal';
import Playlist from './Playlist';
import { MUSIK, titel } from '@/lib/playlist';

const KEYS = [['Q / P', 'Play A / B'], ['W / O', 'CUE A / B (halten)'], ['A S / K L', 'Stups A / B zurück, vor'], ['1–4 / 7–0', 'Hot Cues A / B'], ['← →', 'Crossfader'], ['E / I', 'Key Lock A / B'], ['T', 'Takt tippen'], ['Umschalt + Ziehen', 'Regler fein bewegen'], ['Doppelklick', 'Regler zurück auf Mitte'], ['Mausrad', 'Regler in kleinen Schritten'], ['Teller Mitte ziehen', 'Scratchen und Suchen'], ['Teller Rand ziehen', 'Anschieben, Abbremsen']];

// Eigene Songs stehen nach Genre sortiert, zuerst die, bei denen du noch wählen musst
const rang = t => t.own ? artVon(t) ? 1 + GENRES.indexOf(artVon(t)) : 0 : 99, art = t => t.own ? `Deine Musik: ${artVon(t)?.name || (t.erkannt == null ? 'wird erkannt …' : 'Nicht erkannt, bitte Genre wählen')}` : isTechno(t) ? 'Techno zum Üben' : 'Andere Stile zum Üben';

function Passt({ t, m }) {
  if (t.id === m.id) return <span className="no">liegt auf Deck {'AB'[m.deck]}</span>;
  const g = (m.eff / t.bpm - 1) * 100, ok = Math.abs(g) <= 8, k = keyFit(t.cam, m.cam), schief = k && Math.abs((m.lock ? 0 : g) - m.pitch) > 2;
  return <><span className={ok ? 'yes' : 'no'}>{ok ? `Tempo ${sg(g)} %` : 'Tempo zu weit weg'}</span>{k != null && <>, <span className={k ? 'yes' : 'no'}>Tonart {k ? schief ? 'passt mit KEY LOCK' : 'passt' : 'reibt sich'}</span></>}</>;
}

const Tonart = ({ t }) => t.cam ? `${t.key} / ${t.cam}` : t.ton ? <span className="unklar">unsicher{t.eher && <small>eher {t.eher}</small>}</span> : '–';

const Genres = () => GRUPPEN.map(g => <optgroup key={g.name} label={g.name}>{g.l.map(x => <option key={x.id} value={x.id}>{x.name}</option>)}</optgroup>);

// Vom Genre hängt ab, wie „Zuschauen“ den Song mischt. Ohne Wahl steht hier, was die App selbst erkannt hat
function Stil({ t }) {
  const aendern = async e => {
    if (E.decks.some(d => d.track === t && d.playing)) return toast(`${t.name} läuft gerade. Halt den Track an, bevor du das Genre änderst.`);
    const id = e.target.value, vor = t.halb, ok = await setzeStil(t, id); toast(!ok ? `${t.name} ließ sich nicht neu prüfen.` : `${t.name}: ${genre(id)?.name || (artVon(t) ? `${artVon(t).name} erkannt` : 'Genre nicht erkannt')}.${vor !== t.halb ? ` ${t.halb ? '„Zuschauen“ mischt ihn jetzt von Drop zu Drop' : 'Er zählt jetzt als Song ohne Dubstep-Beat'}.` : ''}`);
  };
  return <><select aria-label={`Genre von ${t.name}`} value={t.stil || ''} disabled={!!t.neu} onChange={aendern}><option value="">{genre(t.erkannt) ? `${genre(t.erkannt).name} (erkannt)` : t.stil ? 'Automatisch erkennen' : t.erkannt == null ? 'Wird erkannt …' : 'Nicht erkannt'}</option><Genres /></select>{t.neu ? <small>wird neu geprüft …</small> : !artVon(t) && t.tipp?.length > 0 && <small>vielleicht {t.tipp.map(x => genre(x).name).join(' oder ')}</small>}</>;
}

export default function Plattenkiste() {
  const m = useSignal(sTracks), alle = m && [...m.all].sort((a, b) => rang(a) - rang(b)), pruef = useSignal(sPruef), [stil, setStil] = useState(''), [busy, setBusy] = useState(''), [zieh, setZieh] = useState(false);
  const laden = async (t, i) => {
    const d = E.decks[i]; if (d.audible && !Le.cur) return toast(`Deck ${'AB'[i]} läuft gerade fürs Publikum. Lade den Track auf das andere Deck.`);
    setBusy(t.id + i); await wait(30); const ok = await leg(i, t.id); setBusy(''); if (ok) toast(`${t.name} liegt auf Deck ${'AB'[i]}.`);
  };
  useEffect(() => { setStil(store.get('genre', '')); }, []);
  const dateien = async liste => {
    const fs = [...liste].filter(f => /^audio\//.test(f.type) || MUSIK.test(f.name)), n = [], alt = []; if (!fs.length) return toast('Das sind keine Audiodateien. MP3 und WAV gehen sicher, ZIP-Ordner musst du vorher entpacken.');
    for (const f of fs) if (!kennt(titel(f.name))) { n.push(titel(f.name)); await nimm(titel(f.name), f, stil, f.name); } else if (await nachlegen(titel(f.name), f)) alt.push(titel(f.name));
    toast(!n.length ? alt.length ? `${alt.length > 1 ? `${alt.length} Songs liegen` : `${alt[0]} liegt`} jetzt auch im Ordner „musik“.` : 'Diese Songs sind schon in deiner Kiste.' : `${n.length > 1 ? `${n.length} Songs werden` : `${n[0]} wird`} im Hintergrund geprüft. Du kannst weitermachen.`);
  };
  const weg = t => { if (E.decks.some(d => d.track === t)) return toast('Der Track liegt noch auf einem Deck.'); wirf(t); toast(`${t.name} ist aus der Kiste. Deine Datei auf dem Gerät bleibt.`); };
  return <section id="library" aria-label="Plattenkiste" className={zieh ? 'zieh' : ''} onDragOver={e => { if (e.dataTransfer.types.includes('Files')) { e.preventDefault(); setZieh(true); } }} onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget)) setZieh(false); }} onDrop={e => { e.preventDefault(); setZieh(false); dateien(e.dataTransfer.files); }}>
    <div className="row"><h2>Plattenkiste</h2><div className="laden"><label>Genre deiner Songs <select id="genre" value={stil} onChange={e => { setStil(e.target.value); store.set('genre', e.target.value); }}><option value="">Automatisch erkennen</option><Genres /></select></label><label className="btn">Eigene Musik laden<input type="file" id="file" accept="audio/*" multiple onChange={async e => { const el = e.target; await dateien(el.files); el.value = ''; }} /></label></div></div>
    <p id="libnote">Die Übungstracks erzeugt die App selbst. Eigene Dateien bleiben auf deinem Gerät. Die App kopiert sie in ihren Ordner „musik“, damit du sie in jedem Browser auf diesem Rechner hast. Dubstep, Techno, Hard Techno, House, Drum & Bass und Hip-Hop erkennt sie am Beat. Ist sie unsicher, steht der Song oben unter „Nicht erkannt“, und du wählst das Genre selbst. Weißt du es schon vor dem Laden, stell es hier ein, dann findet die App Tempo und Beat sicherer. Steht bei der Tonart „unsicher“, ist sie nicht eindeutig messbar. Dann entscheidet dein Ohr.</p>
    {pruef.length > 0 && <div id="pruef" role="status"><p>{pruef.length === 1 ? 'Ein Song wird' : `${pruef.length} Songs werden`} im Hintergrund geprüft. Du kannst schon loslegen.</p><ul>{pruef.map((x, i) => <li key={x.id}><span><b>{x.name}</b> {genre(x.stil)?.name || 'Genre wird erkannt'}</span><span>{i ? 'wartet' : 'wird geprüft …'}</span><button onClick={() => { verwirf(x); toast(`${x.name} ist aus der Kiste.`); }} aria-label={`${x.name} nicht laden`}>Abbrechen</button></li>)}</ul></div>}
    <Playlist liest={pruef.length > 0} own={m?.all.filter(t => t.own) || []} />
    <table className="stack">
      <thead><tr>{['Track', 'Stil', 'BPM', 'Tonart', 'Passt zum laufenden Track', 'Laden'].map(h => <th key={h}>{h}</th>)}</tr></thead>
      <tbody id="tracks">{alle?.map((t, i, l) => <Fragment key={t.id}>{(i === 0 || art(l[i - 1]) !== art(t)) && <tr className="grp"><th colSpan={6} scope="rowgroup">{art(t)}{t.own && ` (${l.filter(x => art(x) === art(t)).length})`}</th></tr>}<tr className={m.rec === t.id ? 'rec' : ''}>
        <td data-l="Track">{t.name}</td><td data-l="Stil">{t.own ? <Stil t={t} /> : t.genre}</td><td data-l="BPM" className="num">{de(t.bpm, t.own ? 2 : 0)}</td><td data-l="Tonart"><Tonart t={t} /></td>
        <td data-l="Passt"><Passt t={t} m={m} /></td>
        <td data-l="Laden"><div className="btns">{[0, 1].map(i => <button key={i} id={`ld${t.id}${i}`} onClick={() => laden(t, i)} aria-label={`${t.name} auf Deck ${'AB'[i]} laden`}>{busy === t.id + i ? 'Lädt …' : `Deck ${'AB'[i]}`}</button>)}{t.own && <button onClick={() => weg(t)} aria-label={`${t.name} aus der Kiste nehmen`}>Entfernen</button>}</div></td>
      </tr></Fragment>)}</tbody>
    </table>
    <details><summary>Tastatur und Maus</summary><div className="keys">{KEYS.map(([k, t]) => <div key={k}><span>{t}</span><kbd>{k}</kbd></div>)}</div></details>
  </section>;
}
