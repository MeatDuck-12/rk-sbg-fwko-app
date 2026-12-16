/* FWKO-App RK Seiersberg (Freiwilligenkoordination) – App-Kern
 * Version siehe APP_VERSION. Aufbau, Gestaltung und Bausteine wie die Volo-App 0.20.0 (Einladung, PIN, offline, Abgleich mit
 * Daten-Stand, Konflikte je Feld, Push ohne Inhalt). Keine Daten im Code: alles kommt über die Schnittstelle (config.js).
 * Drei Seiten: Meine Leute, Personenkarte (5 Schritte), Hilfe – dazu Schnupperdienst, Person anlegen, Mehr.
 */
(function () {
  'use strict';

  const APP_VERSION = '0.5.1';
  const VERSIONEN = [
    { v: '0.5.1', datum: '2026-12-16', punkte: [
      'Steckbrief: kommt jetzt bei jeder Person, die beim Erstgespräch zugestimmt hat – nicht mehr nur im Testmodus. Am Tablet heißt die Frage „Darf ein Steckbrief mit Foto in die WhatsApp-Gruppe der Ortsstelle?“.',
      'Die Fotos vom Tablet heißen in der Mail jetzt „Foto_Nachname-Vorname“ (Ausweisfoto 600 × 800) und „Foto-HQ_Nachname-Vorname“ (volle Qualität).',
      'Das Eintrittsdatum im Personaldatenblatt bleibt leer – das trägt der Bezirk ein.'] },
    { v: '0.5.0', datum: '2026-12-14', punkte: [
      'Neue Leiste unten: „Meine Leute“ und „Mehr“ sind immer nur einen Tipp entfernt. Die rote Zahl zeigt, wie viele Personen gerade etwas von dir brauchen.',
      'Die ganze Anleitung ist neu: 6 Kapitel entlang des Ablaufs, mit Suche. Das „?“ zeigt das passende Kapitel.',
      'Neuer Schritt 6 „Steckbrief in die Gruppe“: Hat die Person beim Erstgespräch Ja zum Steckbrief gesagt, schickst du ihn nach der Community mit „Steckbrief teilen“ in die WhatsApp-Gruppe. Erst dann ist sie fertig.',
      '„Ohne Steckbrief abschließen“, falls die Person doch nicht vorgestellt werden möchte. Ist der Steckbrief offen, erinnert dich die App am Tag nach der Community und dann alle 3 Tage.',
      'Der Steckbrief entsteht vorerst nur im Testmodus.'] },
    { v: '0.4.0', datum: '2026-12-14', punkte: [
      'Schnupperdienst per WhatsApp ankündigen: Unter jedem geplanten Dienst öffnet ein Knopf WhatsApp mit fertigem Text – Datum, Tag oder Nacht, Uhrzeit, Treffpunkt und Kleidung. Danach steht dort „Angekündigt am …“.',
      'Termin nach dem Ankündigen geändert? Ein gelber Hinweis erinnert dich, nochmal anzukündigen.',
      'Am Tag vor dem Dienst: Benachrichtigung „Schnupperdienst morgen“ und oben in „Meine Leute“ die Karte „Morgen Schnupperdienst“ mit „Per WhatsApp erinnern“.',
      'Admin: Treffpunkt und Hinweis für die WhatsApp-Texte unter Mehr → Erinnerungen.'] },
    { v: '0.3.0', datum: '2026-12-13', punkte: [
      'Neues App-Symbol wie bei Volo- und Doks-App: rotes Feld, weißes Kreuz, „FWKO“ rechts unten.',
      'Sichtbares Antippen: Knöpfe, Zeilen und die PIN-Tasten werden beim Antippen kurz dunkler.',
      'Nach dem Eintragen bleibt die Seite an derselben Stelle – kein Sprung mehr nach oben.',
      '„Meine Leute“ ist kompakter: eine Zeile pro Person, der Stand steht rechts als kurzes Kennzeichen.',
      'Fehlt noch etwas, gibt es auf der Personenkarte „Per WhatsApp erinnern“: WhatsApp öffnet sich mit fertigem Text, was noch fehlt. Fehlt nach 7 Tagen noch etwas, erinnert dich die App.',
      'WhatsApp-Community erst, wenn alle Unterlagen da sind und alles an den Bezirk weitergeleitet ist – auch in der Volo-App.',
      'Testpersonen lassen sich mit einem Tipp löschen – hier, in der Volo-App und samt Foto (6 Sekunden „Rückgängig“).'] },
    { v: '0.2.0', datum: '2026-12-12', punkte: [
      'Neu ausgerichtet: eine Liste „Meine Leute“, eine Personenkarte mit 5 Schritten – Formulare, Unterlagen, Schnupperdienste, An den Bezirk, WhatsApp-Community.',
      'Personen aus dem Erstgespräch am Tablet kommen von selbst – mit Profilfoto. Fehlt das Foto, machst du es mit der Handy-Kamera.',
      'Unterlagen: eine Zeile pro Dokument, antippen = heute da. Nochmal antippen: Datum ändern oder entfernen.',
      'Schnupperdienste: Datum, Tag oder Nacht – die Zeit wird vorgeschlagen (Nacht vor Samstag, Sonntag oder Feiertag bis 08 Uhr). Höchstens 2, bis alle Unterlagen da sind.',
      'An den Bezirk: Sind alle Unterlagen da, fragt die App „Schon an den Bezirk geschickt?“ und erinnert dich am Tag danach, dann alle 3 Tage.',
      'WhatsApp-Community: aufnehmen und abhaken – damit ist die Person übergeben. Praktikanten sind dann in der Volo-App „In Ausbildung“.',
      'Kein Interesse mehr: Grund wie in der Volo-App. Die Volo-App fragt dann, ob sie dort auch ausscheiden – und umgekehrt.',
      'Person von Hand anlegen nur mit Grund („Warum nicht über die Tablet-App?“). Der Grund steht auf der Personenkarte.'] },
    { v: '0.1.0', datum: '2026-12-02', punkte: ['Erste Version (nie in Betrieb genommen).'] },
  ];
  const NEU_IN_VERSION = VERSIONEN[0].punkte;
  const LS = { server: 'fwko.server', stand: 'fwko.stand', voll: 'fwko.voll', queue: 'fwko.queue', auth: 'fwko.auth', pin: 'fwko.pin', schrift: 'fwko.schrift', version: 'fwko.version', sync: 'fwko.sync', fehler: 'fwko.fehler', test: 'fwko.test', filter: 'fwko.filter' };
  const SCHLUESSEL = {};
  const WOCHENTAG = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
  const GRUENDE = ['Kein Interesse', 'Zeitmangel', 'Umzug', 'Sonstiges'];
  const GRUENDE_HAND = ['Tablet war nicht verfügbar', 'Erstgespräch außerhalb der Ortsstelle', 'Nachtrag: vor Start der App aufgenommen', 'Sonstiges'];
  const STATUS = { aufnahme: 'In Aufnahme', weiter: 'Weitergeleitet', uebergeben: 'Übergeben', beendet: 'Beendet' };
  const DATUM_FELDER = ['Erstgespraech_am', 'Manuell_am', 'Weitergeleitet_am', 'Community_am', 'Ende_am', 'Erledigt_am', 'Datum', 'Foto_am', 'Erinnert_am', 'Angekuendigt_am', 'Steckbrief_am'];
  const $app = document.getElementById('app');
  const S = {
    server: null, daten: null, idx: null, queue: [], fehlerOps: [], auth: null, online: navigator.onLine,
    syncing: false, letzterSync: null, syncFehler: '', entsperrt: false, modal: null, toastText: '',
    pinEingabe: '', pinErst: '', pinFehler: 0, einladung: '', filter: 'offen', form: null, fotos: {}, gross: {}, testWeg: {}, sb: {}, anlSuche: '',
  };
  const TOAST_HINWEIS = /^(Es gibt schon|Telefonnummer|Bei „Anderes|Den Namen|Nicht möglich|Keine |Kein |Bitte |Falsche|Die PINs|Höchstens|Dafür braucht|Für |Deine Rolle|Dieses Gerät|Dieses Handy|Speicher|Das Foto|Zu viele|Mindestens|Ungültig|Das darf)/;


  // ── Hilfsfunktionen ──────────────────────────────────────────
  function esc(v) {
    return String(v === null || v === undefined ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function lade(k, std) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : std; } catch (e) { return std; } }
  function speichere(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { toast('Speicher am Gerät voll oder gesperrt.'); } }
  function pad(n) { return String(n).padStart(2, '0'); }
  function isoDatum(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function heute() { return isoDatum(new Date()); }
  function jetztIso() { const d = new Date(); return isoDatum(d) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds()); }
  function alsDatum(s) { const m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  function addTage(s, n) { const d = alsDatum(s); if (!d) return ''; d.setDate(d.getDate() + n); return isoDatum(d); }
  function tageBis(s) { const d = alsDatum(s); if (!d) return null; return Math.round((d - alsDatum(heute())) / 86400000); }
  function kurz(s) { const d = alsDatum(s); return d ? pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + '.' : ''; }
  function lang(s) { const d = alsDatum(s); return d ? pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + '.' + d.getFullYear() : ''; }
  function wochentag(s) { const d = alsDatum(s); return d ? WOCHENTAG[d.getDay()] : ''; }
  function zeitstempel(s) { const m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/); return m ? m[3] + '.' + m[2] + '.' + m[1] + (m[4] ? ' ' + m[4] + ':' + m[5] : '') : ''; }
  function uid(p) { return p + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  async function sha256(text) {
    try {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
      return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
    } catch (e) {
      let h = 0; for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) | 0; return 'x' + h;
    }
  }
  // ── Telefonnummern: Flagge + Vorwahl, Nummer je Land gruppiert ──
  const LAENDER = [['AT', 'Österreich', '43', '664 123 45 67'], ['DE', 'Deutschland', '49', '151 2345 6789'], ['CH', 'Schweiz', '41', '79 123 45 67'], ['IT', 'Italien', '39', '333 123 4567'],
    ['SI', 'Slowenien', '386', '31 123 456'], ['HR', 'Kroatien', '385', '91 123 4567'], ['HU', 'Ungarn', '36', '30 123 4567'], ['SK', 'Slowakei', '421', '901 123 456'], ['CZ', 'Tschechien', '420', '601 123 456']];
  function flagge(k) { return k === 'XX' ? '🌐' : String.fromCodePoint.apply(null, k.split('').map((c) => 0x1F1E6 + c.charCodeAt(0) - 65)); }
  function gruppiert(d, teile) { const o = []; let i = 0; teile.forEach((n) => { if (i < d.length) { o.push(d.slice(i, i + n)); i += n; } }); if (i < d.length) o.push(d.slice(i)); return o.join(' '); }
  // National ohne führende 0 → Gruppen nach Landesbrauch
  function telGruppen(k, d) {
    if (k === 'AT') { const v = d.charAt(0) === '1' ? 1 : /^(6[5-9]\d|316|512|662|732|463)/.test(d) ? 3 : 4; const r = d.slice(v); return (d.slice(0, v) + ' ' + (r.length === 7 ? gruppiert(r, [3, 2, 2]) : gruppiert(r, [3, 3, 3]))).trim(); }
    if (k === 'DE') { const v = /^1[5-7]/.test(d) ? 3 : /^(30|40|69|89)/.test(d) ? 2 : 4; return (d.slice(0, v) + ' ' + gruppiert(d.slice(v), [4, 4])).trim(); }
    if (k === 'CH') return gruppiert(d, [2, 3, 2, 2]);
    if (k === 'IT') return gruppiert(d, [3, 3, 4]);
    if (k === 'SI') return gruppiert(d, [2, 3, 3]);
    if (k === 'HR' || k === 'HU') return gruppiert(d, [2, 3, 4]);
    if (k === 'XX') return gruppiert(d, [3, 3, 3, 3]);
    return gruppiert(d, [3, 3, 3]);
  }
  function telNational(k, eingabe) { let d = String(eingabe || '').replace(/[^0-9]/g, ''); if (k !== 'IT' && k !== 'XX') d = d.replace(/^0+/, ''); return d; }
  // Gespeicherten Wert zerlegen: { land, nr (gruppiert, ohne Vorwahl) }
  function telZerlegen(t) {
    const z = String(t || '').trim().replace(/[^0-9+]/g, '').replace(/^00/, '+');
    if (!z) return { land: 'AT', nr: '' };
    if (z.charAt(0) === '+') {
      const d = z.slice(1);
      const l = LAENDER.filter((x) => d.indexOf(x[2]) === 0).sort((a, b) => b[2].length - a[2].length)[0];
      if (!l) return { land: 'XX', nr: '+' + d };
      return { land: l[0], nr: telGruppen(l[0], telNational(l[0], d.slice(l[2].length))) };
    }
    return { land: 'AT', nr: telGruppen('AT', telNational('AT', z)) };
  }
  // Ergebnis: { ok, wert, fehler }
  function telFormat(land, eingabe) {
    const roh = String(eingabe || '').trim();
    if (!roh) return { ok: true, wert: '' };
    if (/^(\+|00)/.test(roh.replace(/\s/g, ''))) { const t = telZerlegen(roh); if (t.land !== 'XX') { land = t.land; eingabe = t.nr; } else { const d = roh.replace(/[^0-9]/g, '').replace(/^00/, ''); return d.length >= 7 && d.length <= 15 ? { ok: true, wert: '+' + roh.replace(/^\s*(\+|00)\s*/, '').replace(/[^0-9 ]/g, '').replace(/\s+/g, ' ').trim() } : { ok: false, fehler: 'Telefonnummer ungültig – bitte prüfen.' }; } }
    if (land === 'XX') return { ok: false, fehler: 'Bei „Anderes Land“ bitte die Nummer mit + und Ländervorwahl eingeben.' };
    const l = LAENDER.find((x) => x[0] === land) || LAENDER[0];
    const d = telNational(l[0], eingabe);
    if (d.length < 5 || d.length > 13) return { ok: false, fehler: 'Telefonnummer ungültig – bitte prüfen (zu ' + (d.length < 5 ? 'kurz' : 'lang') + ').' };
    return { ok: true, wert: '+' + l[2] + ' ' + telGruppen(l[0], d) };
  }
  function telLandKnopf(k) { const l = LAENDER.find((x) => x[0] === k); return '<span class="tel-flagge" aria-hidden="true">' + flagge(k) + '</span><span class="tel-vw">' + (l ? '+' + l[2] : '+…') + '</span><span class="tel-pfeil" aria-hidden="true">▾</span>'; }
  function telefonFeld(wert) {
    const t = telZerlegen(wert), l = LAENDER.find((x) => x[0] === t.land);
    return '<div class="feld">Telefon<div class="tel-zeile"><input type="hidden" name="Tel_Land" id="tel-land" value="' + t.land + '">' +
      '<button type="button" class="tel-land" data-act="tel-land-auf" aria-label="Land wählen" aria-haspopup="listbox">' + telLandKnopf(t.land) + '</button>' +
      '<input name="Telefon" id="tel-nr" type="tel" inputmode="tel" value="' + esc(t.nr) + '" placeholder="' + esc(l ? l[3] : '+48 123 456 789') + '" autocomplete="off">' +
      '<div class="tel-liste" id="tel-liste" role="listbox" hidden>' + LAENDER.map((x) => '<button type="button" role="option" data-act="tel-land" data-k="' + x[0] + '"><span class="tel-flagge">' + flagge(x[0]) + '</span><span class="tel-vw">+' + x[2] + '</span><span class="klein">' + esc(x[1]) + '</span></button>').join('') +
      '<button type="button" role="option" data-act="tel-land" data-k="XX"><span class="tel-flagge">' + flagge('XX') + '</span><span>Anderes Land (mit + eingeben)</span></button></div></div>' +
      '<div class="klein" id="tel-vorschau">' + esc(telVorschau(t.land, t.nr)) + '</div></div>';
  }
  function telVorschau(land, nr) { if (!String(nr || '').trim()) return ''; const r = telFormat(land, nr); return r.ok ? 'Wird gespeichert als ' + r.wert : r.fehler; }
  function telefonWa(t) {
    let n = String(t || '').replace(/[^0-9+]/g, '');
    if (!n) return '';
    if (n.startsWith('+')) n = n.slice(1);
    else if (n.startsWith('00')) n = n.slice(2);
    else if (n.startsWith('0')) n = '43' + n.slice(1);
    return n;
  }
  let toastTimer = null;
  function toast(text, knopf, fn, art) {
    S.toastText = text;
    let el = document.querySelector('.toast');
    if (!el) { el = document.createElement('div'); el.setAttribute('role', 'status'); document.body.appendChild(el); }
    // Einheitliche Arten: Bestätigung (hell), Hinweis/Fehler (gelb), mit Aktion (hell + Knopf)
    if (!art) art = knopf ? 'aktion' : TOAST_HINWEIS.test(text) ? 'hinweis' : 'dezent';
    el.className = 'toast t-' + art;
    el.textContent = text;
    if (knopf && fn) {
      const b = document.createElement('button');
      b.className = 'toast-knopf'; b.textContent = knopf;
      b.addEventListener('click', () => { el.remove(); fn(); });
      el.appendChild(b);
    }
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.remove(); }, knopf ? 6500 : art === 'hinweis' ? 4500 : 2200);
  }

  // ── Icons ────────────────────────────────────────────────────
  const ICON = {
    haken: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/></svg>',
    menue: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    zurueck: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    plus: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    wa: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#1D6B34" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1.3-3.9A8 8 0 1 1 8 19z"/><path d="M9.5 9.5c.3 1.8 2.2 3.8 4 4.2l1-1 1.8.8"/></svg>',
    tel: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#1F4E8C" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
    schloss: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    stift: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#555" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
    // seit 0.5.0: Leiste unten, Suche, Teilen
    leute: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><circle cx="17" cy="9" r="2.6"/><path d="M16.5 14.3c2.4.2 4.2 1.8 5 4.7"/></svg>',
    lupe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
    teilen: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.3 10.8l7.4-4.4M8.3 13.2l7.4 4.4"/></svg>',
  };

  // ── Daten: Server-Stand + Warteschlange (wie Volo-App) ─────
  function leer() { return { Freiwillige: [], Dokumente: [], Erledigungen: [], Schnupperdienste: [], Einstellungen: [], Nutzer: [], Protokoll: [] }; }
  function schluessel(blatt) { return SCHLUESSEL[blatt] || ['ID']; }
  function passt(blatt, a, b) { return schluessel(blatt).every((k) => String(a[k]) === String(b[k])); }
  function anwenden(daten, op) {
    const liste = daten[op.blatt] || (daten[op.blatt] = []);
    if (op.typ === 'upsert') {
      const i = liste.findIndex((r) => passt(op.blatt, r, op.row));
      if (i >= 0) liste[i] = Object.assign({}, liste[i], op.row, { _wartet: true });
      else liste.push(Object.assign({ Angelegt_am: op.ts, Angelegt_von: S.auth ? S.auth.ich.Name : '' }, op.row, { _wartet: true }));
    } else if (op.typ === 'delete') {
      const i = liste.findIndex((r) => passt(op.blatt, r, op.row));
      if (i >= 0) liste.splice(i, 1);
    }
  }

  // Reine Datumsfelder immer als JJJJ-MM-TT (ältere Einträge können eine Uhrzeit mitbringen). Einmal beim Empfang.
  function normalisieren(d) {
    if (!d) return d;
    Object.keys(d).forEach((k) => (d[k] || []).forEach((r) => DATUM_FELDER.forEach((f) => { if (typeof r[f] === 'string' && r[f].length > 10 && /^\d{4}-\d{2}-\d{2}T/.test(r[f])) r[f] = r[f].slice(0, 10); })));
    return d;
  }
  function aendern(blatt, row, typ) { return aendernMehrere([[blatt, row, typ]]); }
  // Mehrere Änderungen auf einmal – nur einmal neu berechnen. Jede Änderung trägt mit, welchen Wert das Handy vorher kannte (alt):
  // Die Schnittstelle erkennt so Konflikte je Feld.
  function aendernMehrere(liste) {
    if (liste.some((x) => !darfBlatt(x[0]))) { toast('Das darf deine Rolle nicht ändern.'); return false; }
    const zuletzt = {};
    liste.forEach(([blatt, row, typ]) => {
      const op = { opId: uid('op'), typ: typ || 'upsert', blatt: blatt, row: row, ts: jetztIso() };
      if (op.typ === 'upsert' && S.daten) {
        const k = blatt + '|' + schluessel(blatt).map((x) => row[x]).join('|');
        const vorher = zuletzt[k] || (S.daten[blatt] || []).find((r) => passt(blatt, r, row));
        if (vorher) {
          op.alt = {};
          Object.keys(row).forEach((f) => { if (schluessel(blatt).indexOf(f) < 0 && f.charAt(0) !== '_') op.alt[f] = vorher[f] === undefined || vorher[f] === null ? '' : vorher[f]; });
        }
        zuletzt[k] = Object.assign({}, vorher || {}, row);
      }
      S.queue.push(op);
    });
    speichere(LS.queue, S.queue);
    aufbauen();
    abgleichBald();
    return true;
  }
  // Rückfrage im App-Stil statt Handy-Dialog. Der Knopf heißt wie die Aktion in der Frage („… löschen?“ → „Löschen“).
  function frage(text, knopf) {
    return new Promise((fertig) => {
      const verben = [['endgültig löschen', 'Löschen', 1], ['löschen', 'Löschen', 1], ['entfernen', 'Entfernen', 1], ['sperren', 'Sperren', 1], ['abmelden', 'Abmelden', 1], ['zurücksetzen', 'Zurücksetzen', 0], ['zurücknehmen', 'Zurücknehmen', 0], ['aufnehmen', 'Aufnehmen', 0], ['markieren', 'Markieren', 0]];
      const kopfText = String(text).split('\n')[0];
      const v = verben.find((x) => kopfText.indexOf(x[0] + '?') >= 0 || kopfText.indexOf(x[0] + ' ') >= 0 && kopfText.indexOf('?') > kopfText.indexOf(x[0]));
      const ja = knopf || (v ? v[1] : 'Ja'); const gefahr = v ? v[2] : 0;
      const absaetze = String(text).split(/\n\n+/);
      const box = document.createElement('div'); box.className = 'frage-ueberlagerung'; box.setAttribute('role', 'alertdialog'); box.setAttribute('aria-modal', 'true');
      box.innerHTML = '<div class="frage-fenster"><div class="frage-text">' + absaetze.map((a, i) => '<p' + (i ? ' class="frage-zusatz' + (/^Achtung/.test(a) ? ' achtung' : '') + '"' : '') + '>' + esc(a).replace(/\n/g, '<br>') + '</p>').join('') + '</div>' +
        '<div class="frage-knoepfe"><button type="button" class="knopf" data-f="nein">Abbrechen</button><button type="button" class="knopf ' + (gefahr ? 'gefahr-voll' : 'haupt') + '" data-f="ja">' + esc(ja) + '</button></div></div>';
      const zu = (ok) => { box.remove(); document.removeEventListener('keydown', taste, true); S.klickSperre = Date.now() + 300; fertig(ok); };
      const taste = (e) => { if (e.key === 'Escape') { e.preventDefault(); zu(false); } };
      box.addEventListener('click', (e) => { e.stopPropagation(); const b = e.target.closest('[data-f]'); if (b) zu(b.dataset.f === 'ja'); else if (e.target === box) zu(false); });
      document.addEventListener('keydown', taste, true);
      document.body.appendChild(box); box.querySelector('[data-f="nein"]').focus();
    });
  }

  // ── Schnittstelle und Abgleich (wie Volo-App 0.20.0) ──────
  function apiUrl() { return (window.FWKO_CONFIG && window.FWKO_CONFIG.apiUrl) || ''; }
  const warte = (ms) => new Promise((f) => setTimeout(f, ms));
  // Ist die Schnittstelle gerade belegt oder kurz weg: bis zu 3-mal still nachversuchen.
  async function apiGeduldig(body) {
    for (let i = 0; ; i++) {
      let r;
      try { r = await api(body); } catch (e) { if (i >= 2) throw e; await warte(1500 + i * 1000); continue; }
      if (r && r.fehler === 'beschaeftigt' && i < 3) { await warte(1200 + Math.random() * 1800 + i * 800); continue; }
      return r;
    }
  }
  async function api(body) {
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const t = setTimeout(() => ctrl && ctrl.abort(), 45000);
    try {
      const r = await fetch(apiUrl(), { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body), signal: ctrl ? ctrl.signal : undefined });
      return await r.json();
    } finally {
      clearTimeout(t);
    }
  }

  let abgleichTimer = null;
  function abgleichBald() { clearTimeout(abgleichTimer); abgleichTimer = setTimeout(abgleich, 1200); }
  // Neu zeichnen, ohne ein offenes Formular oder eine laufende Eingabe zu zerstören
  function sanftRendern() {
    const a = document.activeElement;
    if (S.modal || (a && ['INPUT', 'TEXTAREA', 'SELECT'].indexOf(a.tagName) >= 0)) { renderStatus(); return; }
    render();
  }

  // Antwort der Schnittstelle übernehmen. Liefert true, wenn sich Daten geändert haben.
  function protokollAb() { const p = S.server && S.server.Protokoll; return p && p.length && p[0].Zeitpunkt ? String(p[0].Zeitpunkt) : ''; }
  function datenUebernehmen(s) {
    if (s.ich && JSON.stringify(s.ich) !== JSON.stringify(S.auth.ich)) { S.auth.ich = s.ich; speichere(LS.auth, S.auth); }
    S.letzterSync = jetztIso();
    speichere(LS.sync, S.letzterSync);
    if (s.unveraendert || !s.daten) return false;
    const d = normalisieren(s.daten);
    if (s.protokollTeil && S.server && S.server.Protokoll) {
      // nur neue Protokoll-Einträge bekommen: vorne anfügen, doppelte weglassen, höchstens 600
      const kenn = (e) => [e.Zeitpunkt, e.Nutzer, e.Aktion, e.Blatt, e.Datensatz_ID, e.Feld, e.Alt, e.Neu].join('\u0001');
      const neu = d.Protokoll || [], da = {};
      neu.forEach((e) => { da[kenn(e)] = 1; });
      d.Protokoll = neu.concat(S.server.Protokoll.filter((e) => !da[kenn(e)])).slice(0, 600);
    }
    S.server = d;
    S.stand = s.stand || '';
    speichere(LS.server, S.server);
    speichere(LS.stand, S.stand);
    return true;
  }
  let besetzt = 0;
  async function abgleich() {
    if (S.syncing) { S.nochmal = true; return; }
    if (!S.auth || !apiUrl()) return;
    S.syncing = true; S.nochmal = false; renderStatus();
    let neu = false;
    const fehlerVorher = S.syncFehler, queueVorher = S.queue.length;
    try {
      // Alle 10 Minuten einmal komplett frisch (ohne Zwischenspeicher der Schnittstelle), sonst nur mit dem bekannten Stand
      const frisch = !S.stand || !S.vollAm || Date.now() - S.vollAm > 10 * 60000;
      const basis = () => ({ key: S.auth.key, stand: frisch ? '' : S.stand, frisch: frisch, protokollAb: frisch ? '' : protokollAb() });
      let geladen = false;
      while (S.queue.length) {
        const paket = S.queue.slice(0, 25);
        const letzte = S.queue.length <= paket.length;
        const res = await api(Object.assign(basis(), { action: 'ops', ops: paket, mitDaten: letzte }));
        if (!res.ok) { pruefeAnmeldung(res); throw new Error(res.fehler || 'Abgleich fehlgeschlagen'); }
        const erledigt = {};
        (res.ergebnisse || []).forEach((e) => {
          erledigt[e.opId] = true;
          if (!e.ok) {
            const op = paket.find((o) => o.opId === e.opId);
            S.fehlerOps.push({ zeit: jetztIso(), fehler: e.fehler, blatt: op && op.blatt, row: op && op.row });
          } else if (e.konflikt) {
            toast('Jemand anderer hat das inzwischen geändert – der neuere Wert bleibt.');
          }
        });
        S.queue = S.queue.filter((o) => !erledigt[o.opId]);
        speichere(LS.queue, S.queue);
        speichere(LS.fehler, S.fehlerOps.slice(-30));
        // die letzte Sendung bringt die neuen Daten gleich mit
        if (letzte && res.stand) { if (datenUebernehmen(res)) neu = true; geladen = true; }
        if (!Object.keys(erledigt).length) break;
      }
      if (!geladen) {
        const s = await api(Object.assign(basis(), { action: 'sync' }));
        if (!s.ok) { pruefeAnmeldung(s); throw new Error(s.fehler || 'Laden fehlgeschlagen'); }
        if (datenUebernehmen(s)) neu = true;
      }
      if (frisch) { S.vollAm = Date.now(); speichere(LS.voll, S.vollAm); }
      S.online = true; S.syncFehler = ''; besetzt = 0;
      if (neu || S.queue.length !== queueVorher) aufbauen();
      if (neu) { metaSpeichern(); }
      setTimeout(fotosLaden, 0);
    } catch (e) {
      if (String(e && e.message) === 'beschaeftigt' && besetzt < 3) {
        // Schnittstelle gerade belegt (mehrere gleichzeitig): still gleich nochmal, Änderungen bleiben am Handy
        besetzt++; S.syncFehler = '';
        setTimeout(abgleich, 1500 + Math.random() * 2500);
      } else {
        S.online = navigator.onLine && !/fetch|network|abort/i.test(String(e && e.message));
        S.syncFehler = S.online ? (String(e && e.message) === 'beschaeftigt' ? 'Gerade viel los – versuche es gleich nochmal.' : String(e.message || e)) : '';
      }
    } finally {
      S.syncing = false;
      // nur neu zeichnen, wenn sich etwas geändert hat (sonst springt nichts beim Lesen)
      if (neu || S.queue.length !== queueVorher || S.syncFehler !== fehlerVorher) sanftRendern(); else renderStatus();
      const noch = S.nochmal; S.nochmal = false;
      if (noch && S.queue.length && !S.syncFehler && S.online) setTimeout(abgleich, 200);
    }
  }
  function pruefeAnmeldung(res) {
    if (res && res.fehler === 'nicht_angemeldet') {
      toast('Dieses Gerät ist nicht mehr freigeschaltet. Bitte neue Einladung anfordern.');
      abmelden(true);
    }
  }
  async function abmelden(still) {
    if (!still && !(await frage('Dieses Gerät abmelden? Noch nicht abgeglichene Änderungen gehen verloren.'))) return;
    try { pushAus(true); caches.delete('fwko-meta'); } catch (e) { /* egal */ }
    Object.values(LS).forEach((k) => { if (k !== LS.schrift) localStorage.removeItem(k); });
    localStorage.removeItem('fwko.fotos');
    sessionStorage.clear();
    location.hash = '';
    location.reload();
  }

  // ── Push-Benachrichtigungen ────────────────────────────────
  const istIos = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const istInstalliert = () => (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  function pushMoeglich() { return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window; }
  async function pushStatus() {
    S.push = S.push || {};
    if (!pushMoeglich()) { S.push.geprueft = true; return; }
    try {
      const reg = await navigator.serviceWorker.getRegistration();
      const sub = reg && (await reg.pushManager.getSubscription());
      S.push.an = !!sub && Notification.permission === 'granted';
    } catch (e) { S.push.an = false; }
    S.push.geprueft = true;
  }
  function pushKarte() {
    const P = S.push || {};
    if (!P.geprueft) { pushStatus().then(() => { if (route()[0] === 'geraet' && !S.modal) render(); }); return '<div class="karte"><div class="klein">Wird geprüft …</div></div>'; }
    const uhr = einstellung('Erinnerung_Uhrzeit', '07:00');
    if (!pushMoeglich()) {
      return '<div class="karte"><div class="fett">Auf diesem Gerät nicht verfügbar</div><div class="klein">' + (istIos() && !istInstalliert()
        ? 'Auf dem iPhone gehen Benachrichtigungen nur, wenn die App installiert ist: in Safari auf Teilen → „Zum Home-Bildschirm“, dann die App von dort öffnen.'
        : 'Dieser Browser unterstützt keine Benachrichtigungen. Am besten die App über Chrome (Android) oder Safari (iPhone) installieren.') + '</div></div>';
    }
    if (Notification.permission === 'denied') return '<div class="karte"><div class="fett">Blockiert</div><div class="klein">Benachrichtigungen wurden für diese App abgelehnt. Erlauben kannst du sie in den Einstellungen des Handys bei dieser App (bzw. in Chrome bei der Website).</div></div>';
    if (P.an) {
      return '<div class="karte gruen"><div class="fett">Eingeschaltet</div><div class="klein" style="color:#1D4F2A">Neue Personen aus dem Erstgespräch kommen sofort, Erinnerungen um ' + esc(uhr) + ' Uhr, wenn etwas ansteht.</div>' +
        '<div class="knopfreihe"><button class="knopf" data-act="push-test"' + (P.arbeitet ? ' disabled' : '') + '>Test senden</button><button class="knopf" data-act="push-aus"' + (P.arbeitet ? ' disabled' : '') + '>Ausschalten</button></div></div>';
    }
    return '<div class="karte"><div class="fett">Ausgeschaltet</div><div class="klein">Einschalten, damit dich die App sofort über neue Personen aus dem Erstgespräch informiert und an Weiterleiten und Schnupperdienste erinnert. Gilt nur für dieses Gerät.</div>' +
      '<button class="knopf haupt" data-act="push-ein"' + (P.arbeitet ? ' disabled' : '') + '>' + (P.arbeitet ? 'Wird eingerichtet …' : 'Benachrichtigungen einschalten') + '</button></div>';
  }
  function b64zuBytes(s2) { const b = atob(s2.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s2.length + 3) % 4)); const o = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) o[i] = b.charCodeAt(i); return o; }
  // Der Service Worker braucht Adresse und Geräteschlüssel, um den Text einer Benachrichtigung abzuholen
  function metaSpeichern() {
    try {
      if (!S.auth || !('caches' in window)) return;
      caches.open('fwko-meta').then((c) => c.put(new URL('__fwko_meta', document.baseURI).href, new Response(JSON.stringify({ apiUrl: apiUrl(), key: S.auth.key }), { headers: { 'Content-Type': 'application/json' } })));
    } catch (e) { /* ohne Push nicht nötig */ }
  }
  async function pushEin() {
    S.push = S.push || {}; S.push.arbeitet = true; render();
    try {
      if (!navigator.onLine) throw new Error('Dafür braucht es Internet.');
      const erlaubnis = await Notification.requestPermission();
      if (erlaubnis !== 'granted') throw new Error(erlaubnis === 'denied' ? 'Benachrichtigungen wurden abgelehnt.' : 'Keine Erlaubnis erteilt.');
      const reg = await navigator.serviceWorker.ready;
      const k = await api({ action: 'push_schluessel', key: S.auth.key });
      if (!k.ok) throw new Error(k.fehler || 'Schlüssel fehlt');
      let sub = await reg.pushManager.getSubscription();
      if (sub) await sub.unsubscribe();
      sub = await Promise.race([
        reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64zuBytes(k.key) }),
        new Promise((_, nein) => setTimeout(() => nein(new Error('Der Push-Dienst des Handys antwortet nicht. Bitte später erneut versuchen.')), 20000)),
      ]);
      const r = await api({ action: 'push_anmelden', key: S.auth.key, abo: sub.toJSON(), geraet: (istIos() ? 'iPhone' : /Android/.test(navigator.userAgent) ? 'Android' : 'Browser') });
      if (!r.ok) throw new Error(r.fehler);
      metaSpeichern();
      S.push.an = true;
      toast('Benachrichtigungen sind eingeschaltet.');
    } catch (e) {
      toast('Nicht möglich: ' + (e.message || e));
    } finally {
      S.push.arbeitet = false; render();
    }
  }
  async function pushAus(still) {
    try {
      const reg = await navigator.serviceWorker.getRegistration();
      const sub = reg && (await reg.pushManager.getSubscription());
      if (sub) { if (S.auth) api({ action: 'push_abmelden', key: S.auth.key, endpoint: sub.endpoint }).catch(() => {}); await sub.unsubscribe(); }
    } catch (e) { /* nichts */ }
    S.push = { geprueft: true, an: false };
    if (!still) { toast('Benachrichtigungen ausgeschaltet.'); render(); }
  }

  function aufbauen() {
    const basis = S.server || leer();
    const d = {};
    Object.keys(basis).forEach((k) => { d[k] = basis[k] || []; });
    Object.keys(leer()).forEach((k) => { if (!d[k]) d[k] = []; });
    const kopiert = {};
    S.queue.forEach((op) => { if (!kopiert[op.blatt]) { d[op.blatt] = (d[op.blatt] || []).slice(); kopiert[op.blatt] = true; } anwenden(d, op); });
    S.daten = d;
    const idx = { f: {}, erl: {}, dienst: {}, nutzer: {} };
    d.Freiwillige.forEach((f) => { idx.f[f.ID] = f; });
    d.Erledigungen.forEach((e) => { if (e.Erledigt_am) idx.erl[e.Freiwilliger_ID + '|' + e.Dokument_ID] = e; });
    d.Schnupperdienste.forEach((s) => { if (s.Datum) idx.dienst[s.Freiwilliger_ID + '|' + s.Nr] = s; });
    d.Nutzer.forEach((n) => { idx.nutzer[n.ID] = n; });
    S.idx = idx;
  }

  // Rollen: Admin (alles, dazu Team, Verbindungen, Testmodus) und FWKO (alles zu Personen). Die Schnittstelle prüft dasselbe.
  const ROLLEN = [['Admin', 'Alles, dazu Team, Verbindungen und Testmodus'], ['FWKO', 'Freiwilligenkoordination: alles zu Personen eintragen']];
  const RECHTE = { Admin: '*', FWKO: '*' };
  function darfBlatt(b) { const r = S.auth && RECHTE[S.auth.ich.Rolle]; return r === '*' || (!!r && r.indexOf(b) >= 0); }
  function istAdmin() { return !!(S.auth && S.auth.ich.Rolle === 'Admin'); }

  // ── Fachlogik ────────────────────────────────────────────────
  const D = () => S.daten;
  const fw = (id) => S.idx.f[id];
  function name(f) { return (f.Vorname || '') + ' ' + (f.Nachname || ''); }
  function einstellung(k, std) { const e = D().Einstellungen.find((x) => x.Schluessel === k); return e && e.Wert !== '' ? String(e.Wert) : std; }
  function testmodus() { return istAdmin() && lade(LS.test, false) === true; }
  function sichtbar(f) { return (f.Test !== 'ja' || testmodus()) && !S.testWeg[f.ID]; }
  function json(v) { try { const o = JSON.parse(String(v || '')); return o && typeof o === 'object' ? o : null; } catch (e) { return null; } }
  function langTag(s) { return s ? wochentag(s) + ' ' + kurz(s) : ''; }
  // Welche Unterlagen gehören zu dieser Person? Von Hand angelegt: auch die 4 Formulare; Foto nur ohne Tablet-Foto.
  function pflicht(f) {
    return D().Dokumente.filter((d) => String(d.Aktiv) !== 'nein' && (d.Nur_manuell !== 'ja' || f.Quelle === 'von Hand') && (d.Nur_ohne_Tablet_Foto !== 'ja' || f.Foto_Tablet !== 'ja'))
      .sort((a, b) => (Number(a.Reihenfolge) || 0) - (Number(b.Reihenfolge) || 0));
  }
  function erl(f, d) { return S.idx.erl[f.ID + '|' + d.ID]; }
  function fehlt(f) { return pflicht(f).filter((d) => !erl(f, d)); }
  function alleDaSeit(f) { const l = pflicht(f); if (l.some((d) => !erl(f, d))) return ''; return l.length ? l.map((d) => String(erl(f, d).Erledigt_am).slice(0, 10)).sort().pop() : String(f.Erstgespraech_am || '').slice(0, 10); }
  function dienst(f, nr) { return S.idx.dienst[f.ID + '|' + nr]; }
  function fotoDoku(f) { return pflicht(f).find((d) => d.Nur_ohne_Tablet_Foto === 'ja'); }
  function statusInfo(f) {
    const fe = fehlt(f), n = pflicht(f).length;
    if (f.Status === STATUS.beendet) return { t: 'Kein Interesse mehr', k: 'Beendet', cls: 'st-grau', grp: 'fertig', ord: 9 };
    if (f.Community_am && steckbriefOffen(f)) return { t: 'In Community · Steckbrief offen', k: 'Steckbrief', cls: 'st-lila', grp: 'offen', ord: 3 };
    if (f.Status === STATUS.uebergeben || f.Community_am) return { t: 'Abgeschlossen', k: 'Fertig', cls: 'st-grau', grp: 'fertig', ord: 8 };
    if (f.Weitergeleitet_am) return { t: 'Weitergeleitet · Community offen', k: 'Community', cls: 'st-blau', grp: 'offen', ord: 2 };
    if (!fe.length) return { t: 'Alles da · weiterleiten', k: 'Alles da', cls: 'st-gruen', grp: 'offen', ord: 0 };
    return { t: 'Unterlagen ' + (n - fe.length) + ' von ' + n, k: (n - fe.length) + ' von ' + n, cls: 'st-gelb', grp: 'offen', ord: 1 };
  }
  function tageSeit(s) { const t = tageBis(s); return t === null ? 0 : -t; }
  function tageText(n) { return n === 1 ? '1 Tag' : n + ' Tagen'; }
  function naechsteErinnerung(seit) { let r = addTage(seit, 1); while (r < heute()) r = addTage(r, 3); return r === heute() ? 'heute' : langTag(r); }
  function infoZeile(f) {
    const fe = fehlt(f);
    let info;
    if (f.Status === STATUS.beendet) info = 'Beendet am ' + kurz(f.Ende_am) + (f.Ende_Grund ? ' · ' + f.Ende_Grund : '');
    else if (f.Community_am && steckbriefOffen(f)) info = 'In Community am ' + kurz(f.Community_am) + ' · Steckbrief in die Gruppe schicken';
    else if (f.Status === STATUS.uebergeben || f.Community_am) info = 'Übergeben am ' + kurz(f.Steckbrief_am > f.Community_am ? f.Steckbrief_am : f.Community_am);
    else if (f.Weitergeleitet_am) info = 'Weitergeleitet am ' + kurz(f.Weitergeleitet_am);
    else if (!fe.length) { const s = alleDaSeit(f); info = 'Alles da seit ' + kurz(s) + ' (' + tageText(tageSeit(s)) + ')'; }
    else info = 'Fehlt: ' + fe.map((d) => d.Name).join(', ') + (f.Erinnert_am ? ' · erinnert am ' + kurz(f.Erinnert_am) : ' · Erstgespräch vor ' + tageText(tageSeit(f.Erstgespraech_am)));
    const nd = [1, 2].map((n) => dienst(f, n)).filter((x) => x && x.Datum >= heute() && !x.Erledigt).sort((a, b) => (a.Datum < b.Datum ? -1 : 1))[0];
    if (nd && !f.Weitergeleitet_am && f.Status !== STATUS.beendet) info += ' · Dienst ' + langTag(nd.Datum);
    if (f.Quelle === 'von Hand' && f.Test !== 'ja') info += ' · von Hand angelegt';
    return info;
  }
  function initialen(f) { return ((f.Vorname || '?').charAt(0) + (f.Nachname || '').charAt(0)).toUpperCase(); }
  function farbe(id) { let h = 0; String(id).split('').forEach((c) => { h = (h * 31 + c.charCodeAt(0)) | 0; }); return ['#7A8FA6', '#8C7A6B', '#6B8C7A', '#8A6F8F', '#A08A5A', '#5F7F95', '#94706A'][Math.abs(h) % 7]; }
  function avatar(f, gross) {
    const b = fotoBild(f);
    const cls = 'avatar' + (gross ? ' gross' : '') + (b ? '' : ' ohne');
    return '<span class="' + cls + '" aria-hidden="true"' + (b ? '' : ' style="--av:' + farbe(f.ID) + '"') + '>' + (b ? '<img alt="" src="data:image/jpeg;base64,' + b + '">' : gross ? 'Foto<br>machen' : esc(initialen(f))) + '</span>';
  }
  function andere(f) { return json(f.Andere_App_beendet); }

  // ── Fotos: nie im Abgleich. Profilbilder bei Bedarf holen und am Handy merken (nur, wenn die Version passt). ──
  function fotoBild(f) { const c = S.fotos[f.ID]; return f.Foto_Version && c && c.v === f.Foto_Version ? c.b64 : ''; }
  function fotosMerken() { try { localStorage.setItem('fwko.fotos', JSON.stringify(S.fotos)); } catch (e) { /* Speicher voll: dann eben ohne */ } }
  let fotoLaeuft = false;
  const fotoVersucht = {};
  async function fotosLaden() {
    if (fotoLaeuft || !S.auth || !S.daten || !navigator.onLine) return;
    // Gemerkte Bilder verwerfen, die es nicht mehr gibt (Person beendet → Foto gelöscht)
    let weg = false;
    Object.keys(S.fotos).forEach((id) => { const f = fw(id); if (!f || !f.Foto_Version) { delete S.fotos[id]; weg = true; } });
    if (weg) fotosMerken();
    const fehlen = D().Freiwillige.filter((f) => f.Foto_Version && sichtbar(f) && !(S.fotos[f.ID] && S.fotos[f.ID].v === f.Foto_Version) && fotoVersucht[f.ID] !== f.Foto_Version).map((f) => f.ID).slice(0, 40);
    if (!fehlen.length) return;
    fotoLaeuft = true;
    fehlen.forEach((id) => { fotoVersucht[id] = fw(id).Foto_Version; });
    try {
      const r = await api({ action: 'fotos', key: S.auth.key, ids: fehlen });
      if (r && r.ok) { Object.keys(r.fotos || {}).forEach((id) => { const x = r.fotos[id]; if (x.b64) S.fotos[id] = { v: x.v, b64: x.b64 }; }); fotosMerken(); sanftRendern(); }
      else fehlen.forEach((id) => { delete fotoVersucht[id]; });
    } catch (e) { fehlen.forEach((id) => { delete fotoVersucht[id]; }); } finally { fotoLaeuft = false; }
  }
  // Foto mit der Handy-Kamera: Ausschnitt 3:4 aus der Mitte, Profilbild 160 × 213 und Ansicht 600 × 800 macht das Handy selbst
  function fotoAufnehmen(fid) {
    if (!navigator.onLine) { toast('Dafür braucht es Internet (das Foto wird gleich gespeichert).'); return; }
    const inp = document.createElement('input');
    inp.type = 'file'; inp.accept = 'image/*'; inp.setAttribute('capture', 'environment');
    inp.addEventListener('change', () => { const datei = inp.files && inp.files[0]; if (datei) fotoVerarbeiten(fid, datei); });
    inp.click();
  }
  function bildLaden(datei) {
    return new Promise((ok, nein) => { const url = URL.createObjectURL(datei); const img = new Image(); img.onload = () => ok({ img, url }); img.onerror = () => nein(new Error('Das Foto ließ sich nicht öffnen.')); img.src = url; });
  }
  function verkleinert(img, w, h, q) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
    const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    let sw = iw, sh = iw * 4 / 3; if (sh > ih) { sh = ih; sw = ih * 3 / 4; }
    g.drawImage(img, (iw - sw) / 2, (ih - sh) / 2, sw, sh, 0, 0, w, h);
    return c.toDataURL('image/jpeg', q).split(',')[1];
  }
  async function fotoVerarbeiten(fid, datei) {
    toast('Foto wird gespeichert …', null, null, 'dezent');
    try {
      const { img, url } = await bildLaden(datei);
      const mini = verkleinert(img, 160, 213, 0.8), ansicht = verkleinert(img, 600, 800, 0.85);
      URL.revokeObjectURL(url);
      const r = await apiGeduldig({ action: 'foto_speichern', key: S.auth.key, fid: fid, mini: mini, ansicht: ansicht });
      if (!r || !r.ok) throw new Error((r && r.fehler) || 'Speichern fehlgeschlagen');
      S.fotos[fid] = { v: r.version, b64: mini }; fotosMerken();
      delete S.gross[fid];
      toast('Foto gespeichert.');
      await abgleich();
      render();
    } catch (e) { toast('Nicht möglich: ' + (e.message || e)); }
  }
  async function bildZeigen(fid) {
    const f = fw(fid); if (!f) return;
    S.modal = { typ: 'bild', id: fid }; render();
    if (S.gross[fid] && S.gross[fid].v === f.Foto_Version) return;
    try {
      const r = await api({ action: 'foto', key: S.auth.key, fid: fid, gross: true });
      if (r && r.ok && r.b64) { S.gross[fid] = { v: r.version, b64: r.b64 }; if (S.modal && S.modal.typ === 'bild') render(); }
    } catch (e) { /* bleibt beim kleinen Bild */ }
  }

  // ── Grundgerüst ──────────────────────────────────────────────
  function route() { const h = location.hash.replace(/^#\/?/, ''); return h.split('/'); }
  function statusHtml() {
    const wartet = S.queue.length;
    let farbe2 = '#7CE38B', text = 'aktuell';
    if (S.syncing) { farbe2 = '#FFE08A'; text = 'gleicht ab …'; }
    else if (!S.online) { farbe2 = '#D6D6D6'; text = 'offline' + (wartet ? ' · ' + wartet + ' gespeichert' : ''); }
    else if (S.syncFehler) { farbe2 = '#FFB4B4'; text = 'Fehler beim Abgleich'; }
    else if (wartet) { farbe2 = '#FFE08A'; text = wartet + ' Änderung' + (wartet > 1 ? 'en' : '') + ' warten'; }
    return '<i style="background:' + farbe2 + '"></i>' + esc(text);
  }
  function kopf(titel, unter, opts) {
    opts = opts || {};
    return '<header class="kopf">' +
      (opts.zurueck ? '<a class="knopf-rund zurueck" href="' + opts.zurueck + '" aria-label="Zurück">' + ICON.zurueck + '</a>' : '') +
      '<div class="titel">' + (unter ? '<div class="unter">' + esc(unter) + '</div>' : '') + '<h1>' + esc(titel) + '</h1>' +
      '<button class="syncpunkt" data-act="abgleich" id="syncstatus">' + statusHtml() + '</button></div>' +
      '<button class="knopf-rund" data-act="hilfe" data-bereich="' + esc(opts.hilfe || 'leute') + '" aria-label="Hilfe">?</button>' +
      '</header>' + (testmodus() ? '<div class="testband" role="note">Testmodus · nur auf diesem Handy · Testpersonen sichtbar</div>' : '');
  }
  function pill(cls, text) { return '<span class="pill ' + cls + '">' + esc(text) + '</span>'; }
  // seit 0.5.0: Leiste unten wie in der Volo-App. Zahl an „Meine Leute“ = Personen, die gerade etwas brauchen
  function leiste(aktiv) {
    const n = S.daten ? D().Freiwillige.filter((f) => sichtbar(f) && braucht(f)).length : 0;
    const e = (z, ic, label, badge) => '<a href="#/' + z + '" class="' + (aktiv === z ? 'an' : '') + '"' + (aktiv === z ? ' aria-current="page"' : '') + ' data-leiste="' + z + '"><span class="sym">' + ic +
      (badge ? '<span class="badge" aria-label="' + badge + ' brauchen dich">' + badge + '</span>' : '') + '</span><span class="l-text">' + label + '</span></a>';
    return '<nav class="leiste leiste-zwei" aria-label="Hauptnavigation">' + e('leute', ICON.leute, 'Meine Leute', n || '') + e('mehr', ICON.menue, 'Mehr') + '</nav>';
  }
  // Braucht diese Person gerade etwas? Rückfrage aus der Volo-App, bereit für den Bezirk, Steckbrief offen,
  // Schnupperdienst morgen (noch nicht erinnert) oder ein vergangener Dienst ohne „War da“/„Nicht gekommen“
  function braucht(f) {
    const a = andere(f);
    if (a && !a.antwort) return true;
    if (f.Status === STATUS.beendet) return false;
    if (f.Community_am) return steckbriefOffen(f);
    if (!f.Weitergeleitet_am && !fehlt(f).length) return true;
    return [1, 2].some((n) => { const s = dienst(f, n); if (!s || s.Erledigt) return false; const d = String(s.Datum).slice(0, 10); return d < heute() || (dienstMorgen(s) && !s.Erinnert_am); });
  }

  function render() {
    if (!apiUrl() || /HIER_WEB_APP_URL/.test(apiUrl())) { $app.innerHTML = '<div class="anmelden"><h1>Fast fertig</h1><p>In <b>config.js</b> fehlt noch die Web-App-URL aus Apps Script.</p></div>'; return; }
    if (!S.auth) { $app.innerHTML = S.einladung ? seiteEinladung() : seiteOhneEinladung(); return; }
    if (!S.entsperrt) { $app.innerHTML = seitePin(); return; }
    if (S.pinAendern) { $app.innerHTML = seitePinAendern(); return; }
    if (!S.daten) aufbauen();
    const r = route();
    let html;
    try {
      switch (r[0]) {
        case 'person': html = seitePerson(r[1]); break;
        case 'dienst': html = seiteDienst(r[1], Number(r[2]) || 1); break;
        case 'neu': html = seiteNeu(); break;
        case 'mehr': html = seiteMehr(); break;
        case 'geraet': html = seiteGeraet(); break;
        case 'team': html = seiteTeam(); break;
        case 'verbindungen': html = seiteVerbindungen(); break;
        case 'erinnerungen': html = seiteErinnerungen(); break;
        case 'anleitung': html = seiteAnleitung(); break;
        case 'kurzanleitung': html = seiteKurz(); break;
        case 'versionen': html = seiteVersionen(); break;
        default: html = seiteLeute();
      }
    } catch (e) {
      html = kopf('Fehler', '', { zurueck: '#/leute' }) + '<main class="inhalt"><div class="karte">Diese Ansicht konnte nicht geladen werden: ' + esc(e.message) + '</div><a class="knopf" href="#/leute">Zu „Meine Leute“</a></main>';
      if (window.console) console.error(e);
    }
    // seit 0.5.0: Leiste unten auf allen Seiten (Meine Leute / Mehr)
    const mehrSeiten = ['mehr', 'geraet', 'team', 'verbindungen', 'erinnerungen', 'anleitung', 'kurzanleitung', 'versionen'];
    $app.innerHTML = html + leiste(mehrSeiten.indexOf(r[0]) >= 0 ? 'mehr' : 'leute') + (S.modal ? fensterHtml() : '');
    scrollSperre(!!S.modal);
  }
  function scrollSperre(an) {
    const b = document.body;
    if (an && !b.dataset.sperre) {
      const y = window.scrollY; b.dataset.sperre = String(y);
      Object.assign(b.style, { position: 'fixed', top: -y + 'px', left: '0', right: '0', width: '100%' });
    } else if (!an && b.dataset.sperre) {
      const y = +b.dataset.sperre; delete b.dataset.sperre;
      Object.assign(b.style, { position: '', top: '', left: '', right: '', width: '' });
      window.scrollTo(0, y);
    }
  }
  function renderStatus() { const el = document.getElementById('syncstatus'); if (el) el.innerHTML = statusHtml(); }

  // ── Anmeldung (wie Volo-App) ────────────────────────────────
  function logo() { return '<img class="logo-bild" src="icons/icon-192-v2.png" alt="" aria-hidden="true">'; }
  function seiteOhneEinladung() {
    return '<div class="anmelden">' + logo() + '<h1>FWKO-App RK Seiersberg</h1><p>Diese App ist nur für die Freiwilligenkoordination.<br>Öffne den Einladungslink oder gib hier den Code aus der Einladung ein.</p>' +
      '<form data-form="code" style="display:flex;flex-direction:column;gap:0.6rem;width:100%;max-width:18rem"><input name="code" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="Code aus der Einladung" aria-label="Einladungscode" style="min-height:3rem;border:1.5px solid #C4C4C4;border-radius:0.75rem;padding:0 0.9rem;font-size:1.15rem;text-align:center;letter-spacing:0.08em"><button class="knopf haupt breit" type="submit">Weiter</button></form></div>';
  }
  function seiteEinladung() {
    if (istIos() && !istInstalliert() && !S.iosWeiter && !S.pinErst) {
      return '<div class="anmelden">' + logo() + '<h1>Zuerst installieren</h1><p style="text-align:left">Am iPhone bitte zuerst die App installieren, sonst bist du nach dem Installieren wieder abgemeldet:</p>' +
        '<ol style="text-align:left;margin:0;padding-left:1.3rem;display:flex;flex-direction:column;gap:0.4rem"><li>Unten auf <b>Teilen</b> tippen (Quadrat mit Pfeil)</li><li><b>„Zum Home-Bildschirm“</b> → <b>„Hinzufügen“</b></li><li>Die App über das neue Symbol öffnen</li><li>Diesen Code eingeben:</li></ol>' +
        '<div style="font-size:1.6rem;font-weight:800;letter-spacing:0.12em;background:var(--grund);border-radius:0.75rem;padding:0.5rem 1rem">' + esc(S.einladung) + '</div>' +
        '<button class="dezent" data-act="ios-weiter">Ohne Installieren im Browser weiter</button></div>';
    }
    return '<div class="anmelden">' + logo() + '<h1>Willkommen!</h1><p>' + (S.pinErst ? 'Bitte PIN zur Bestätigung noch einmal eingeben.' : 'Lege eine 4-stellige PIN fest. Damit öffnest du die App auf diesem Handy.') + '</p>' + pinFeld() + '</div>';
  }
  function seitePin() {
    return '<div class="anmelden">' + logo() + '<h1>Hallo ' + esc(S.auth.ich.Name) + '</h1><p>PIN eingeben</p>' + pinFeld() +
      (S.pinFehler >= 3 ? '<button class="knopf" style="flex:none" data-act="abmelden">PIN vergessen? Gerät abmelden</button>' : '') + '</div>';
  }
  function seitePinAendern() {
    const P = S.pinAendern;
    const text = { alt: 'Aktuelle PIN eingeben', neu: 'Neue PIN festlegen', wdh: 'Neue PIN zur Bestätigung noch einmal eingeben' }[P.schritt];
    return '<div class="anmelden">' + logo() + '<h1>PIN ändern</h1><p>' + text + '</p>' + pinFeld() +
      (P.schritt === 'alt' && P.fehler >= 3 ? '<p class="klein" style="margin:0">PIN vergessen? Unter „Mein Gerät“ → „Dieses Gerät abmelden“ und beim Admin eine neue Einladung holen.</p>' : '') +
      '<button class="knopf" style="flex:none" data-act="pin-aendern-ende">Abbrechen</button></div>';
  }
  async function pinAendernSchritt(pin) {
    const P = S.pinAendern;
    if (P.schritt === 'alt') {
      if ((await sha256('fwko:' + pin)) !== lade(LS.pin, '')) { P.fehler++; toast('Falsche PIN'); render(); pinFalsch(); return; }
      P.schritt = 'neu'; render(); return;
    }
    if (P.schritt === 'neu') {
      if ((await sha256('fwko:' + pin)) === lade(LS.pin, '')) { toast('Bitte eine andere PIN als bisher wählen.'); render(); pinFalsch(); return; }
      P.neu = pin; P.schritt = 'wdh'; render(); return;
    }
    if (pin !== P.neu) { P.neu = ''; P.schritt = 'neu'; toast('Die PINs stimmen nicht überein. Bitte neu festlegen.'); render(); pinFalsch(); return; }
    speichere(LS.pin, await sha256('fwko:' + pin));
    S.pinAendern = null; render(); toast('PIN geändert.');
  }
  function pinFeld() {
    let punkte = '';
    for (let i = 0; i < 4; i++) punkte += '<i class="' + (i < S.pinEingabe.length ? 'voll' : '') + '"></i>';
    let tasten = '';
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].forEach((t) => { tasten += t ? '<button data-act="pin" data-t="' + t + '" aria-label="' + (t === '⌫' ? 'Löschen' : t) + '">' + t + '</button>' : '<span></span>'; });
    return '<div class="pinpunkte" aria-label="' + S.pinEingabe.length + ' von 4 Ziffern">' + punkte + '</div><div class="tastatur">' + tasten + '</div>';
  }
  function pinPunkte() {
    const el = document.querySelector('.pinpunkte');
    if (!el) return render();
    el.querySelectorAll('i').forEach((i, n) => i.classList.toggle('voll', n < S.pinEingabe.length));
    el.setAttribute('aria-label', S.pinEingabe.length + ' von 4 Ziffern');
  }
  function pinFalsch() {
    const el = document.querySelector('.pinpunkte');
    if (el) { el.classList.remove('falsch'); void el.offsetWidth; el.classList.add('falsch'); }
    if (navigator.vibrate) navigator.vibrate([40, 60, 40]);
  }
  async function pinTaste(t) {
    if (navigator.vibrate) navigator.vibrate(8);
    if (t === '⌫') S.pinEingabe = S.pinEingabe.slice(0, -1);
    else if (S.pinEingabe.length < 4) S.pinEingabe += t;
    pinPunkte();
    if (S.pinEingabe.length < 4) return;
    await new Promise((r) => setTimeout(r, 160));
    const pin = S.pinEingabe; S.pinEingabe = '';
    if (S.auth && S.entsperrt && S.pinAendern) return pinAendernSchritt(pin);
    if (!S.auth) {
      if (!S.pinErst) { S.pinErst = pin; render(); return; }
      if (S.pinErst !== pin) { S.pinErst = ''; toast('Die PINs stimmen nicht überein. Bitte neu festlegen.'); render(); pinFalsch(); return; }
      try {
        $app.innerHTML = '<div class="anmelden">' + logo() + '<h1>Verbinde …</h1></div>';
        const res = await api({ action: 'einladung', code: S.einladung, geraet: navigator.userAgent.slice(0, 80) });
        if (!res.ok) { S.pinErst = ''; S.einladung = ''; history.replaceState(null, '', location.pathname); $app.innerHTML = '<div class="anmelden">' + logo() + '<h1>Das hat nicht geklappt</h1><p>' + esc(res.fehler) + '</p></div>'; return; }
        S.auth = { key: res.key, ich: res.ich };
        speichere(LS.auth, S.auth);
        speichere(LS.pin, await sha256('fwko:' + pin));
        S.entsperrt = true; sessionStorage.setItem('fwko.offen', '1');
        speichere(LS.version, APP_VERSION);
        history.replaceState(null, '', location.pathname + '#/leute');
        S.einladung = '';
        aufbauen(); render(); abgleich(); metaSpeichern();
      } catch (e) {
        S.pinErst = '';
        $app.innerHTML = '<div class="anmelden">' + logo() + '<h1>Keine Verbindung</h1><p>Zum Einlösen der Einladung braucht das Handy einmal Internet. Bitte später erneut öffnen.</p></div>';
      }
      return;
    }
    if ((await sha256('fwko:' + pin)) === lade(LS.pin, '')) {
      S.entsperrt = true; S.pinFehler = 0; sessionStorage.setItem('fwko.offen', '1');
      render(); zuTeil(); abgleich(); neuInVersion();
    } else { S.pinFehler++; toast('Falsche PIN'); render(); pinFalsch(); }
  }
  function neuInVersion() { if (lade(LS.version, '') !== APP_VERSION) { speichere(LS.version, APP_VERSION); S.modal = { typ: 'neu' }; render(); } }

  // ── Meine Leute ─────────────────────────────────────────────
  function rueckfrageKarte(f) {
    const a = andere(f);
    if (!a || a.antwort) return '';
    const was = a.art === 'geloescht' ? 'in der Volo-App gelöscht' : a.art === 'abgeschlossen' ? 'in der Volo-App abgeschlossen' : 'in der Volo-App beendet';
    return '<div class="karte orange rueckfrage" data-id="' + esc(f.ID) + '"><div class="klein fett">RÜCKFRAGE AUS DER VOLO-APP</div><div><b>' + esc(name(f)) + '</b>: ' + esc(was) +
      (a.grund && a.art !== 'geloescht' ? ' (Grund: ' + esc(a.grund) + (a.kommentar ? ' – ' + esc(a.kommentar) : '') + ')' : '') + '. Auch hier beenden?</div>' +
      '<div class="knopfreihe"><button class="knopf haupt" data-act="rf-ja" data-id="' + esc(f.ID) + '">Ja, auch hier</button><button class="knopf" data-act="rf-nein" data-id="' + esc(f.ID) + '">Nein, bleibt</button></div></div>';
  }
  function seiteLeute() {
    const alle = D().Freiwillige.filter(sichtbar);
    let h = kopf('Meine Leute', 'FWKO · RK Seiersberg', { hilfe: 'leute', mehr: true }) + '<main class="inhalt">';
    h += alle.map(rueckfrageKarte).join('');
    h += morgenKarten(alle); // seit 0.4.0: am Vortag angepinnt
    h += '<div class="leute-kopf">' + '<label class="feld wachsen">Zeigen<select data-wahl="filter"><option value="offen"' + (S.filter === 'offen' ? ' selected' : '') + '>Offen</option><option value="fertig"' + (S.filter === 'fertig' ? ' selected' : '') + '>Abgeschlossen</option><option value="alle"' + (S.filter === 'alle' ? ' selected' : '') + '>Alle</option></select></label>' +
      '<a class="knopf haupt plus" href="#/neu">' + ICON.plus + 'Person</a></div>';
    const liste = alle.map((f) => ({ f, st: statusInfo(f) })).filter((x) => S.filter === 'alle' || x.st.grp === S.filter)
      .sort((a, b) => a.st.ord - b.st.ord || (String(a.f.Erstgespraech_am) < String(b.f.Erstgespraech_am) ? -1 : 1));
    const bereit = alle.filter((f) => f.Status !== STATUS.beendet && !f.Weitergeleitet_am && !f.Community_am && !fehlt(f).length).length;
    if (bereit && S.filter !== 'fertig') h += '<div class="karte gruen zeile-mitte">' + ICON.haken.replace('<svg', '<svg class="sym-gruen"') + '<b class="text-gruen">' + (bereit === 1 ? '1 Person bereit für den Bezirk' : bereit + ' Personen bereit für den Bezirk') + '</b></div>';
    if (!liste.length) h += '<div class="karte leer-karte"><div>' + (S.filter === 'fertig' ? 'Noch niemand abgeschlossen.' : 'Hier ist gerade niemand.') + '</div><a class="knopf haupt" href="#/neu">Person anlegen</a></div>';
    // seit 0.3.0 kompakt: eine Zeile pro Person, Stand als kurzes Kennzeichen rechts, Infozeile einzeilig
    liste.forEach(({ f, st }) => {
      const a = andere(f);
      h += '<a class="leute-zeile" href="#/person/' + encodeURIComponent(f.ID) + '">' + avatar(f) + '<span class="leute-text">' +
        '<span class="leute-oben"><b class="name">' + esc(name(f)) + '</b>' + pill(st.cls + ' mini stand', st.k) + '</span>' +
        '<span class="leute-info">' + (f.Test === 'ja' ? pill('st-gelb-test mini', 'Test') : '') + (f.Praktikum === 'ja' ? pill('st-blau mini', 'Volo') : '') +
        (a && a.antwort === 'nein' ? pill('st-orange mini', 'in Volo beendet') : '') + '<span class="leute-info-text">' + esc(infoZeile(f)) + '</span></span></span></a>';
    });
    return h + '</main>';
  }

  // ── Personenkarte ───────────────────────────────────────────
  function seitePerson(id) {
    const f = fw(decodeURIComponent(id || ''));
    if (!f || !sichtbar(f)) return kopf('Person', '', { zurueck: '#/leute' }) + '<main class="inhalt"><div class="karte">Diese Person gibt es nicht (mehr).</div><a class="knopf" href="#/leute">Zu „Meine Leute“</a></main>';
    const st = statusInfo(f), fe = fehlt(f), alleDa = !fe.length, beendet = f.Status === STATUS.beendet;
    let h = kopf(name(f), 'Freiwillige/r', { zurueck: '#/leute', hilfe: 'person' }) + '<main class="inhalt">';
    h += rueckfrageKarte(f);
    const a = andere(f);
    if (a && a.antwort === 'nein') h += '<div class="karte orange"><div><b>In der Volo-App ' + (a.art === 'geloescht' ? 'gelöscht' : 'beendet') + '</b> am ' + esc(kurz(a.am)) + (a.grund ? ' · ' + esc(a.grund) : '') + '. Hier läuft sie weiter.</div>' +
      '<button class="knopf" data-act="volo-wieder" data-id="' + esc(f.ID) + '">In der Volo-App wieder aufnehmen</button></div>';
    // Kopf der Karte
    const bild = fotoBild(f);
    h += '<div class="karte"><div class="zeile-mitte"><button class="foto-knopf" data-act="' + (f.Foto_Version ? 'bild' : 'foto') + '" data-id="' + esc(f.ID) + '" aria-label="' + (f.Foto_Version ? 'Foto vergrößern' : 'Foto machen') + '">' + avatar(f, true) + '</button>' +
      '<div class="klein wachsen">' + (f.Foto_Version ? (f.Foto_Tablet === 'ja' ? 'Foto vom Tablet (' + esc(kurz(f.Foto_am || f.Erstgespraech_am)) + ').' : 'Foto vom ' + esc(kurz(f.Foto_am)) + '.') + (bild ? ' Antippen zum Vergrößern.' : ' Wird geladen …') :
        f.Foto_Tablet === 'ja' ? 'Foto am Tablet gemacht – es liegt in deinem RK-Postfach. Für das Profilbild hier antippen und mit dem Handy fotografieren.' : 'Noch kein Foto. Antippen und mit dem Handy fotografieren.') + '</div></div>' +
      '<div class="pillreihe">' + pill(st.cls, st.t) + (f.Praktikum === 'ja' ? pill('st-blau', 'Praktikum · auch in der Volo-App') : '') + (f.Test === 'ja' ? pill('st-gelb-test', 'Test') : '') + '</div>' +
      '<button class="zeile-tipp" data-act="angaben" data-id="' + esc(f.ID) + '"><span class="wachsen klein">' + (f.Quelle === 'von Hand' ? 'Angelegt ' : 'Erstgespräch ') + esc(langTag(f.Erstgespraech_am)) + (f.Telefon ? ' · ' + esc(f.Telefon) : '') +
        (f.Minderjaehrig === 'ja' ? ' · unter 18' : '') + (f.Praktikum === 'ja' && f.Volo_Status ? '<br>In der Volo-App: ' + esc(f.Volo_Status === 'gelöscht' ? 'gelöscht' : f.Volo_Status) : '') + '</span>' + ICON.stift + '</button>' +
      (f.Quelle === 'von Hand' ? '<div class="grau-box"><b>Von Hand angelegt</b> am ' + esc(kurz(f.Manuell_am || f.Erstgespraech_am)) + ' von ' + esc(f.Manuell_von || '–') + '<br>Grund: ' + esc(f.Manuell_Grund || '–') + '</div>' : '') +
      (f.Quelle === 'aus Volo übernommen' ? '<div class="grau-box">Aus der Volo-App übernommen (Erstgespräch vor dem Start der FWKO-App). Formulare und Foto gingen damals per Mail.</div>' : '') +
      (f.Telefon ? '<div class="knopfreihe"><a class="knopf" href="tel:' + esc(String(f.Telefon).replace(/[^0-9+]/g, '')) + '">' + ICON.tel + 'Anrufen</a><a class="knopf" target="_blank" rel="noopener" href="https://wa.me/' + esc(telefonWa(f.Telefon)) + '">' + ICON.wa + 'WhatsApp</a></div>' : '') + '</div>';
    if (beendet) {
      h += '<div class="karte grau-karte"><div><b>Kein Interesse mehr</b> seit ' + esc(langTag(f.Ende_am)) + (f.Ende_Grund ? ' · ' + esc(f.Ende_Grund) : '') + (f.Ende_Kommentar ? '<br><span class="klein">' + esc(f.Ende_Kommentar) + '</span>' : '') + '</div>' +
        '<button class="knopf" data-act="wieder" data-id="' + esc(f.ID) + '">Wieder aufnehmen</button></div>';
    }
    // 1 · Formulare
    h += '<div class="abschnitt">1 · Formulare vom Erstgespräch</div>';
    if (f.Quelle === 'von Hand') h += '<div class="karte"><div><b>Nicht über das Tablet</b><br><span class="klein">Die 4 Formulare (Papier)' + (fotoDoku(f) ? ' und das Foto' : '') + ' stehen unten einzeln – zum Abhaken, sobald du sie hast.</span></div></div>';
    else h += '<div class="karte zeile-oben">' + ICON.haken.replace('<svg', '<svg class="sym-gruen"') + '<div><b>' + (f.Foto_Tablet === 'ja' ? '4 Formulare und Foto' : '4 Formulare (ohne Foto)') + '</b><br><span class="klein">' +
      (f.Quelle === 'aus Volo übernommen' ? 'Beim Erstgespräch am Tablet per Mail gesendet.' : 'Vom Tablet in dein RK-Postfach gesendet am ' + esc(kurz(f.Erstgespraech_am)) + ' Du leitest sie am Ende gemeinsam mit allem anderen weiter.') + '</span></div></div>';
    // 2 · Unterlagen
    h += '<div class="abschnitt">2 · Unterlagen nachreichen</div><div class="karte unterlagen">' + pflicht(f).map((d) => {
      const e = erl(f, d), foto = d.Nur_ohne_Tablet_Foto === 'ja';
      return '<button class="doku-zeile' + (e ? ' da' : '') + '" data-act="doku" data-id="' + esc(f.ID) + '" data-d="' + esc(d.ID) + '"><span class="kreis" aria-hidden="true">' + (e ? '✓' : '') + '</span>' +
        '<span class="wachsen doku-name">' + esc(d.Name) + '</span><span class="doku-stand">' + (e ? 'da · ' + esc(kurz(e.Erledigt_am)) : foto ? 'Foto machen' : 'antippen') + '</span></button>';
    }).join('') + '</div>';
    if (!alleDa && !beendet && !f.Community_am) h += erinnernKarte(f, fe);
    // 3 · Schnupperdienste
    h += '<div class="abschnitt" id="dienste">3 · Schnupperdienste</div>';
    h += alleDa ? '<div class="karte gruen eng"><b class="text-gruen">Freigegeben für weitere Dienste</b><span class="klein">Alle Unterlagen da. Weitere Dienste plant die Dienstplanung.</span></div>'
      : '<div class="karte gelb eng"><b class="text-gelb">Höchstens 2 Dienste</b><span class="klein">Weitere Dienste erst, wenn alle Unterlagen da sind. Fehlt: ' + esc(fe.map((d) => d.Name).join(', ')) + '.</span></div>';
    [1, 2].forEach((nr) => {
      const s = dienst(f, nr);
      let unter = '';
      if (s) {
        const war = s.Erledigt === 'ja' ? pill('st-gruen', '✓ war da') : s.Erledigt === 'nein' ? pill('st-rot', 'nicht gekommen') : s.Datum < heute() ? pill('st-gelb', 'Stattgefunden? Antippen') : pill('st-blau', 'geplant');
        unter = '<b>' + esc(langTag(s.Datum) + ' · ' + s.Art + ' ' + s.Von + '–' + s.Bis) + '</b><span>' + war + '</span>';
      } else unter = '<b class="text-rot">+ eintragen</b>';
      const zeile = '<a class="zeile-karte" href="#/dienst/' + encodeURIComponent(f.ID) + '/' + nr + '"><span class="wachsen spalte"><span class="klein fett">' + nr + '. Schnupperdienst</span>' + unter + '</span><span class="pfeil" aria-hidden="true">›</span></a>';
      const box = s ? dienstBox(f, s) : '';
      h += box ? '<div class="dienst-karte">' + zeile + box + '</div>' : zeile;
    });
    // 4 · An den Bezirk
    h += '<div class="abschnitt">4 · An den Bezirk</div>';
    if (f.Weitergeleitet_am) h += '<button class="zeile-karte" data-act="datum" data-art="weiter" data-id="' + esc(f.ID) + '">' + ICON.haken.replace('<svg', '<svg class="sym-blau"') + '<span class="wachsen"><b>Weitergeleitet am ' + esc(kurz(f.Weitergeleitet_am)) + '</b></span>' + ICON.stift + '</button>';
    else if (!alleDa) h += '<div class="karte eng"><b class="text-grau">Noch nicht bereit</b><span class="klein">Fehlt noch: ' + esc(fe.map((d) => d.Name).join(', ')) + '. Ist alles da, schickst du alles gemeinsam aus deinem RK-Postfach an den Bezirk.</span></div>';
    else h += '<div class="karte gruen"><b class="text-gruen gross">Alles da! Schon an den Bezirk geschickt?</b><span class="klein">4 Formulare, Foto und die nachgereichten Unterlagen gemeinsam weiterleiten. Alles da seit ' + esc(kurz(alleDaSeit(f))) + ' · nächste Erinnerung: ' + esc(naechsteErinnerung(alleDaSeit(f))) + '.</span>' +
      (beendet ? '' : '<button class="knopf gruen-voll" data-act="weiter-ja" data-id="' + esc(f.ID) + '">Ja, heute weitergeleitet</button>') + '</div>';
    // 5 · WhatsApp-Community
    h += '<div class="abschnitt">5 · WhatsApp-Community</div>';
    if (f.Community_am) h += '<button class="zeile-karte" data-act="datum" data-art="community" data-id="' + esc(f.ID) + '">' + ICON.haken.replace('<svg', '<svg class="sym-gruen"') + '<span class="wachsen spalte"><b>In Community aufgenommen am ' + esc(kurz(f.Community_am)) + '</b>' +
      '<span class="klein">' + (f.Praktikum === 'ja' ? 'Übergeben ans Volo-Team · in der Volo-App jetzt „In Ausbildung“' : steckbriefOffen(f) ? 'Noch offen: Steckbrief in die Gruppe' : 'Abgeschlossen') + (f.Community_von && /Volo-App/.test(f.Community_von) ? ' · abgehakt in der Volo-App' : '') + '</span></span>' + ICON.stift + '</button>';
    else if (!beendet && communityFrei(f)) h += '<div class="karte"><span>' + (steckbriefDa(f) ? 'In die WhatsApp-Community aufnehmen. Danach noch: Steckbrief in die Gruppe (Schritt 6).' : 'Letzter Schritt: in die WhatsApp-Community aufnehmen. Damit ist die Person übergeben.') + '</span><button class="knopf haupt" data-act="community-ja" data-id="' + esc(f.ID) + '">In Community aufgenommen</button></div>';
    else if (!beendet) h += '<div class="karte"><span class="klein">Erst möglich, wenn ' + (alleDa ? 'alles an den Bezirk weitergeleitet ist.' : 'alle Unterlagen da sind und alles an den Bezirk weitergeleitet ist.') + '</span>' +
      '<button class="knopf gesperrt" disabled aria-disabled="true">' + ICON.schloss + 'In Community aufgenommen</button></div>';
    else h += '<div class="karte eng"><span class="klein">–</span></div>';
    // 6 · Steckbrief (seit 0.5.0, nur wenn die Person am Tablet zugestimmt hat)
    if (steckbriefDa(f) && !beendet) h += '<div class="abschnitt" id="steckbrief">6 · Steckbrief in die Gruppe</div>' + steckbriefKarte(f);
    if (!beendet && !f.Community_am) h += '<button class="dezent loeschen-link" data-act="ende" data-id="' + esc(f.ID) + '">Kein Interesse mehr</button>';
    if (f.Test === 'ja') h += '<button class="dezent loeschen-link" data-act="test-loeschen" data-id="' + esc(f.ID) + '">Testperson löschen (auch in der Volo-App, samt Foto)</button>';
    else h += '<button class="dezent loeschen-link klein-link" data-act="fehleintrag" data-id="' + esc(f.ID) + '">Fehleintrag löschen (doppelt oder vertippt)</button>';
    if (f.Geaendert_am) h += '<div class="klein mitte">Zuletzt geändert ' + esc(zeitstempel(f.Geaendert_am)) + (f.Geaendert_von ? ' von ' + esc(f.Geaendert_von) : '') + '</div>';
    return h + '</main>';
  }

  // ── seit 0.5.0: Steckbrief in die WhatsApp-Gruppe ──────────
  // Die Doks-App legt den Steckbrief (nur mit Zustimmung) für die FWKO ab. Nach der Community teilen, dann „Ja, geschickt“.
  // Die Kopie löscht die Schnittstelle nachts (geschickt, „ohne“ oder beendet); die Mail an den Admin bleibt.
  function steckbriefDa(f) { return !!(f.Steckbrief_Datei || f.Steckbrief_am); }
  function steckbriefOffen(f) { return !!(f.Steckbrief_Datei && !f.Steckbrief_am); }
  function steckbriefKarte(f) {
    if (f.Steckbrief_am) {
      const ohne = f.Steckbrief_Art === 'ohne';
      return '<button class="zeile-karte" data-act="sb-vermerk" data-id="' + esc(f.ID) + '">' + ICON.haken.replace('<svg', '<svg class="sym-gruen"') + '<span class="wachsen spalte"><b>' +
        (ohne ? 'Ohne Steckbrief abgeschlossen am ' : 'In die Gruppe geschickt am ') + esc(kurz(f.Steckbrief_am)) + '</b><span class="klein">Abgeschlossen' +
        (f.Steckbrief_Datei ? ' · die Kopie hier wird heute Nacht gelöscht' : ' · Steckbrief in der App gelöscht') + '</span></span>' + ICON.stift + '</button>';
    }
    if (!f.Community_am) return '<div class="karte"><span class="klein">Erst möglich, wenn die Person in der WhatsApp-Community ist.</span><button class="knopf gesperrt" disabled aria-disabled="true">' + ICON.schloss + 'Steckbrief teilen</button></div>';
    const c = S.sb[f.ID];
    if (!c && navigator.onLine) setTimeout(() => steckbriefLaden(f.ID), 0); // vorab holen: Teilen geht am Handy nur direkt nach dem Antippen
    const bereit = c && c.datei;
    return '<div class="karte sb-karte"><div class="zeile-mitte"><span class="sb-mini" aria-hidden="true"><i class="o"></i><i class="f"></i><i></i><i></i><i class="k"></i></span>' +
      '<div class="wachsen"><b>Steckbrief liegt bereit</b><div class="klein">Vom Erstgespräch – ' + esc(f.Vorname) + ' hat am Tablet zugestimmt.' + (c && c.fehler ? ' <span class="text-rot">' + esc(c.fehler) + '</span>' : '') + '</div></div></div>' +
      '<div class="knopfreihe"><button class="knopf gruen" data-act="sb-teilen" data-id="' + esc(f.ID) + '"' + (bereit ? '' : ' disabled') + '>' + ICON.teilen + (bereit ? 'Steckbrief teilen' : c && c.fehler ? 'Nicht geladen' : 'Wird geladen …') + '</button>' +
      '<button class="knopf klein-k" data-act="sb-ansehen" data-id="' + esc(f.ID) + '"' + (bereit ? '' : ' disabled') + '>Ansehen</button></div>' +
      (c && c.fehler ? '<button class="knopf" data-act="sb-neu" data-id="' + esc(f.ID) + '">Nochmal laden</button>' : '') +
      '<div class="klein">Teilen → WhatsApp → eure Gruppe wählen. Danach fragt die App, ob er angekommen ist.</div>' +
      '<button class="dezent loeschen-link" data-act="sb-ohne" data-id="' + esc(f.ID) + '">Ohne Steckbrief abschließen</button></div>';
  }
  async function steckbriefLaden(fid) {
    if (S.sb[fid] && (S.sb[fid].laedt || S.sb[fid].datei)) return S.sb[fid];
    S.sb[fid] = { laedt: true };
    try {
      const r = await apiGeduldig({ action: 'steckbrief', key: S.auth.key, fid: fid });
      if (!r || !r.ok) throw new Error((r && r.fehler) || 'Nicht möglich');
      const bytes = Uint8Array.from(atob(r.b64), (x) => x.charCodeAt(0));
      S.sb[fid] = { datei: new File([bytes], r.name || 'Steckbrief.pdf', { type: 'application/pdf' }) };
    } catch (e) { S.sb[fid] = { fehler: navigator.onLine ? String(e.message || e) : 'Dafür braucht es Internet.' }; }
    if (route()[0] === 'person') sanftRendern();
    return S.sb[fid];
  }
  async function steckbriefTeilen(fid) {
    const f = fw(fid), c = S.sb[fid];
    if (!f || !c || !c.datei) return;
    const daten = { files: [c.datei], title: 'Steckbrief ' + f.Vorname };
    if (navigator.canShare && navigator.canShare(daten)) {
      try { await navigator.share(daten); }
      catch (e) {
        if (e && e.name === 'AbortError') return; // abgebrochen
        toast('Teilen ging nicht direkt – die Datei wird gespeichert.');
        steckbriefSpeichern(c.datei);
      }
    } else { steckbriefSpeichern(c.datei); toast('Gespeichert (Downloads). In WhatsApp in der Gruppe: Büroklammer → Dokument → Steckbrief.', null, null, 'hinweis'); }
    S.modal = { typ: 'sb-frage', id: fid }; render();
  }
  function steckbriefSpeichern(datei) {
    const url = URL.createObjectURL(datei), a = document.createElement('a');
    a.href = url; a.download = datei.name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }
  function steckbriefFertig(fid, art) {
    const f = fw(fid); if (!f) return;
    setze(fid, { Steckbrief_am: heute(), Steckbrief_von: S.auth.ich.Name, Steckbrief_Art: art, Status: STATUS.uebergeben },
      art === 'ohne' ? f.Vorname + ': ohne Steckbrief abgeschlossen' : f.Vorname + ' ist fertig – Steckbrief in der Gruppe');
  }

  // seit 0.3.0: WhatsApp-Community erst, wenn alles da und weitergeleitet ist (die Schnittstelle prüft dasselbe)
  function communityFrei(f) { return !fehlt(f).length && !!f.Weitergeleitet_am; }
  // seit 0.3.0: an fehlende Unterlagen erinnern – WhatsApp mit fertigem Text (wie „FWKO erinnern“ in der Volo-App)
  function erinnerText(f, fe) {
    const ich = String((S.auth && S.auth.ich.Name) || '').split(' ')[0];
    return 'Hallo ' + (f.Vorname || '') + '! Danke für dein Interesse am Roten Kreuz Seiersberg. Für deinen Start fehlt noch: ' + fe.map((d) => d.Name).join(', ') +
      '. Kannst du mir das bitte schicken oder vorbeibringen? Danke!' + (ich ? ' ' + ich : '');
  }
  function erinnernKarte(f, fe) {
    const naechste = f.Erinnert_am ? addTage(String(f.Erinnert_am).slice(0, 10), 7) : '';
    let h = '<div class="karte erinnern-karte"><div class="fett">Fehlt noch: ' + esc(fe.map((d) => d.Name).join(', ')) + '</div>' +
      '<div class="klein">' + (f.Erinnert_am ? 'Zuletzt erinnert: ' + esc(langTag(f.Erinnert_am)) + ' · fehlt dann noch etwas, erinnert dich die App ' + (naechste <= heute() ? 'heute' : 'am ' + esc(langTag(naechste))) + '.' : 'Noch nicht erinnert · Erstgespräch vor ' + esc(tageText(tageSeit(f.Erstgespraech_am))) + '.') + '</div>';
    if (!telefonWa(f.Telefon)) return h + '<div class="hinweis-gelb">Keine Handynummer – oben bei den Angaben (Stift) eintragen, dann geht die Erinnerung per WhatsApp.</div></div>';
    return h + '<div class="wa-vorschau">' + esc(erinnerText(f, fe)) + '</div>' +
      '<button class="knopf gruen" data-act="erinnern" data-id="' + esc(f.ID) + '">' + ICON.wa + 'Per WhatsApp erinnern</button>' +
      '<div class="klein">Öffnet WhatsApp mit diesem Text – du drückst nur noch Senden.</div></div>';
  }

  // seit 0.4.0: Schnupperdienst per WhatsApp ankündigen und am Vortag erinnern. Die App verschickt nichts selbst.
  const WA_ORT = 'Rotkreuz-Ortsstelle Seiersberg';
  const WA_HINWEIS = 'Bitte komm 15 Minuten früher. Am besten feste Schuhe, Jeans und ein weißes T-Shirt (bitte nichts Auffälliges).';
  const WOCHENTAG_LANG = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
  function langDatum(s) { const d = alsDatum(s); return d ? WOCHENTAG_LANG[d.getDay()] + ', ' + kurz(s) : ''; }
  function ichVorname() { return String((S.auth && S.auth.ich.Name) || '').split(' ')[0]; }
  function satz(t) { t = String(t || '').replace(/\s+/g, ' ').trim(); return t && !/[.!?]$/.test(t) ? t + '.' : t; }
  // Treffpunkt und Hinweis stellt der Admin unter Mehr → Erinnerungen ein (leer = Standard)
  function waTeile(ort, hin) {
    return { ort: String(ort !== undefined ? ort : einstellung('WA_Treffpunkt', '')).replace(/[.\s]+$/, '').trim() || WA_ORT,
      hin: satz(hin !== undefined ? hin : einstellung('WA_Hinweis', '')) || WA_HINWEIS };
  }
  function dienstZeit(s) { return s.Art + 'dienst ' + s.Von + '–' + s.Bis + ' Uhr'; }
  function ankText(f, s, t) {
    t = t || waTeile(); const ich = ichVorname();
    return 'Hallo ' + (f.Vorname || '') + '! Dein ' + s.Nr + '. Schnupperdienst beim Roten Kreuz Seiersberg: ' + langDatum(s.Datum) + ', ' + dienstZeit(s) + '. Treffpunkt: ' + t.ort + '. ' + t.hin +
      ' Bei Fragen melde dich gerne bei mir. Bis dann!' + (ich ? ' ' + ich : '');
  }
  function dienstErinnerText(f, s, t) {
    t = t || waTeile(); const ich = ichVorname();
    return 'Hallo ' + (f.Vorname || '') + '! Kurze Erinnerung: Morgen (' + langDatum(s.Datum) + ') ist dein Schnupperdienst, ' + dienstZeit(s) + ', ' + t.ort + '. ' + t.hin +
      ' Gib mir bitte kurz Bescheid, ob es passt. Bis morgen!' + (ich ? ' ' + ich : '');
  }
  // Termin, für den angekündigt wurde – ändert er sich, soll nochmal angekündigt werden
  function dienstSig(s) { return String(s.Datum).slice(0, 10) + ' ' + s.Art + ' ' + s.Von + '-' + s.Bis; }
  function dienstOffen(f, s) { return !!s && String(s.Datum).slice(0, 10) >= heute() && !s.Erledigt && f.Status !== STATUS.beendet && !f.Community_am; }
  function dienstMorgen(s) { return String(s.Datum).slice(0, 10) === addTage(heute(), 1); }
  function dienstGeaendert(s) { return !!(s.Angekuendigt_am && s.Angekuendigt_fuer && s.Angekuendigt_fuer !== dienstSig(s)); }
  const KEINE_NUMMER = '<div class="hinweis-gelb">Keine Handynummer – oben bei den Angaben (Stift) eintragen, dann geht es per WhatsApp.</div>';
  function waKnopf(f, s, art) {
    return '<button class="knopf gruen" data-act="' + (art === 'ang' ? 'ankuendigen' : 'dienst-erinnern') + '" data-id="' + esc(f.ID) + '" data-nr="' + esc(s.Nr) + '">' + ICON.wa +
      (art === 'ang' ? (dienstGeaendert(s) ? 'Nochmal ankündigen' : 'Per WhatsApp ankündigen') : 'Per WhatsApp erinnern') + '</button>';
  }
  function vermerkZeile(f, s, art, text, zusatz) {
    return '<button class="vermerk-zeile" data-act="dienst-vermerk" data-art="' + art + '" data-id="' + esc(f.ID) + '" data-nr="' + esc(s.Nr) + '"><span class="wachsen">✓ ' + esc(text) +
      (zusatz ? ' <span class="klein">· ' + esc(zusatz) + '</span>' : '') + '</span>' + ICON.stift + '</button>';
  }
  function dienstBox(f, s) {
    if (!dienstOffen(f, s)) return '';
    const tel = !!telefonWa(f.Telefon);
    if (dienstMorgen(s)) {
      if (s.Erinnert_am) return vermerkZeile(f, s, 'erin', 'Erinnert am ' + kurz(s.Erinnert_am), s.Angekuendigt_am ? 'angekündigt am ' + kurz(s.Angekuendigt_am) : '');
      return '<div class="dienst-box morgen"><div class="fett">Morgen ist der Dienst – erinnern?</div>' +
        (tel ? '<div class="wa-vorschau">' + esc(dienstErinnerText(f, s)) + '</div>' + waKnopf(f, s, 'erin') : KEINE_NUMMER) + '</div>';
    }
    if (s.Angekuendigt_am && !dienstGeaendert(s)) return vermerkZeile(f, s, 'ang', 'Angekündigt am ' + kurz(s.Angekuendigt_am), 'am Vortag erinnert dich die App');
    return '<div class="dienst-box offen">' + (dienstGeaendert(s) ? '<div class="hinweis-gelb">Termin geändert nach der Ankündigung am ' + esc(kurz(s.Angekuendigt_am)) + ' – bitte nochmal ankündigen.</div>' : '<div class="fett text-gelb">Noch nicht angekündigt</div>') +
      (tel ? '<div class="wa-vorschau">' + esc(ankText(f, s)) + '</div>' + waKnopf(f, s, 'ang') + '<div class="klein">Öffnet WhatsApp mit diesem Text – du drückst nur noch Senden.</div>' : KEINE_NUMMER) + '</div>';
  }
  // Oben in „Meine Leute“: am Vortag eine Karte je Schnupperdienst, mit „Per WhatsApp erinnern“
  function morgenKarten(alle) {
    const morgen = addTage(heute(), 1);
    return alle.map((f) => [1, 2].map((n) => dienst(f, n)).filter((s) => dienstOffen(f, s) && String(s.Datum).slice(0, 10) === morgen).map((s) => {
      let h = '<div class="karte morgen-dienst' + (s.Erinnert_am ? ' erinnert' : '') + '"><b class="morgen-titel">Morgen Schnupperdienst</b><a class="zeile-mitte morgen-kopf" href="#/person/' + encodeURIComponent(f.ID) + '/dienste">' + avatar(f) +
        '<span class="wachsen spalte"><b>' + esc(name(f)) + '</b><span class="klein">' + esc(langTag(s.Datum) + ' · ' + s.Art + ' ' + s.Von + '–' + s.Bis) + '</span></span><span class="pfeil" aria-hidden="true">›</span></a>';
      if (s.Erinnert_am) h += '<div class="fett text-gruen">✓ Erinnert am ' + esc(kurz(s.Erinnert_am)) + '</div>';
      else if (!telefonWa(f.Telefon)) h += KEINE_NUMMER;
      else h += '<div class="wa-vorschau">' + esc(dienstErinnerText(f, s)) + '</div>' + waKnopf(f, s, 'erin');
      return h + '</div>';
    }).join('')).join('');
  }
  function dienstWa(el, art) {
    const f = fw(el.dataset.id), s = f && dienst(f, el.dataset.nr);
    if (!f || !s || !telefonWa(f.Telefon)) return;
    // zuerst WhatsApp öffnen (sonst blockiert das Handy das neue Fenster), dann vermerken
    window.open('https://wa.me/' + telefonWa(f.Telefon) + '?text=' + encodeURIComponent(art === 'ang' ? ankText(f, s) : dienstErinnerText(f, s)), '_blank', 'noopener');
    const alt = { ID: s.ID, Freiwilliger_ID: s.Freiwilliger_ID, Angekuendigt_am: s.Angekuendigt_am || '', Angekuendigt_fuer: s.Angekuendigt_fuer || '', Erinnert_am: s.Erinnert_am || '' };
    const neu = art === 'ang' ? { Angekuendigt_am: heute(), Angekuendigt_fuer: dienstSig(s) } : { Erinnert_am: heute() };
    S.modal = null;
    if (aendern('Schnupperdienste', Object.assign({ ID: s.ID, Freiwilliger_ID: s.Freiwilliger_ID }, neu))) { render(); rueckgaengig((art === 'ang' ? 'Angekündigt am ' : 'Erinnert am ') + kurz(heute()), [['Schnupperdienste', alt]]); }
  }

  // ── Schnupperdienst eintragen ───────────────────────────────
  function ostern(y) { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114; return isoDatum(new Date(y, Math.floor(n / 31) - 1, (n % 31) + 1)); }
  // Gesetzliche Feiertage in Österreich (24.12. und 31.12. sind normale Tage)
  function feiertag(s) {
    const fix = { '01-01': 'Neujahr', '01-06': 'Heilige Drei Könige', '05-01': 'Staatsfeiertag', '08-15': 'Mariä Himmelfahrt', '10-26': 'Nationalfeiertag', '11-01': 'Allerheiligen', '12-08': 'Mariä Empfängnis', '12-25': 'Christtag', '12-26': 'Stefanitag' };
    if (fix[s.slice(5)]) return fix[s.slice(5)];
    const o = ostern(+s.slice(0, 4)), bew = {};
    bew[addTage(o, 1)] = 'Ostermontag'; bew[addTage(o, 39)] = 'Christi Himmelfahrt'; bew[addTage(o, 50)] = 'Pfingstmontag'; bew[addTage(o, 60)] = 'Fronleichnam';
    return bew[s] || '';
  }
  function frei(s) { const w = alsDatum(s).getDay(); return w === 0 || w === 6 || !!feiertag(s); }
  // Tag 08–19; Nacht 19–06, endet 08 Uhr, wenn der nächste Morgen Samstag, Sonntag oder Feiertag ist
  function zeiten(s, art) { if (art === 'Tag') return { von: '08:00', bis: '19:00' }; return { von: '19:00', bis: frei(addTage(s, 1)) ? '08:00' : '06:00' }; }
  function tagArt(s) { const f = feiertag(s); if (f) return 'Feiertag (' + f + ')'; const w = alsDatum(s).getDay(); return w === 0 || w === 6 ? 'Wochenende' : 'Werktag'; }
  function seiteDienst(id, nr) {
    const f = fw(decodeURIComponent(id || ''));
    if (!f) return kopf('Schnupperdienst', '', { zurueck: '#/leute' }) + '<main class="inhalt"><div class="karte">Diese Person gibt es nicht (mehr).</div></main>';
    if (!S.form || S.form.fid !== f.ID || S.form.nr !== nr) {
      const s = dienst(f, nr);
      S.form = { fid: f.ID, nr: nr, datum: s ? s.Datum : '', art: s ? s.Art : '', von: s ? s.Von : '', bis: s ? s.Bis : '', war: s ? s.Erledigt || '' : '', fehler: '', da: !!s };
    }
    const F = S.form, vor = F.datum && F.art ? zeiten(F.datum, F.art) : null;
    let h = kopf(nr + '. Schnupperdienst', name(f), { zurueck: '#/person/' + encodeURIComponent(f.ID), hilfe: 'dienst' }) + '<main class="inhalt"><div class="karte dienst-form">';
    h += '<label class="feld">Datum<input type="date" id="d-datum" value="' + esc(F.datum) + '"></label>' + (F.datum ? '<div class="klein unter-feld">' + esc(langTag(F.datum) + ' · ' + tagArt(F.datum)) + '</div>' : '');
    h += '<div class="fett">Dienst</div><div class="zwei">' + ['Tag', 'Nacht'].map((a) => '<button class="knopf gross-k' + (F.art === a ? ' gewaehlt' : '') + '" data-act="d-art" data-art="' + a + '" aria-pressed="' + (F.art === a) + '">' + a + 'dienst</button>').join('') + '</div>';
    if (F.art === 'Tag' && F.datum && !frei(F.datum)) h += '<div class="hinweis-gelb">Ausnahme: Tagdienst unter der Woche. Bitte die Zeit prüfen.</div>';
    h += '<div class="zwei"><label class="feld">Von<input type="time" id="d-von" value="' + esc(F.von) + '"></label><label class="feld">Bis<input type="time" id="d-bis" value="' + esc(F.bis) + '"></label></div>';
    if (vor) h += '<div class="klein unter-feld">' + esc(F.von !== vor.von || F.bis !== vor.bis ? 'Von Hand geändert (Vorschlag: ' + vor.von + '–' + vor.bis + ')' : F.art === 'Nacht' ? 'Nacht bis ' + vor.bis + ' Uhr, weil ' + langTag(addTage(F.datum, 1)) + (frei(addTage(F.datum, 1)) ? ' frei ist (' + tagArt(addTage(F.datum, 1)) + ')' : ' ein Werktag ist') : 'Vorschlag übernommen') + '</div>';
    if (F.datum && F.datum <= heute()) h += '<div class="fett">Hat stattgefunden?</div><div class="drei">' + [['', 'Geplant'], ['ja', 'War da'], ['nein', 'Nicht gekommen']].map((w) => '<button class="knopf' + ((F.war || '') === w[0] ? ' gewaehlt' : '') + '" data-act="d-war" data-w="' + w[0] + '" aria-pressed="' + ((F.war || '') === w[0]) + '">' + w[1] + '</button>').join('') + '</div>';
    if (F.fehler) h += '<div class="fehlertext">' + esc(F.fehler) + '</div>';
    h += '<button class="knopf haupt breit gross-k" data-act="d-speichern">Speichern</button>';
    if (F.da) h += '<button class="dezent loeschen-link" data-act="d-entfernen">Schnupperdienst entfernen</button>';
    return h + '</div></main>';
  }

  // ── Person anlegen ──────────────────────────────────────────
  function seiteNeu() {
    if (!S.form || S.form.typ !== 'neu') S.form = { typ: 'neu', praktikum: null, grund: '' };
    const F = S.form, test = testmodus();
    let h = kopf(test ? 'Neue Testperson' : 'Neue Person', 'FWKO', { zurueck: '#/leute', hilfe: 'neu' }) + '<main class="inhalt"><form class="karte" data-form="neu" novalidate>';
    h += '<div class="felder2">' + feld('Vorname', 'Vorname', F.Vorname, 'text', 'autocomplete="off"') + feld('Nachname', 'Nachname', F.Nachname, 'text', 'autocomplete="off"') + '</div>' + telefonFeld(F.Telefon || '');
    h += '<div class="fett">Praktikum (Volontariat)?</div><div class="zwei">' + [[true, 'Ja'], [false, 'Nein']].map((x) => '<button type="button" class="knopf' + (F.praktikum === x[0] ? ' gewaehlt' : '') + '" data-act="neu-prakt" data-w="' + x[0] + '" aria-pressed="' + (F.praktikum === x[0]) + '">' + x[1] + '</button>').join('') + '</div>';
    if (test) h += '<div class="hinweis-gelb">Testmodus: Die Person wird als Testperson angelegt. Kein Grund nötig. Sichtbar nur im Testmodus, in der Volo-App mit „Test“.</div>';
    else h += '<label class="feld">Warum nicht über die Tablet-App?<select name="grund" data-wahl="neu-grund"><option value="">Bitte wählen …</option>' + GRUENDE_HAND.map((g) => '<option' + (F.grund === g ? ' selected' : '') + '>' + esc(g) + '</option>').join('') + '</select></label>' +
      feld('Erklärung' + (F.grund === 'Sonstiges' ? ' (Pflicht)' : ' (freiwillig)'), 'erkl', F.erkl, 'text', 'placeholder="z. B. Tablet war beim Laden" maxlength="120"') +
      '<div class="klein">Ohne Tablet fehlen die 4 Formulare und das Foto. Sie stehen dann einzeln bei den Unterlagen zum Abhaken. Mit „Ja“ erscheint die Person auch in der Volo-App.</div>';
    if (F.fehler) h += '<div class="fehlertext">' + esc(F.fehler) + '</div>';
    return h + '<button class="knopf haupt breit gross-k" type="submit">Anlegen</button></form></main>';
  }
  function neuFormLesen() {
    const f = document.querySelector('form[data-form="neu"]'); if (!f || !S.form) return;
    const fd = new FormData(f);
    S.form.Vorname = fd.get('Vorname') || ''; S.form.Nachname = fd.get('Nachname') || ''; S.form.Telefon = fd.get('Telefon') || ''; S.form.land = fd.get('Tel_Land') || 'AT';
    if (fd.has('erkl')) S.form.erkl = fd.get('erkl') || '';
  }

  // ── Mehr, Mein Gerät, Team, Verbindungen, Erinnerungen ─────
  function eintrag(href, text, extra, act) {
    return (act ? '<button data-act="' + act + '">' : '<a href="' + href + '">') + '<span class="wachsen">' + text + (extra ? '<span class="klein" style="display:block;font-weight:500">' + extra + '</span>' : '') + '</span><span class="pfeil">›</span>' + (act ? '</button>' : '</a>');
  }
  function seiteMehr() {
    let h = kopf('Mehr', S.auth.ich.Name + ' · ' + S.auth.ich.Rolle, { zurueck: '#/leute', hilfe: 'mehr' }) + '<main class="inhalt">';
    h += '<div class="karte menue">' + eintrag('#/anleitung', 'Hilfe und Anleitung', '6 Kapitel mit Suche, Kurzanleitung, Versionen') + eintrag('#/geraet', 'Mein Gerät', 'Benachrichtigungen, Schrift, PIN') + '</div>';
    if (istAdmin()) {
      const t = testmodus();
      h += '<div class="abschnitt">Nur Admin</div><div class="karte menue">' + eintrag('#/team', 'Team', 'Admin, FWKO – einladen und verwalten') + eintrag('#/verbindungen', 'Verbindungen', 'Doks-App, Volo-App') + eintrag('#/erinnerungen', 'Erinnerungen', 'Wer bekommt welche Benachrichtigung') +
        '<button data-act="testmodus"><span class="wachsen">Testmodus auf diesem Handy<span class="klein" style="display:block;font-weight:500">Nur hier lassen sich Testpersonen anlegen und sehen</span></span>' + pill(t ? 'st-gelb-test' : 'st-grau', t ? 'an' : 'aus') + '</button></div>';
    }
    return h + '<div class="klein mitte">FWKO-App · Version ' + APP_VERSION + '</div></main>';
  }
  function seiteGeraet() {
    const schrift = lade(LS.schrift, 1);
    let h = kopf('Mein Gerät', 'Mehr', { zurueck: '#/mehr', hilfe: 'mehr' }) + '<main class="inhalt">';
    h += '<div class="abschnitt">Benachrichtigungen</div>' + pushKarte();
    h += '<div class="abschnitt">Schriftgröße</div><div class="auswahl">' + [1, 2, 3].map((x) => '<button class="chip ' + (schrift === x ? 'an' : '') + '" data-act="schrift" data-s="' + x + '" style="font-size:' + (0.85 + x * 0.12) + 'rem">' + ['Normal', 'Groß', 'Sehr groß'][x - 1] + '</button>').join('') + '</div>';
    h += '<div class="abschnitt">Abgleich</div><div class="karte"><div>' + (S.letzterSync ? 'Zuletzt abgeglichen: ' + esc(zeitstempel(S.letzterSync)) : 'Noch nicht abgeglichen') + '</div>' +
      '<div class="klein">' + S.queue.length + ' Änderung' + (S.queue.length === 1 ? '' : 'en') + ' warten' + (S.syncFehler ? ' · Fehler: ' + esc(S.syncFehler) : '') + '</div><button class="knopf" data-act="abgleich">Jetzt abgleichen</button>' +
      (S.fehlerOps.length ? '<div class="hinweis-box" style="background:#FCE4E4;color:#7A1018">' + S.fehlerOps.length + ' Änderung(en) wurden abgelehnt, zuletzt: ' + esc(S.fehlerOps[S.fehlerOps.length - 1].fehler) + ' <button class="knopf klein-k" data-act="fehler-leeren">Ausblenden</button></div>' : '') + '</div>';
    h += '<div class="abschnitt">Gerät</div><div class="karte menue">' + eintrag('', 'PIN ändern', '', 'pin-aendern') + '<button data-act="abmelden" style="color:#A3141E">Dieses Gerät abmelden</button></div>';
    return h + '</main>';
  }
  function einladungNachricht(L) {
    const code = (L.link.match(/einladung=([a-z0-9]+)/i) || [])[1] || '';
    return 'Hallo ' + L.name + '! Hier ist deine Einladung zur FWKO-App der RK-Ortsstelle Seiersberg (gilt 48 Stunden, nur einmal verwendbar).\n\n' +
      'iPhone (Safari):\n1. Link öffnen: ' + L.link + '\n2. Unten auf Teilen tippen (Quadrat mit Pfeil) → „Zum Home-Bildschirm“ → „Hinzufügen“.\n3. Die App über das neue Symbol am Startbildschirm öffnen und den Code ' + code + ' eingeben.\n4. Eine 4-stellige PIN festlegen – fertig.\n\n' +
      'Android (Chrome):\n1. Link öffnen: ' + L.link + '\n2. Eine 4-stellige PIN festlegen.\n3. Menü ⋮ oben rechts → „App installieren“ (oder „Zum Startbildschirm hinzufügen“).\n\n' +
      'Ab dann die App immer über das Symbol am Startbildschirm öffnen. Bei Fragen einfach melden!';
  }
  function seiteTeam() {
    if (!istAdmin()) return kopf('Team', '', { zurueck: '#/mehr' }) + '<main class="inhalt"><div class="leer">Nur für den Admin.</div></main>';
    let h = kopf('Team', 'Mehr', { zurueck: '#/mehr', hilfe: 'mehr' }) + '<main class="inhalt">';
    if (S.einladungLink) {
      const L = S.einladungLink, code = (L.link.match(/einladung=([a-z0-9]+)/i) || [])[1] || '';
      h += '<div class="karte gelb"><div class="fett">Einladung für ' + esc(L.name) + '</div><div class="klein">Gültig bis ' + esc(zeitstempel(L.bis)) + ', nur einmal verwendbar. Code: <b>' + esc(code) + '</b></div><div style="word-break:break-all;font-size:0.9rem">' + esc(L.link) + '</div>' +
        '<div class="knopfreihe"><a class="knopf haupt" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(einladungNachricht(L)) + '">Per WhatsApp schicken</a><button class="knopf" data-act="kopieren" data-text="' + esc(einladungNachricht(L)) + '">Kopieren</button></div></div>';
    }
    D().Nutzer.filter((n) => n.Aktiv !== 'geloescht').forEach((n) => {
      const r = ROLLEN.find((x) => x[0] === n.Rolle);
      h += '<div class="karte"><div><div class="gross">' + esc(n.Name) + '</div><div class="klein">' + esc(n.Rolle) + (n.Aktiv === 'nein' ? ' · gesperrt' : '') + (r ? '<br>' + esc(r[1]) : '') + '</div></div>' +
        '<div class="knopfreihe"><button class="knopf" data-act="einladen" data-id="' + esc(n.ID) + '">' + (n.Aktiv === 'nein' ? 'Neu einladen' : 'Gerät hinzufügen') + '</button>' +
        '<button class="knopf" data-act="nutzer-name" data-id="' + esc(n.ID) + '">Name ändern</button>' +
        (n.ID !== S.auth.ich.ID ? '<button class="knopf" data-act="nutzer-rolle" data-id="' + esc(n.ID) + '">Rolle ändern</button>' : '') +
        (n.ID !== S.auth.ich.ID && n.Aktiv !== 'nein' ? '<button class="knopf" data-act="sperren" data-id="' + esc(n.ID) + '">Sperren</button>' : '') + '</div>' +
        (n.ID !== S.auth.ich.ID ? '<button class="dezent loeschen-link" data-act="nutzer-loeschen" data-id="' + esc(n.ID) + '">Nutzer löschen</button>' : '') + '</div>';
    });
    return h + '<div class="klein">Einladungen, Sperren und Löschen brauchen eine Internetverbindung.</div><button class="knopf haupt breit" data-act="nutzer-neu">' + ICON.plus + 'Nutzer einladen</button></main>';
  }
  function seiteVerbindungen() {
    if (!istAdmin()) return kopf('Verbindungen', '', { zurueck: '#/mehr' }) + '<main class="inhalt"><div class="leer">Nur für den Admin.</div></main>';
    const V = S.verb;
    if (!V || Date.now() - (V.am || 0) > 60000) verbindungenLaden();
    let h = kopf('Verbindungen', 'Mehr', { zurueck: '#/mehr', hilfe: 'mehr' }) + '<main class="inhalt">';
    if (!V || !V.daten) return h + '<div class="karte"><div class="klein">' + (V && V.fehler ? esc(V.fehler) : 'Wird geladen …') + '</div></div></main>';
    const d = V.daten;
    h += '<div class="karte' + (d.doks.eingerichtet ? '' : ' gelb') + '"><div class="fett">Doks-App (Tablet) → hier</div><div class="klein">' + (d.doks.eingerichtet ? 'Eingerichtet. Letzte Meldung: ' + esc(d.doks.letzte || 'noch keine') : 'Noch nicht eingerichtet (verbindungenEinrichten im Apps Script).') + '</div></div>';
    h += '<div class="karte' + (!d.volo.eingerichtet || d.volo.wartet ? ' gelb' : ' gruen') + '"><div class="fett">Hier → Volo-App (nur Praktikanten)</div><div class="klein">' + (d.volo.eingerichtet ? 'Eingerichtet. Zuletzt gesendet: ' + esc(d.volo.letzter || 'noch nie') + (d.volo.wartet ? '<br><b>' + d.volo.wartet + ' Meldung(en) warten</b> – werden stündlich wiederholt' + (d.volo.fehler ? ' (' + esc(d.volo.fehler) + ')' : '') : '<br>Nichts wartet.') : 'Noch nicht eingerichtet (VOLO_URL, voloVerbindungTesten).') + '</div>' +
      (d.volo.eingerichtet ? '<button class="knopf" data-act="volo-jetzt"' + (V.laeuft ? ' disabled' : '') + '>' + (V.laeuft ? 'Wird gesendet …' : 'Alle Praktikanten jetzt an die Volo-App') + '</button>' : '') + '</div>';
    h += '<div class="karte"><div class="fett">Fotos</div><div class="klein">' + (d.fotos ? 'Ordner „Fotos“ ist eingerichtet. Fotos liegen nur dort, nie im Abgleich.' : 'Ordner „Fotos“ fehlt noch (einrichten im Apps Script).') + '</div></div>';
    return h + '<div class="klein">Schnittstelle Version ' + esc(d.version) + ' · App ' + APP_VERSION + '</div></main>';
  }
  async function verbindungenLaden() {
    S.verb = Object.assign(S.verb || {}, { am: Date.now() });
    try { const r = await api({ action: 'verbindungen', key: S.auth.key }); S.verb = r.ok ? { am: Date.now(), daten: r } : { am: Date.now(), fehler: r.fehler || 'Nicht möglich' }; }
    catch (e) { S.verb = { am: Date.now(), fehler: 'Dafür braucht es Internet.' }; }
    if (route()[0] === 'verbindungen' && !S.modal) render();
  }
  const PUSH_THEMEN = [['erstgespraech', 'Neu aus dem Erstgespräch', 'sofort, wenn das Tablet eine Person meldet (Testpersonen nur an den Admin)'], ['bezirk', 'Schon an den Bezirk geschickt?', 'am Tag nach „alles da“, dann alle 3 Tage'],
    ['dienste', 'Schnupperdienste', 'am Vortag mit „Per WhatsApp erinnern“; „stattgefunden?“ am Tag danach, dann montags'], ['unterlagen', 'Unterlagen fehlen noch', 'montags gesammelt'],
    ['erinnern', 'Nochmal an Unterlagen erinnern?', '7 Tage nach „Per WhatsApp erinnern“, wenn noch etwas fehlt – dann wieder alle 7 Tage'],
    ['steckbrief', 'Steckbrief noch in die Gruppe schicken?', 'am Tag nach der Community, dann alle 3 Tage (Testpersonen nur an den Admin)']];
  const PUSH_ROLLEN = ['Admin', 'FWKO'];
  function pushRegeln() {
    let r = {}; try { r = JSON.parse(einstellung('Push_Regeln', '{}')) || {}; } catch (e) { r = {}; }
    const o = {}; PUSH_THEMEN.forEach((t) => { o[t[0]] = Array.isArray(r[t[0]]) ? r[t[0]].filter((x) => PUSH_ROLLEN.indexOf(x) >= 0) : ['FWKO']; }); return o;
  }
  function seiteErinnerungen() {
    if (!istAdmin()) return kopf('Erinnerungen', '', { zurueck: '#/mehr' }) + '<main class="inhalt"><div class="leer">Nur für den Admin.</div></main>';
    const regeln = pushRegeln(), uhr = einstellung('Erinnerung_Uhrzeit', '07:00');
    return kopf('Erinnerungen', 'Mehr', { zurueck: '#/mehr', hilfe: 'mehr' }) + '<main class="inhalt"><div class="klein">Gilt für alle Geräte mit eingeschalteten Benachrichtigungen. Braucht Internet.</div>' +
      '<form data-form="einst-push" style="display:flex;flex-direction:column;gap:0.625rem"><div class="karte">' + auswahlFeld('Uhrzeit der Erinnerungen', 'Erinnerung_Uhrzeit', Array.from({ length: 17 }, (_, i) => pad(i + 5) + ':00').map((u) => [u, u + ' Uhr']), uhr) + '<div class="klein">Kommt nur, wenn etwas ansteht.</div></div>' +
      waTexteKarte() + '<div class="abschnitt">Wer bekommt was?</div>' + PUSH_THEMEN.map((t) => '<div class="karte" style="gap:0.45rem"><div><div class="fett">' + esc(t[1]) + '</div><div class="klein">' + esc(t[2]) + '</div></div><div class="auswahl">' +
        PUSH_ROLLEN.map((r) => '<label class="chip"><input type="checkbox" name="' + t[0] + '" value="' + esc(r) + '"' + (regeln[t[0]].indexOf(r) >= 0 ? ' checked' : '') + ' style="accent-color:#C8001A">' + esc(r) + '</label>').join('') + '</div></div>').join('') +
      '<button class="knopf haupt breit" type="submit">Speichern</button></form></main>';
  }

  // seit 0.4.0: Treffpunkt und Hinweis für die WhatsApp-Texte zum Schnupperdienst (leer = Standard), mit Vorschau
  const WA_BEISPIEL = () => ({ f: { Vorname: 'Lena' }, s: { Nr: 1, Datum: addTage(heute(), 2), Art: 'Nacht', Von: '19:00', Bis: '06:00' } });
  function waTexteKarte() {
    const b = WA_BEISPIEL();
    return '<div class="abschnitt">WhatsApp-Texte (Schnupperdienst)</div><div class="karte">' +
      feld('Treffpunkt (Adresse)', 'WA_Treffpunkt', einstellung('WA_Treffpunkt', ''), 'text', 'id="wa-ort" maxlength="150" placeholder="' + esc(WA_ORT) + ', Straße Nr."') +
      '<label class="feld">Hinweis<textarea name="WA_Hinweis" id="wa-hin" maxlength="300">' + esc(einstellung('WA_Hinweis', '') || WA_HINWEIS) + '</textarea></label>' +
      '<div class="klein">Datum, Tag oder Nacht, Uhrzeit, Vorname der Person und dein Vorname setzt die App selbst ein. Vor dem Senden lässt sich der Text in WhatsApp noch ändern.</div>' +
      '<div class="fett">Vorschau Ankündigung (Beispiel)</div><div class="wa-vorschau" id="wa-v1">' + esc(ankText(b.f, b.s)) + '</div>' +
      '<div class="fett">Vorschau Erinnerung am Vortag (Beispiel)</div><div class="wa-vorschau" id="wa-v2">' + esc(dienstErinnerText(b.f, b.s)) + '</div></div>';
  }
  function waVorschauNeu() {
    const o = document.getElementById('wa-ort'), hi = document.getElementById('wa-hin'), b = WA_BEISPIEL();
    if (!o || !hi) return;
    const t = waTeile(o.value, hi.value);
    document.getElementById('wa-v1').textContent = ankText(b.f, b.s, t);
    document.getElementById('wa-v2').textContent = dienstErinnerText(b.f, b.s, t);
  }

  // ── Hilfe, Anleitung, Kurzanleitung, Versionen ──────────────
  // seit 0.5.0: ganze Anleitung wie in der Volo-App, 6 Kapitel entlang des Ablaufs (Entwurf Fassung 2, freigegeben 14.12.2026)
  // [Titel, Untertitel (Kachel), Zeichen, Punkte]
  const ANLEITUNG = [
    ['Erste Schritte', 'Anmelden, Aufbau, Benachrichtigungen', '①', [
      ['Anmelden', 'Du bekommst vom Admin einen Einladungslink (48 Stunden gültig, nur einmal verwendbar). Link am Handy öffnen, eine 4-stellige PIN zweimal eingeben – fertig. Ab dann öffnest du die App mit dieser PIN. Nach 10 Minuten im Hintergrund fragt sie wieder danach.'],
      ['Installieren', 'Android (Chrome): Menü ⋮ → „App installieren“. iPhone (Safari): Teilen → „Zum Home-Bildschirm“. Am iPhone gehen Benachrichtigungen nur so.'],
      ['Aufbau', 'Unten wechselst du zwischen „Meine Leute“ und „Mehr“. Die rote Zahl an „Meine Leute“ zeigt, wie viele Personen gerade etwas von dir brauchen. Oben rechts öffnet „?“ die Hilfe zur Seite, der Pfeil links führt zurück.'],
      ['Benachrichtigungen', 'Mehr → Mein Gerät → „Benachrichtigungen einschalten“. Neue Personen aus dem Erstgespräch kommen sofort, Erinnerungen morgens – nur wenn etwas ansteht. Antippen führt direkt zur Person, wenn es nur um eine geht.'],
      ['Ohne Internet', 'Der Punkt oben im roten Kopf zeigt den Abgleich: grün = aktuell, gelb = Änderungen warten, grau = offline. Ohne Internet speichert die App alles am Handy und schickt es später. Antippen gleicht sofort ab.']]],
    ['Meine Leute', 'Liste, Farben, Personenkarte', '②', [
      ['Die Liste', 'Jede Person aus dem Erstgespräch steht von selbst hier – eine Zeile mit Foto, Name und Stand rechts, darunter was als Nächstes ansteht. „Zeigen“ wechselt zwischen Offen, Abgeschlossen und Alle.'],
      ['Farben', 'Gelb „2 von 4“: Unterlagen fehlen. Grün „Alles da“: an den Bezirk weiterleiten. Blau „Community“: noch in die WhatsApp-Community aufnehmen. Lila „Steckbrief“: noch in die Gruppe schicken. Grau: fertig oder beendet.'],
      ['Kennzeichen', '„Volo“: macht ein Praktikum, steht auch in der Volo-App. „Test“: Testperson. Orange „in Volo beendet“: dort beendet, hier läuft sie weiter.'],
      ['Ganz oben', 'Rückfragen aus der Volo-App, am Vortag „Morgen Schnupperdienst“ und die grüne Karte „… bereit für den Bezirk“.'],
      ['Personenkarte', 'Person antippen: oben Foto, Stand und Angaben (antippen zum Ändern), „Anrufen“ und „WhatsApp“. Darunter die Schritte – Formulare, Unterlagen, Schnupperdienste, An den Bezirk, Community und, wenn es einen gibt, Steckbrief.'],
      ['Person anlegen', '„+ Person“ nur für jemanden, der nicht am Tablet war. Der Grund ist Pflicht und steht danach auf der Karte. Die 4 Formulare (Papier) und das Foto stehen dann bei den Unterlagen. Mit „Praktikum: Ja“ erscheint die Person auch in der Volo-App.']]],
    ['Unterlagen und Bezirk', 'Schritte 1, 2 und 4', '③', [
      ['Formulare und Foto', 'Die 4 Formulare und das Foto vom Tablet kommen automatisch in dein RK-Postfach – das Foto zweimal: „Foto_Nachname-Vorname“ (Ausweisfoto 600 × 800) und „Foto-HQ_Nachname-Vorname“ (volle Qualität). Hier erscheint es als kleines Bild bei der Person – antippen vergrößert es.'],
      ['Eintrittsdatum', 'Bleibt im Personaldatenblatt leer – das trägt der Bezirk ein. Adresse und Beruf sind schon gedruckt eingetragen.'],
      ['Abhaken', 'Was die Person nachreicht (Attest, Zeugnis, Strafregister, Ausweis), antippen, sobald du es hast – das heutige Datum wird eingetragen. Gleich danach gibt es „Rückgängig“. Nochmal antippen: Datum ändern oder „Doch nicht da – entfernen“.'],
      ['Foto nachholen', 'Fehlt das Foto: „Foto mit dem Handy machen“ (Hochformat, Kopf und Schultern, braucht Internet) oder „Foto kam anders – nur abhaken“.'],
      ['Per WhatsApp erinnern', 'Fehlt noch etwas, öffnet „Per WhatsApp erinnern“ WhatsApp mit fertigem Text – du drückst nur noch Senden. Nach 7 Tagen erinnert dich die App, falls noch etwas fehlt. Ohne Handynummer: zuerst oben bei den Angaben eintragen.'],
      ['An den Bezirk', 'Ist alles da, wird die Person grün: alles gemeinsam aus deinem RK-Postfach an den Bezirk schicken (4 Formulare, Foto, Nachgereichtes), dann „Ja, heute weitergeleitet“. Bis dahin erinnert dich die App am Tag danach und dann alle 3 Tage. „Weitergeleitet am …“ antippen: Datum ändern oder zurücknehmen.']]],
    ['Schnupperdienste', 'Schritt 3: eintragen, ankündigen', '④', [
      ['Eintragen', '„+ eintragen“: Datum wählen, Tag oder Nacht antippen – die Zeit wird vorgeschlagen (Nacht 19–06, vor Samstag, Sonntag oder Feiertag 19–08; Tag 08–19, unter der Woche nur als Ausnahme). Speichern.'],
      ['Höchstens 2', 'Bis alle Unterlagen da sind, sind höchstens 2 Dienste erlaubt. Danach plant die Dienstplanung weiter.'],
      ['Ankündigen', '„Per WhatsApp ankündigen“ öffnet WhatsApp mit Datum, Uhrzeit, Treffpunkt und Kleidung. Danach steht „Angekündigt am …“. Termin danach geändert? Ein gelber Hinweis erinnert dich, nochmal anzukündigen.'],
      ['Am Vortag', 'Am Tag davor kommt eine Benachrichtigung, oben in „Meine Leute“ steht „Morgen Schnupperdienst“ mit „Per WhatsApp erinnern“.'],
      ['Danach', 'Dienst antippen: „War da“ oder „Nicht gekommen“. Bis dahin erinnert dich die App.']]],
    ['Abschluss', 'Community, Steckbrief, Beenden', '⑤', [
      ['WhatsApp-Community', 'Erst wenn alles da und weitergeleitet ist, wird der Knopf frei (vorher grau mit Schloss – auch in der Volo-App). Person aufnehmen, dann „In Community aufgenommen“. Praktikanten sind damit in der Volo-App „In Ausbildung“.'],
      ['Steckbrief in die Gruppe', 'Hat die Person am Tablet Ja zum Steckbrief gesagt, folgt Schritt 6: „Steckbrief teilen“ → WhatsApp → eure Gruppe. Zurück in der App „Ja, geschickt“ – erst dann ist die Person fertig. Danach löscht die App ihre Kopie (die Mail an den Admin bleibt). Bis dahin erinnert dich die App am Tag nach der Community und dann alle 3 Tage. Einen Steckbrief gibt es nur, wenn die Person am Tablet zugestimmt hat.'],
      ['Ohne Steckbrief', 'Will die Person doch nicht vorgestellt werden: „Ohne Steckbrief abschließen“. Der Steckbrief geht nicht in die Gruppe und wird gelöscht.'],
      ['Kein Interesse mehr', 'Unten auf der Personenkarte, mit Grund. Die Person bleibt unter „Abgeschlossen“ und lässt sich wieder aufnehmen. Bei Praktikanten fragt die Volo-App mit – und umgekehrt fragt diese App, wenn jemand in der Volo-App beendet wurde („Ja, auch hier“ oder „Nein, bleibt“).'],
      ['Löschen', '„Fehleintrag löschen“ nur für doppelt oder vertippt angelegte Personen, mit „Rückgängig“. Testpersonen: „Testperson löschen“ entfernt sie hier, in der Volo-App und samt Foto – 6 Sekunden lang gibt es „Rückgängig“.']]],
    ['Hilfe und Admin', 'Häufige Fragen, Mein Gerät, Admin', '⑥', [
      ['Person aus dem Erstgespräch fehlt', 'Kurz warten und den Punkt oben antippen. Fehlt sie nach einer Stunde noch, Sebastian Bescheid geben.'],
      ['Alte Version', 'App ganz schließen und mit Internet neu öffnen. Die Version steht unter Mehr → Hilfe und Anleitung → Versionen.'],
      ['Etwas falsch abgehakt', 'Gleich danach „Rückgängig“, sonst die Zeile nochmal antippen und entfernen oder zurücknehmen.'],
      ['Steckbrief lässt sich nicht teilen', 'Dann speichert die App die Datei (Downloads). In WhatsApp in der Gruppe: Büroklammer → Dokument → Steckbrief wählen.'],
      ['PIN', 'Ändern: Mehr → Mein Gerät → „PIN ändern“. Vergessen: nach drei Fehlversuchen „Gerät abmelden“ und beim Admin eine neue Einladung holen.'],
      ['Mein Gerät', 'Benachrichtigungen, Schriftgröße (Normal, Groß, Sehr groß), Abgleich, PIN ändern, Gerät abmelden.'],
      ['Nur Admin', 'Team (einladen, sperren, löschen), Verbindungen zu Tablet und Volo-App, Erinnerungen (Uhrzeit, wer bekommt was, Treffpunkt und Hinweis für die WhatsApp-Texte) und Testmodus nur auf diesem Handy.']]],
  ];
  // Welches Kapitel gehört zu welcher Seite („?“)
  const KAPITEL_FUER = { leute: 'Meine Leute', person: 'Unterlagen und Bezirk', dienst: 'Schnupperdienste', neu: 'Meine Leute', mehr: 'Hilfe und Admin', abschluss: 'Abschluss' };
  const KURZ = [
    ['Neue Person', 'Nach dem Erstgespräch am Tablet steht die Person von selbst in „Meine Leute“ (gelb). Du bekommst eine Benachrichtigung.'],
    ['Unterlagen', 'Person antippen → bei „2 · Unterlagen“ jedes Dokument antippen, sobald du es hast. Fehlt etwas: „Per WhatsApp erinnern“.'],
    ['Schnupperdienste', 'Bei „3“ Datum und Tag oder Nacht wählen → Speichern → „Per WhatsApp ankündigen“. Am Tag davor: „Per WhatsApp erinnern“. Höchstens 2, bis alles da ist. Danach „War da“ antippen.'],
    ['Alles da → Bezirk', 'Wird die Person grün: alles gemeinsam aus deinem RK-Postfach an den Bezirk schicken, dann „Ja, heute weitergeleitet“.'],
    ['Community', 'Erst wenn alles weitergeleitet ist: Person in die WhatsApp-Community aufnehmen → „In Community aufgenommen“.'],
    ['Steckbrief', 'Gibt es einen (lila): „Steckbrief teilen“ → WhatsApp → Gruppe → „Ja, geschickt“. Fertig!'],
    ['Kein Interesse', 'Ganz unten „Kein Interesse mehr“ mit Grund.'],
  ];
  function hilfeHtml(bereich) {
    const m = S.modal || {};
    let k = m.kapitel !== undefined ? m.kapitel : ANLEITUNG.findIndex((x) => x[0] === (KAPITEL_FUER[bereich] || 'Erste Schritte'));
    if (k < 0) k = 0;
    const kap = ANLEITUNG[k];
    return '<div class="abschnitt" style="margin-top:0">Anleitung · ' + esc(kap[0]) + '</div><div class="karte" style="gap:0;padding:0">' + kap[3].map((p) => '<div class="anl-punkt" style="padding-top:0.8rem"><div class="fett">' + esc(p[0]) + '</div><div>' + esc(p[1]) + '</div></div>').join('') + '</div>' +
      '<div class="klein">Weitere Kapitel:</div><div class="auswahl">' + ANLEITUNG.map((x, i) => (i === k ? '' : '<button class="chip" data-act="hilfe-kapitel" data-k="' + i + '">' + esc(x[0]) + '</button>')).join('') + '</div>' +
      '<div class="knopfreihe"><a class="knopf" href="#/anleitung" data-act="fenster-zu-link">Ganze Anleitung</a><button class="knopf haupt" data-act="fenster-zu">Schließen</button></div>' +
      '<div class="klein mitte"><a href="#/kurzanleitung" data-act="fenster-zu-link">Kurzanleitung</a> · <a href="#/versionen" data-act="fenster-zu-link">Versionen</a> · Version ' + APP_VERSION + '</div>';
  }
  function markiert(text, q) {
    if (!q) return esc(text);
    const i = text.toLowerCase().indexOf(q);
    return i < 0 ? esc(text) : esc(text.slice(0, i)) + '<mark>' + esc(text.slice(i, i + q.length)) + '</mark>' + esc(text.slice(i + q.length));
  }
  function anleitungHtml(q) {
    let h = '', treffer = 0;
    if (!q) h += '<div class="anl-kacheln">' + ANLEITUNG.map((k, i) => '<a class="anl-kachel" href="#/anleitung" data-act="anl-sprung" data-i="' + i + '"><span class="kz" aria-hidden="true">' + k[2] + '</span><b>' + esc(k[0]) + '</b><span class="klein">' + esc(k[1]) + '</span></a>').join('') + '</div>';
    ANLEITUNG.forEach((k, i) => {
      const punkte = k[3].filter((p) => !q || (k[0] + ' ' + p[0] + ' ' + p[1]).toLowerCase().indexOf(q) >= 0);
      if (!punkte.length) return;
      treffer += punkte.length;
      h += '<details class="anl" id="anl-' + i + '"' + (q ? ' open' : '') + '><summary>' + esc(k[0]) + '<span class="klein">' + punkte.length + '</span></summary><div class="anl-unter klein">' + esc(k[1]) + '</div>' +
        punkte.map((p) => '<div class="anl-punkt"><div class="fett">' + markiert(p[0], q) + '</div><div>' + markiert(p[1], q) + '</div></div>').join('') + '</details>';
    });
    if (q && !treffer) h += '<div class="karte leer-karte">Nichts gefunden.</div>';
    return h;
  }
  function seiteAnleitung() {
    return kopf('Hilfe und Anleitung', 'Version ' + APP_VERSION, { zurueck: '#/mehr', hilfe: 'mehr' }) + '<main class="inhalt"><div class="karte menue">' + eintrag('#/kurzanleitung', 'Kurzanleitung', 'Das Wichtigste auf einer Seite') + eintrag('#/versionen', 'Versionen', 'Was ist neu') + '</div>' +
      '<label class="suche">' + ICON.lupe + '<input type="search" id="anl-suche" placeholder="In der Anleitung suchen" aria-label="In der Anleitung suchen" value="' + esc(S.anlSuche) + '"></label>' +
      '<div id="anl-inhalt">' + anleitungHtml(S.anlSuche.trim().toLowerCase()) + '</div></main>';
  }
  function seiteKurz() {
    return kopf('Kurzanleitung', 'FWKO-App', { zurueck: '#/anleitung', hilfe: 'leute' }) + '<main class="inhalt"><div class="karte">' + KURZ.map((k, i) => '<div class="kurz-punkt"><span class="kurz-nr">' + (i + 1) + '</span><div><div class="fett">' + esc(k[0]) + '</div><div>' + esc(k[1]) + '</div></div></div>').join('') + '</div>' +
      '<div class="karte"><div class="fett">Farben</div><div>' + pill('st-gelb', 'Gelb') + ' Unterlagen fehlen · ' + pill('st-gruen', 'Grün') + ' alles da, weiterleiten · ' + pill('st-blau', 'Blau') + ' weitergeleitet, Community offen · ' + pill('st-lila', 'Lila') + ' Steckbrief noch in die Gruppe · ' + pill('st-grau', 'Grau') + ' fertig</div></div>' +
      '<div class="klein">Fragen? Sebastian (Admin) fragen. Das „?“ oben zeigt auf jeder Seite die passende Hilfe.</div></main>';
  }
  function seiteVersionen() {
    return kopf('Versionen', 'FWKO-App', { zurueck: '#/anleitung', hilfe: 'mehr' }) + '<main class="inhalt">' + VERSIONEN.map((v) => '<div class="karte"><div class="fett">Version ' + esc(v.v) + ' · ' + esc(lang(v.datum)) + '</div><ul style="margin:0;padding-left:1.2rem;display:flex;flex-direction:column;gap:0.35rem">' + v.punkte.map((p) => '<li>' + esc(p) + '</li>').join('') + '</ul></div>').join('') + '</main>';
  }

  // ── Fenster ─────────────────────────────────────────────────
  function fenster(titel, inhalt) {
    return '<div class="ueberlagerung" data-act="fenster-zu-hintergrund"><div class="fenster" role="dialog" aria-modal="true" aria-label="' + esc(titel) + '"><div class="fenster-kopf"><h2>' + esc(titel) + '</h2><button class="schliessen" data-act="fenster-zu" aria-label="Schließen">×</button></div>' + inhalt + '</div></div>';
  }
  function feld(label, nm, wert, typ, extra) { return '<label class="feld">' + esc(label) + '<input name="' + nm + '" type="' + (typ || 'text') + '" value="' + esc(wert || '') + '" ' + (extra || '') + '></label>'; }
  function auswahlFeld(label, nm, optionen, wert, extra) {
    return '<label class="feld">' + esc(label) + '<select name="' + nm + '" ' + (extra || '') + '>' + optionen.map((o) => { const v = Array.isArray(o) ? o[0] : o, t = Array.isArray(o) ? o[1] : o; return '<option value="' + esc(v) + '"' + (String(v) === String(wert) ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join('') + '</select></label>';
  }
  function fensterHtml() {
    const m = S.modal;
    switch (m.typ) {
      case 'hilfe': return fenster('Hilfe', hilfeHtml(m.bereich));
      case 'neu': return fenster('Neu in Version ' + APP_VERSION, '<ul style="margin:0;padding-left:1.2rem;display:flex;flex-direction:column;gap:0.5rem">' + NEU_IN_VERSION.map((t) => '<li>' + esc(t) + '</li>').join('') + '</ul><div class="knopfreihe"><button class="knopf haupt" data-act="fenster-zu">Verstanden</button></div>');
      case 'bild': {
        const f = fw(m.id); if (!f) return '';
        const g = S.gross[f.ID], b = g && g.v === f.Foto_Version ? g.b64 : fotoBild(f);
        return '<div class="bild-ueberlagerung" data-act="fenster-zu"><div class="bild-rahmen">' + (b ? '<img alt="Foto von ' + esc(name(f)) + '" src="data:image/jpeg;base64,' + b + '">' : '<span class="klein">Wird geladen …</span>') + '</div>' +
          '<b>' + esc(name(f)) + '</b><span class="klein">' + esc(f.Foto_Tablet === 'ja' ? 'Foto vom Tablet, Erstgespräch ' + kurz(f.Foto_am || f.Erstgespraech_am) : 'Foto vom ' + kurz(f.Foto_am)) + '</span>' +
          '<div class="knopfreihe"><button class="knopf" data-act="foto-neu" data-id="' + esc(f.ID) + '">Neues Foto machen</button><button class="knopf" data-act="fenster-zu">Schließen</button></div></div>';
      }
      case 'datum': {
        const f = fw(m.id); if (!f) return '';
        const d = m.art === 'doku' ? D().Dokumente.find((x) => x.ID === m.d) : null;
        const wert = m.art === 'doku' ? (erl(f, d) || {}).Erledigt_am : m.art === 'weiter' ? f.Weitergeleitet_am : f.Community_am;
        const titel = m.art === 'doku' ? d.Name : m.art === 'weiter' ? 'An den Bezirk' : 'Community';
        const frage2 = m.art === 'doku' ? 'Seit wann ist „' + d.Name + '“ da?' : m.art === 'weiter' ? 'Wann an den Bezirk weitergeleitet?' : 'Wann in die WhatsApp-Community aufgenommen?';
        return fenster(titel, '<form data-form="datum" style="display:flex;flex-direction:column;gap:0.75rem"><div class="klein">' + esc(frage2) + '</div>' + feld('Datum', 'datum', String(wert || '').slice(0, 10), 'date', 'max="' + heute() + '"') +
          '<button class="knopf haupt breit" type="submit">Speichern</button><button type="button" class="dezent loeschen-link" data-act="datum-weg">' + (m.art === 'doku' ? 'Doch nicht da – entfernen' : 'Zurücknehmen') + '</button></form>');
      }
      case 'dienst-vermerk': {
        const f = fw(m.id), s = f && dienst(f, m.nr); if (!s) return '';
        const ang = m.art === 'ang', am = ang ? s.Angekuendigt_am : s.Erinnert_am;
        return fenster(ang ? 'Angekündigt' : 'Erinnert', '<div class="klein">' + esc(s.Nr + '. Schnupperdienst · ' + langTag(s.Datum) + ' · ' + s.Art + ' ' + s.Von + '–' + s.Bis + ' · ' + (ang ? 'angekündigt' : 'erinnert') + ' am ' + kurz(am)) + '</div>' +
          (telefonWa(f.Telefon) ? '<button class="knopf gruen breit" data-act="' + (ang ? 'ankuendigen' : 'dienst-erinnern') + '" data-id="' + esc(f.ID) + '" data-nr="' + esc(s.Nr) + '">' + ICON.wa + (ang ? 'Nochmal ankündigen' : 'Nochmal erinnern') + '</button>' : '') +
          '<button class="dezent loeschen-link" data-act="dienst-vermerk-weg">Zurücknehmen (doch nicht ' + (ang ? 'angekündigt' : 'erinnert') + ')</button>');
      }
      case 'sb-frage': {
        const f = fw(m.id); if (!f) return '';
        return '<div class="frage-ueberlagerung" role="alertdialog" aria-modal="true"><div class="frage-fenster"><div class="frage-text"><p>Steckbrief in die Gruppe geschickt?</p>' +
          '<p class="frage-zusatz">Dann ist ' + esc(name(f)) + ' fertig. Die Kopie hier wird heute Nacht gelöscht.</p></div>' +
          '<div class="frage-knoepfe"><button type="button" class="knopf" data-act="fenster-zu">Noch nicht</button><button type="button" class="knopf haupt" data-act="sb-ja">Ja, geschickt</button></div></div></div>';
      }
      case 'sb-vermerk': {
        const f = fw(m.id); if (!f) return '';
        return fenster('Steckbrief', '<div class="klein">' + esc((f.Steckbrief_Art === 'ohne' ? 'Ohne Steckbrief abgeschlossen am ' : 'In die Gruppe geschickt am ') + kurz(f.Steckbrief_am) + (f.Steckbrief_von ? ' von ' + f.Steckbrief_von : '')) + '</div>' +
          (f.Steckbrief_Datei ? '<button class="dezent loeschen-link" data-act="sb-zurueck">Zurücknehmen (Steckbrief wieder offen)</button>' : '<div class="klein">Die Kopie in der App ist schon gelöscht. Der Steckbrief liegt noch in der Mail an den Admin.</div>'));
      }
      case 'foto-wahl': return fenster('Foto', '<div class="klein">Das Foto wurde am Tablet nicht gemacht.</div><button class="knopf haupt breit" data-act="foto" data-id="' + esc(m.id) + '">Foto mit dem Handy machen</button><button class="knopf breit" data-act="foto-nur-haken" data-id="' + esc(m.id) + '">Foto kam anders (z. B. per Mail) – nur abhaken</button>');
      case 'ende': return fenster('Kein Interesse mehr', '<form data-form="ende" style="display:flex;flex-direction:column;gap:0.75rem"><div class="klein">' + esc(name(fw(m.id))) + ' bleibt in der Liste (unter „Abgeschlossen“) und lässt sich jederzeit wieder aufnehmen.' + (fw(m.id).Praktikum === 'ja' ? ' Die Volo-App fragt, ob sie dort auch ausscheidet.' : '') + '</div>' +
        auswahlFeld('Grund', 'grund', GRUENDE, 'Kein Interesse') + feld('Kommentar (freiwillig)', 'kommentar', '', 'text', 'maxlength="200"') + '<button class="knopf haupt breit" type="submit">Kein Interesse mehr</button></form>');
      case 'angaben': {
        const f = fw(m.id);
        return fenster('Angaben ändern', '<form data-form="angaben" style="display:flex;flex-direction:column;gap:0.75rem"><div class="felder2">' + feld('Vorname', 'Vorname', f.Vorname, 'text', 'required') + feld('Nachname', 'Nachname', f.Nachname, 'text', 'required') + '</div>' + telefonFeld(f.Telefon) +
          auswahlFeld('Praktikum (Volontariat)', 'Praktikum', [['ja', 'Ja – auch in der Volo-App'], ['nein', 'Nein']], f.Praktikum === 'ja' ? 'ja' : 'nein') +
          '<label class="feld">Notiz (nur hier)<textarea name="Bemerkung" maxlength="500">' + esc(f.Bemerkung || '') + '</textarea></label><button class="knopf haupt breit" type="submit">Speichern</button></form>');
      }
      case 'nutzer-neu': return fenster('Nutzer einladen', '<form data-form="nutzer-neu" style="display:flex;flex-direction:column;gap:0.75rem">' + feld('Vor- und Nachname', 'name', '', 'text', 'required') + rolleWahl('FWKO') + '<button class="knopf haupt breit" type="submit">Einladung erstellen</button></form>');
      case 'nutzer-name': { const n = S.idx.nutzer[m.id] || {}; return fenster('Name ändern', '<form data-form="nutzer-name" style="display:flex;flex-direction:column;gap:0.75rem">' + feld('Vor- und Nachname', 'name', n.Name, 'text', 'required') + '<button class="knopf haupt breit" type="submit">Speichern</button></form>'); }
      case 'nutzer-rolle': { const n = S.idx.nutzer[m.id] || {}; return fenster('Rolle ändern', '<form data-form="nutzer-rolle" style="display:flex;flex-direction:column;gap:0.75rem">' + rolleWahl(n.Rolle) + '<button class="knopf haupt breit" type="submit">Speichern</button></form>'); }
      default: return '';
    }
  }
  function rolleWahl(aktuell) {
    return '<div class="feld">Rolle<div style="display:flex;flex-direction:column;gap:0.45rem">' + ROLLEN.map((r) =>
      '<label class="karte" style="flex-direction:row;align-items:center;gap:0.65rem;padding:0.65rem 0.8rem;cursor:pointer;border:1.5px solid #E2E2E2"><input type="radio" name="rolle" value="' + esc(r[0]) + '"' + (r[0] === aktuell ? ' checked' : '') + ' style="width:1.3rem;height:1.3rem;accent-color:#C8001A;flex:none"><span class="wachsen"><span class="fett" style="display:block">' + esc(r[0]) + '</span><span class="klein">' + esc(r[1]) + '</span></span></label>').join('') + '</div></div>';
  }

  // ── Aktionen ────────────────────────────────────────────────
  function rueckgaengig(text, kopien) { toast(text, 'Rückgängig', () => { aendernMehrere(kopien.map(([b, r]) => [b, r])); render(); }); }
  function setze(fid, werte, text) {
    const f = fw(fid); if (!f) return;
    const alt = { ID: fid }; Object.keys(werte).forEach((k) => { alt[k] = f[k] === undefined ? '' : f[k]; });
    if (aendern('Freiwillige', Object.assign({ ID: fid }, werte))) { render(); if (text) rueckgaengig(text, [['Freiwillige', alt]]); }
  }
  function statusOhneEnde(f) { return f.Community_am && !steckbriefOffen(f) ? STATUS.uebergeben : f.Community_am || f.Weitergeleitet_am ? STATUS.weiter : STATUS.aufnahme; }
  function dokuHaken(fid, did, datum) {
    const f = fw(fid), d = D().Dokumente.find((x) => x.ID === did);
    if (!f || !d) return;
    aendern('Erledigungen', { ID: 'E-' + fid + '-' + did, Freiwilliger_ID: fid, Dokument_ID: did, Erledigt_am: datum || heute(), Eingetragen_von: S.auth.ich.Name });
    render();
    toast(d.Name + ': da (' + kurz(datum || heute()) + ')', 'Rückgängig', () => { aendern('Erledigungen', { ID: 'E-' + fid + '-' + did, Freiwilliger_ID: fid }, 'delete'); render(); });
  }
  const AKTION = {
    pin: (el) => pinTaste(el.dataset.t),
    'ios-weiter': () => { S.iosWeiter = true; render(); },
    abmelden: () => abmelden(),
    'pin-aendern': () => { S.pinAendern = { schritt: 'alt', fehler: 0 }; S.pinEingabe = ''; render(); },
    'pin-aendern-ende': () => { S.pinAendern = null; S.pinEingabe = ''; render(); },
    abgleich: () => { if (!navigator.onLine) { toast('Keine Internetverbindung – die Änderungen bleiben am Handy gespeichert.'); return; } abgleich().then(() => { toast(S.syncFehler ? 'Fehler: ' + S.syncFehler : 'Abgeglichen.'); }); },
    'fehler-leeren': () => { S.fehlerOps = []; speichere(LS.fehler, []); render(); },
    hilfe: (el) => { S.modal = { typ: 'hilfe', bereich: el.dataset.bereich }; render(); },
    'fenster-zu': () => { S.modal = null; render(); },
    'fenster-zu-link': () => { S.modal = null; },
    'fenster-zu-hintergrund': (el, e) => { if (e.target === el) { S.modal = null; render(); } },
    schrift: (el) => { const s = +el.dataset.s; speichere(LS.schrift, s); schriftSetzen(s); render(); },
    testmodus: () => { const an = !testmodus(); speichere(LS.test, an); render(); toast(an ? 'Testmodus an – nur auf diesem Handy' : 'Testmodus aus'); },
    'push-ein': () => pushEin(),
    'push-aus': () => pushAus(),
    'push-test': async () => { try { const r = await api({ action: 'push_test', key: S.auth.key }); toast(r.ok && r.gesendet ? 'Test gesendet.' : 'Nicht möglich: ' + (r.fehler || 'kein Gerät angemeldet')); } catch (e) { toast('Dafür braucht es Internet.'); } },
    // Personenkarte
    bild: (el) => bildZeigen(el.dataset.id),
    foto: (el) => { S.modal = null; render(); fotoAufnehmen(el.dataset.id); },
    'foto-neu': (el) => { S.modal = null; render(); fotoAufnehmen(el.dataset.id); },
    'foto-nur-haken': (el) => { const f = fw(el.dataset.id), d = fotoDoku(f); S.modal = null; if (d) dokuHaken(f.ID, d.ID); else render(); },
    doku: (el) => {
      const f = fw(el.dataset.id), d = D().Dokumente.find((x) => x.ID === el.dataset.d);
      if (!f || !d) return;
      if (erl(f, d)) { S.modal = { typ: 'datum', art: 'doku', id: f.ID, d: d.ID }; render(); return; }
      if (d.Nur_ohne_Tablet_Foto === 'ja') { S.modal = { typ: 'foto-wahl', id: f.ID }; render(); return; }
      dokuHaken(f.ID, d.ID);
    },
    datum: (el) => { S.modal = { typ: 'datum', art: el.dataset.art, id: el.dataset.id }; render(); },
    'datum-weg': () => {
      const m = S.modal, f = fw(m.id); S.modal = null;
      if (m.art === 'doku') {
        const e = erl(f, D().Dokumente.find((x) => x.ID === m.d));
        aendern('Erledigungen', { ID: e.ID, Freiwilliger_ID: f.ID }, 'delete'); render();
        rueckgaengig('Entfernt.', [['Erledigungen', Object.assign({}, e)]]);
      } else if (m.art === 'weiter') setze(f.ID, { Weitergeleitet_am: '', Weitergeleitet_von: '', Status: f.Status === STATUS.beendet ? f.Status : f.Community_am ? STATUS.uebergeben : STATUS.aufnahme }, 'Weiterleitung zurückgenommen.');
      else setze(f.ID, { Community_am: '', Community_von: '', Status: f.Status === STATUS.beendet ? f.Status : f.Weitergeleitet_am ? STATUS.weiter : STATUS.aufnahme }, 'Community zurückgenommen.');
    },
    'weiter-ja': (el) => setze(el.dataset.id, { Weitergeleitet_am: heute(), Weitergeleitet_von: S.auth.ich.Name, Status: STATUS.weiter }, 'Weitergeleitet am ' + kurz(heute())),
    'community-ja': (el) => { const f = fw(el.dataset.id); if (!communityFrei(f)) { toast('Nicht möglich: erst wenn alles da und weitergeleitet ist.'); return; } const sb = steckbriefOffen(f); setze(f.ID, { Community_am: heute(), Community_von: S.auth.ich.Name, Status: sb ? STATUS.weiter : STATUS.uebergeben }, sb ? 'In Community – jetzt noch den Steckbrief in die Gruppe' : f.Praktikum === 'ja' ? 'Übergeben – in der Volo-App „In Ausbildung“' : 'Abgeschlossen'); },
    ende: (el) => { S.modal = { typ: 'ende', id: el.dataset.id }; render(); },
    // seit 0.5.0: Steckbrief
    'sb-teilen': (el) => steckbriefTeilen(el.dataset.id),
    'sb-neu': (el) => { delete S.sb[el.dataset.id]; steckbriefLaden(el.dataset.id); render(); },
    'sb-ansehen': (el) => { const c = S.sb[el.dataset.id]; if (!c || !c.datei) return; const u = URL.createObjectURL(c.datei); window.open(u, '_blank', 'noopener'); setTimeout(() => URL.revokeObjectURL(u), 120000); },
    'sb-ja': () => { const id = S.modal.id; S.modal = null; steckbriefFertig(id, 'Gruppe'); },
    'sb-ohne': async (el) => { const f = fw(el.dataset.id); if (!(await frage('Ohne Steckbrief abschließen?\n\nDer Steckbrief wird nicht in die Gruppe geschickt und heute Nacht gelöscht – zum Beispiel, wenn ' + f.Vorname + ' doch nicht vorgestellt werden möchte. Die Mail an den Admin bleibt.', 'Abschließen'))) return; steckbriefFertig(f.ID, 'ohne'); },
    'sb-vermerk': (el) => { S.modal = { typ: 'sb-vermerk', id: el.dataset.id }; render(); },
    'sb-zurueck': () => { const f = fw(S.modal.id); S.modal = null; setze(f.ID, { Steckbrief_am: '', Steckbrief_von: '', Steckbrief_Art: '', Status: STATUS.weiter }, 'Zurückgenommen – Steckbrief wieder offen'); },
    'anl-sprung': (el, e) => { e.preventDefault(); const d = document.getElementById('anl-' + el.dataset.i); if (d) { d.open = true; const k = document.querySelector('.kopf'); window.scrollTo(0, d.getBoundingClientRect().top + window.scrollY - (k ? k.offsetHeight : 0) - 8); } },
    'hilfe-kapitel': (el) => { S.modal.kapitel = +el.dataset.k; render(); const fe = document.querySelector('.fenster'); if (fe) fe.scrollTop = 0; },
    // seit 0.4.0: Schnupperdienst ankündigen / am Vortag erinnern
    ankuendigen: (el) => dienstWa(el, 'ang'),
    'dienst-erinnern': (el) => dienstWa(el, 'erin'),
    'dienst-vermerk': (el) => { S.modal = { typ: 'dienst-vermerk', id: el.dataset.id, nr: el.dataset.nr, art: el.dataset.art }; render(); },
    'dienst-vermerk-weg': () => {
      const m = S.modal, f = fw(m.id), s = f && dienst(f, m.nr); S.modal = null;
      if (!s) { render(); return; }
      const ang = m.art === 'ang';
      const alt = { ID: s.ID, Freiwilliger_ID: s.Freiwilliger_ID, Angekuendigt_am: s.Angekuendigt_am || '', Angekuendigt_fuer: s.Angekuendigt_fuer || '', Erinnert_am: s.Erinnert_am || '' };
      if (aendern('Schnupperdienste', Object.assign({ ID: s.ID, Freiwilliger_ID: s.Freiwilliger_ID }, ang ? { Angekuendigt_am: '', Angekuendigt_fuer: '' } : { Erinnert_am: '' }))) { render(); rueckgaengig(ang ? 'Ankündigung zurückgenommen.' : 'Erinnerung zurückgenommen.', [['Schnupperdienste', alt]]); }
    },
    erinnern: (el) => {
      const f = fw(el.dataset.id), fe = f ? fehlt(f) : [];
      if (!f || !fe.length) return;
      // zuerst WhatsApp öffnen (sonst blockiert das Handy das neue Fenster), dann „erinnert am“ vermerken
      window.open('https://wa.me/' + telefonWa(f.Telefon) + '?text=' + encodeURIComponent(erinnerText(f, fe)), '_blank', 'noopener');
      setze(f.ID, { Erinnert_am: heute() }, 'Erinnert am ' + kurz(heute()));
    },
    'test-loeschen': (el) => {
      const f = fw(el.dataset.id); if (!f || f.Test !== 'ja') return;
      // ohne Rückfrage: sofort ausgeblendet, gelöscht erst nach 6 Sekunden (so lange gibt es „Rückgängig“)
      const id = f.ID, nm = name(f);
      S.testWeg[id] = setTimeout(() => { delete S.testWeg[id]; aendern('Freiwillige', { ID: id }, 'delete'); render(); }, 6500);
      location.hash = '#/leute'; render();
      toast(nm + ' gelöscht – auch in der Volo-App und das Foto.', 'Rückgängig', () => { clearTimeout(S.testWeg[id]); delete S.testWeg[id]; render(); });
    },
    wieder: (el) => { const f = fw(el.dataset.id); setze(f.ID, { Status: statusOhneEnde(f), Ende_am: '', Ende_Grund: '', Ende_Kommentar: '', Andere_App_beendet: '' }, 'Wieder aufgenommen.'); },
    angaben: (el) => { S.modal = { typ: 'angaben', id: el.dataset.id }; render(); },
    'rf-ja': (el) => { const f = fw(el.dataset.id), a = andere(f) || {}; setze(f.ID, { Status: STATUS.beendet, Ende_am: heute(), Ende_Grund: a.art === 'geloescht' ? 'Fehleintrag (in der Volo-App gelöscht)' : a.grund || 'Kein Interesse', Ende_Kommentar: a.kommentar || '', Andere_App_beendet: JSON.stringify(Object.assign(a, { antwort: 'ja' })) }, name(f) + ': auch hier beendet'); },
    'rf-nein': (el) => { const f = fw(el.dataset.id), a = andere(f) || {}; setze(f.ID, { Andere_App_beendet: JSON.stringify(Object.assign(a, { antwort: 'nein' })) }, name(f) + ' bleibt hier'); },
    'volo-wieder': (el) => { const f = fw(el.dataset.id), a = andere(f) || {}; setze(f.ID, { Andere_App_beendet: JSON.stringify(Object.assign(a, { antwort: 'wieder' })) }, 'Die Volo-App nimmt ' + f.Vorname + ' wieder auf (beim nächsten Abgleich).'); },
    fehleintrag: async (el) => {
      const f = fw(el.dataset.id);
      if (!(await frage(name(f) + ' als Fehleintrag löschen?\n\nNur für doppelt oder vertippt angelegte Personen. Sonst bitte „Kein Interesse mehr“.'))) return;
      const kopien = [['Freiwillige', Object.assign({}, f)]].concat(D().Erledigungen.filter((e) => e.Freiwilliger_ID === f.ID).map((e) => ['Erledigungen', Object.assign({}, e)]), D().Schnupperdienste.filter((s) => s.Freiwilliger_ID === f.ID).map((s) => ['Schnupperdienste', Object.assign({}, s)]));
      if (aendern('Freiwillige', { ID: f.ID }, 'delete')) { location.hash = '#/leute'; render(); rueckgaengig(name(f) + ' gelöscht.', kopien.map(([b, r]) => { const o = Object.assign({}, r); delete o._wartet; return [b, o]; })); }
    },
    // Schnupperdienst
    'd-art': (el) => { const F = S.form; F.art = el.dataset.art; F.fehler = ''; if (F.datum) Object.assign(F, zeiten(F.datum, F.art)); render(); },
    'd-war': (el) => { S.form.war = el.dataset.w; render(); },
    'd-speichern': () => {
      const F = S.form;
      if (!F.datum || !F.art) { F.fehler = 'Bitte Datum und Tag- oder Nachtdienst wählen.'; render(); return; }
      if (!/^\d{2}:\d{2}$/.test(F.von || '') || !/^\d{2}:\d{2}$/.test(F.bis || '')) { F.fehler = 'Bitte Von und Bis eintragen.'; render(); return; }
      const fid = F.fid, nr = F.nr, alt = dienst(fw(fid), nr);
      const row = { ID: 'S-' + fid + '-' + nr, Freiwilliger_ID: fid, Nr: nr, Datum: F.datum, Art: F.art, Von: F.von, Bis: F.bis, Ausnahme: F.art === 'Tag' && !frei(F.datum) ? 'ja' : '', Erledigt: F.datum <= heute() ? F.war || '' : '' };
      // seit 0.4.0: Termin geändert → die Erinnerung vom Vortag gilt nicht mehr (die Ankündigung zeigt „nochmal ankündigen“)
      if (alt && alt.Erinnert_am && dienstSig(alt) !== dienstSig(row)) row.Erinnert_am = '';
      aendern('Schnupperdienste', row);
      S.form = null; location.hash = '#/person/' + encodeURIComponent(fid);
      toast(nr + '. Schnupperdienst gespeichert', 'Rückgängig', () => { if (alt) aendern('Schnupperdienste', Object.assign({}, alt)); else aendern('Schnupperdienste', { ID: 'S-' + fid + '-' + nr, Freiwilliger_ID: fid }, 'delete'); render(); });
    },
    'd-entfernen': () => {
      const F = S.form, alt = dienst(fw(F.fid), F.nr);
      aendern('Schnupperdienste', { ID: 'S-' + F.fid + '-' + F.nr, Freiwilliger_ID: F.fid }, 'delete');
      S.form = null; location.hash = '#/person/' + encodeURIComponent(alt.Freiwilliger_ID);
      rueckgaengig('Schnupperdienst entfernt.', [['Schnupperdienste', Object.assign({}, alt)]]);
    },
    // Person anlegen
    'neu-prakt': (el) => { neuFormLesen(); S.form.praktikum = el.dataset.w === 'true'; S.form.fehler = ''; render(); },
    // Telefonfeld
    'tel-land-auf': () => { const l = document.getElementById('tel-liste'); if (l) l.hidden = !l.hidden; },
    'tel-land': (el) => { const k = el.dataset.k; document.getElementById('tel-land').value = k; const b = document.querySelector('.tel-land'); if (b) b.innerHTML = telLandKnopf(k); document.getElementById('tel-liste').hidden = true; const v = document.getElementById('tel-vorschau'); if (v) v.textContent = telVorschau(k, document.getElementById('tel-nr').value); },
    // Mehr
    'volo-jetzt': async () => { S.verb.laeuft = true; render(); try { const r = await api({ action: 'volo_jetzt', key: S.auth.key }); toast(r.ok ? r.gesendet + ' gesendet' + (r.wartet ? ', ' + r.wartet + ' warten' : '') + '.' : 'Nicht möglich: ' + r.fehler); } catch (e) { toast('Dafür braucht es Internet.'); } S.verb = null; render(); },
    'nutzer-neu': () => { S.modal = { typ: 'nutzer-neu' }; render(); },
    'nutzer-name': (el) => { S.modal = { typ: 'nutzer-name', id: el.dataset.id }; render(); },
    'nutzer-rolle': (el) => { S.modal = { typ: 'nutzer-rolle', id: el.dataset.id }; render(); },
    einladen: (el) => einladungHolen({ nutzerId: el.dataset.id }),
    sperren: async (el) => { const n = S.idx.nutzer[el.dataset.id]; if (!(await frage(n.Name + ' sperren?\n\nAlle Geräte dieser Person kommen nicht mehr in die App.'))) return; nutzerAktion({ action: 'nutzer_sperren', nutzerId: n.ID }, 'Gesperrt.'); },
    'nutzer-loeschen': async (el) => { const n = S.idx.nutzer[el.dataset.id]; if (!(await frage(n.Name + ' löschen?'))) return; nutzerAktion({ action: 'nutzer_loeschen', nutzerId: n.ID }, 'Gelöscht.'); },
    kopieren: (el) => { try { navigator.clipboard.writeText(el.dataset.text); toast('Kopiert.'); } catch (e) { toast('Kopieren nicht möglich.'); } },
  };
  async function nutzerAktion(body, text) {
    try { const r = await api(Object.assign({ key: S.auth.key }, body)); if (!r.ok) { toast('Nicht möglich: ' + r.fehler); return false; } S.modal = null; toast(text); await abgleich(); render(); return true; }
    catch (e) { toast('Dafür braucht es Internet.'); return false; }
  }
  async function einladungHolen(body) {
    try { const r = await api(Object.assign({ action: 'einladung_erstellen', key: S.auth.key }, body)); if (!r.ok) { toast('Nicht möglich: ' + r.fehler); return; } S.einladungLink = r; S.modal = null; await abgleich(); render(); window.scrollTo(0, 0); }
    catch (e) { toast('Dafür braucht es Internet.'); }
  }
  const FORMULAR = {
    code: (fd) => { const c = String(fd.get('code') || '').trim().toLowerCase(); if (!c) { toast('Bitte den Code eingeben.'); return false; } S.einladung = c; render(); return false; },
    datum: (fd) => {
      const m = S.modal, f = fw(m.id), v = String(fd.get('datum') || '');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(v) || v > heute()) { toast('Bitte ein Datum bis heute wählen.'); return false; }
      if (m.art === 'doku') { const d = D().Dokumente.find((x) => x.ID === m.d); const e = erl(f, d); aendern('Erledigungen', { ID: e.ID, Freiwilliger_ID: f.ID, Erledigt_am: v }); }
      else if (m.art === 'weiter') aendern('Freiwillige', { ID: f.ID, Weitergeleitet_am: v });
      else aendern('Freiwillige', { ID: f.ID, Community_am: v });
      toast('Datum gespeichert.');
    },
    ende: (fd) => { const f = fw(S.modal.id); S.modal = null; setze(f.ID, { Status: STATUS.beendet, Ende_am: heute(), Ende_Grund: String(fd.get('grund') || 'Kein Interesse'), Ende_Kommentar: String(fd.get('kommentar') || '').trim() }, name(f) + ': kein Interesse mehr'); location.hash = '#/leute'; },
    angaben: (fd) => {
      const f = fw(S.modal.id);
      const vor = String(fd.get('Vorname') || '').trim(), nach = String(fd.get('Nachname') || '').trim();
      if (!vor || !nach) { toast('Bitte Vor- und Nachname eintragen.'); return false; }
      const tel = telFormat(fd.get('Tel_Land'), fd.get('Telefon')); if (!tel.ok) { toast(tel.fehler); return false; }
      aendern('Freiwillige', { ID: f.ID, Vorname: vor, Nachname: nach, Telefon: tel.wert, Praktikum: fd.get('Praktikum') === 'ja' ? 'ja' : 'nein', Bemerkung: String(fd.get('Bemerkung') || '').trim() });
      toast('Gespeichert.');
    },
    neu: (fd) => {
      neuFormLesen();
      const F = S.form, test = testmodus();
      const vor = String(F.Vorname || '').trim(), nach = String(F.Nachname || '').trim();
      const fehler = (t) => { F.fehler = t; render(); return false; };
      if (!vor || !nach) return fehler('Bitte Vor- und Nachname eintragen.');
      const tel = telFormat(fd.get('Tel_Land'), F.Telefon); if (!tel.ok) return fehler(tel.fehler);
      if (F.praktikum !== true && F.praktikum !== false) return fehler('Bitte wählen: Praktikum ja oder nein.');
      if (!test && !F.grund) return fehler('Bitte den Grund wählen, warum nicht über die Tablet-App.');
      if (!test && F.grund === 'Sonstiges' && !String(F.erkl || '').trim()) return fehler('Bei „Sonstiges“ bitte kurz erklären.');
      const doppelt = D().Freiwillige.find((x) => String(x.Vorname).toLowerCase() === vor.toLowerCase() && String(x.Nachname).toLowerCase() === nach.toLowerCase());
      const anlegen = () => {
        const id = 'FH' + Date.now().toString(36).toUpperCase();
        const grund = test ? 'Testperson (Testmodus)' : F.grund === 'Sonstiges' ? String(F.erkl).trim() : F.grund + (String(F.erkl || '').trim() ? ' – ' + String(F.erkl).trim() : '');
        aendern('Freiwillige', { ID: id, Vorname: vor, Nachname: nach, Telefon: tel.wert, Praktikum: F.praktikum ? 'ja' : 'nein', Status: STATUS.aufnahme, Erstgespraech_am: heute(), Quelle: 'von Hand',
          Manuell_Grund: grund, Manuell_am: heute(), Manuell_von: S.auth.ich.Name, Test: test ? 'ja' : '', Foto_Tablet: 'nein' });
        S.form = null; location.hash = '#/person/' + id;
        toast(test ? 'Testperson angelegt' : F.praktikum ? 'Angelegt – auch in der Volo-App' : 'Angelegt');
      };
      if (doppelt) { frage('Es gibt schon ' + vor + ' ' + nach + ' in der Liste. Trotzdem neu anlegen?', 'Anlegen').then((ja) => { if (ja) anlegen(); }); return false; }
      anlegen();
    },
    'einst-push': (fd) => {
      const regeln = {}; PUSH_THEMEN.forEach((t) => { regeln[t[0]] = fd.getAll(t[0]); });
      const ort = String(fd.get('WA_Treffpunkt') || '').replace(/\s+/g, ' ').trim(), hin = String(fd.get('WA_Hinweis') || '').replace(/\s+/g, ' ').trim();
      api({ action: 'einstellungen_setzen', key: S.auth.key, werte: { Erinnerung_Uhrzeit: fd.get('Erinnerung_Uhrzeit'), Push_Regeln: JSON.stringify(regeln), WA_Treffpunkt: ort, WA_Hinweis: hin === WA_HINWEIS ? '' : hin } })
        .then((r) => { toast(r.ok ? 'Gespeichert.' : 'Nicht möglich: ' + r.fehler); if (r.ok) abgleich(); }).catch(() => toast('Dafür braucht es Internet.'));
      return false;
    },
    'nutzer-neu': (fd) => { const nm = String(fd.get('name') || '').replace(/\s+/g, ' ').trim(); if (nm.indexOf(' ') < 0) { toast('Bitte Vor- und Nachname angeben.'); return false; } einladungHolen({ name: nm, rolle: fd.get('rolle') || 'FWKO' }); return false; },
    'nutzer-name': (fd) => { nutzerAktion({ action: 'nutzer_name', nutzerId: S.modal.id, name: String(fd.get('name') || '') }, 'Name geändert.'); return false; },
    'nutzer-rolle': (fd) => { nutzerAktion({ action: 'nutzer_rolle', nutzerId: S.modal.id, rolle: fd.get('rolle') }, 'Rolle geändert.'); return false; },
  };
  const WAHL = {
    filter: (v) => { S.filter = v; speichere(LS.filter, v); },
    'neu-grund': (v) => { neuFormLesen(); S.form.grund = v; S.form.fehler = ''; },
  };

  // ── Ereignisse ──────────────────────────────────────────────
  $app.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (!el || !$app.contains(el)) return;
    const fn = AKTION[el.dataset.act];
    if (!fn) return;
    if (el.tagName === 'A' && el.dataset.act !== 'fenster-zu-link') e.preventDefault();
    fn(el, e);
  });
  document.addEventListener('click', (e) => { if (S.klickSperre && Date.now() < S.klickSperre) { e.preventDefault(); e.stopPropagation(); } }, true);
  document.addEventListener('click', (e) => { const l = document.getElementById('tel-liste'); if (l && !l.hidden && !e.target.closest('.tel-zeile')) l.hidden = true; }, true);
  $app.addEventListener('submit', (e) => {
    const form = e.target.closest('[data-form]');
    if (!form) return;
    e.preventDefault();
    const fn = FORMULAR[form.dataset.form];
    const ergebnis = fn ? fn(new FormData(form)) : false;
    if (ergebnis === false) return;
    if (S.modal) S.klickSperre = Date.now() + 300;
    S.modal = null;
    render();
  });
  $app.addEventListener('input', (e) => {
    if (e.target.id === 'wa-ort' || e.target.id === 'wa-hin') { waVorschauNeu(); return; }
    if (e.target.id === 'anl-suche') { S.anlSuche = e.target.value; const c = document.getElementById('anl-inhalt'); if (c) c.innerHTML = anleitungHtml(S.anlSuche.trim().toLowerCase()); return; }
    if (e.target.id === 'tel-nr') { const v = document.getElementById('tel-vorschau'); if (v) v.textContent = telVorschau(document.getElementById('tel-land').value, e.target.value); }
  });
  $app.addEventListener('change', (e) => {
    const t = e.target;
    if (S.form && S.form.fid && ['d-datum', 'd-von', 'd-bis'].indexOf(t.id) >= 0) {
      const F = S.form;
      if (t.id === 'd-datum') { F.datum = t.value; F.fehler = ''; if (F.datum && F.art) Object.assign(F, zeiten(F.datum, F.art)); if (F.datum > heute()) F.war = ''; }
      else if (t.id === 'd-von') F.von = t.value; else F.bis = t.value;
      render(); return;
    }
    const k = t.dataset && t.dataset.wahl;
    if (k && WAHL[k]) { WAHL[k](t.value); render(); }
  });
  // seit 0.3.0: Position halten. Zurück zu einer Seite (z. B. nach „Speichern“ beim Schnupperdienst) → dieselbe Stelle wie vorher;
  // neue Seite → oben. Neu zeichnen nach dem Eintragen lässt die Position ohnehin stehen.
  const scrollStand = {}, navStapel = [location.hash || '#/leute'];
  window.addEventListener('scroll', () => { if (!S.modal && !document.body.dataset.sperre) scrollStand[location.hash || '#/leute'] = window.scrollY; }, { passive: true });
  window.addEventListener('hashchange', (e) => {
    const neu = location.hash || '#/leute';
    if (!/^#\/(dienst|neu)/.test(neu)) S.form = null;
    S.modal = null; scrollSperre(false);
    const zurueck = navStapel.length > 1 && navStapel[navStapel.length - 2] === neu;
    if (zurueck) navStapel.pop(); else if (navStapel[navStapel.length - 1] !== neu) navStapel.push(neu);
    if (navStapel.length > 30) navStapel.splice(0, navStapel.length - 30);
    render();
    window.scrollTo(0, zurueck || /^#?\/?(leute)?$/.test(neu.replace(/^#/, '')) ? scrollStand[neu] || 0 : 0);
    zuTeil();
    fotosLaden();
  });
  // seit 0.3.0: sichtbares Antippen wie in der Volo-App – Element wird kurz dunkler und etwas kleiner
  document.addEventListener('pointerdown', (e) => {
    const el = e.target.closest && e.target.closest('button, a, label.chip, [data-act]');
    if (!el || el.disabled || el.classList.contains('ueberlagerung') || el.classList.contains('bild-ueberlagerung')) return;
    el.classList.add('gedrueckt');
    const weg = () => setTimeout(() => el.classList.remove('gedrueckt'), 140);
    el.addEventListener('pointerup', weg, { once: true });
    el.addEventListener('pointercancel', weg, { once: true });
    el.addEventListener('pointerleave', weg, { once: true });
    setTimeout(() => el.classList.remove('gedrueckt'), 700);
  }, { passive: true });
  window.addEventListener('online', () => { S.online = true; abgleich(); });
  window.addEventListener('offline', () => { S.online = false; render(); });
  let versteckt = 0;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { versteckt = Date.now(); return; }
    if (S.auth && S.entsperrt && versteckt && Date.now() - versteckt > 10 * 60 * 1000) { S.entsperrt = false; S.pinAendern = null; S.pinEingabe = ''; sessionStorage.removeItem('fwko.offen'); render(); return; }
    if (S.auth && S.entsperrt) abgleich();
  });
  // seit 0.4.0: #/person/<ID>/dienste (aus der Benachrichtigung „Schnupperdienst morgen“) → gleich zu den Schnupperdiensten
  function zuTeil() {
    const r = route(); if (r[0] !== 'person' || (r[2] !== 'dienste' && r[2] !== 'steckbrief')) return;
    const el = document.getElementById(r[2]), k = document.querySelector('.kopf');
    if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - (k ? k.offsetHeight : 0) - 8);
  }
  function schriftSetzen(s) { document.documentElement.classList.remove('schrift-2', 'schrift-3'); if (s > 1) document.documentElement.classList.add('schrift-' + s); }

  // ── Start ───────────────────────────────────────────────────
  function start() {
    schriftSetzen(lade(LS.schrift, 1));
    const m = location.hash.match(/einladung=([a-z0-9]+)/i);
    S.auth = lade(LS.auth, null);
    if (m && !S.auth) S.einladung = m[1];
    else if (m && S.auth) { toast('Dieses Handy ist schon angemeldet.'); history.replaceState(null, '', location.pathname + '#/leute'); }
    S.server = normalisieren(lade(LS.server, null));
    S.stand = lade(LS.stand, '');
    S.vollAm = lade(LS.voll, 0);
    S.queue = lade(LS.queue, []);
    S.fehlerOps = lade(LS.fehler, []);
    S.letzterSync = lade(LS.sync, null);
    S.filter = lade(LS.filter, 'offen');
    S.fotos = lade('fwko.fotos', {}) || {};
    S.entsperrt = sessionStorage.getItem('fwko.offen') === '1';
    if (S.auth) aufbauen();
    render(); zuTeil();
    if (S.auth && S.entsperrt) { abgleich(); neuInVersion(); }
    setInterval(() => { if (S.auth && S.entsperrt && !document.hidden) abgleich(); }, 30000);
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
      navigator.serviceWorker.register('sw.js').catch(() => {});
      navigator.serviceWorker.addEventListener('message', (e) => { if (e.data && e.data.ziel) location.hash = e.data.ziel; });
    }
    if (S.auth) metaSpeichern();
  }
  window.FWKO_DEBUG = { S: S };
  start();
})();
