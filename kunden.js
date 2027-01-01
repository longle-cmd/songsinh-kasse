/* Kundendatei: Import (CSV aus dem alten Kassensystem), Suche nach Telefon/Name/Kundennummer, automatisch speichern, Export.
   Gespeichert im Browser (localStorage) – nur auf diesem PC. */
window.Kunden = (() => {
'use strict';
const KEY = 'kunden';
// Spalten im Speicher (kompakt als Array)
const F = ['no','name','phone','street','street2','zip','city','note','intern','orders','sum','first','last','email','company','title','firstname','lastname'];
const toObj = a => Object.fromEntries(F.map((k,i) => [k, typeof a[i] === 'string' ? fixEnc(a[i]) : (a[i] ?? '')]));
const toArr = o => F.map(k => o[k] ?? '');
let list = null;

/* ---------- Hilfen ---------- */
const digits = s => { let d = String(s||'').replace(/\D/g, ''); if(d.startsWith('0049')) d = '0' + d.slice(4); else if(d.startsWith('49') && d.length > 10) d = '0' + d.slice(2); return d; };
const nv = s => { s = String(s ?? '').trim(); return /^n\.?\s?v\.?$/i.test(s) ? '' : s; };
// Kaputte Umlaute aus WinOrder reparieren („GrÃ¼ne StraÃ?e“ → „Grüne Straße“). „Ã?“: im Wort ß, am Wortanfang/in GROSSSCHRIFT Ö (nicht eindeutig).
const MOJI = { 'Ã¤':'ä','Ã¶':'ö','Ã¼':'ü','Ã„':'Ä','Ã–':'Ö','Ãœ':'Ü','ÃŸ':'ß','Ã©':'é','Ã¨':'è','Ã¡':'á','Ã§':'ç','Ã±':'ñ','â‚¬':'€','â?¬':'€','Â°':'°' };
const fixEnc = s => !/[ÃÂâ]/.test(s) ? s : s.replace(/Ã[¤¶¼„–œŸ©¨¡§±]|â‚¬|â\?¬|Â°/g, m => MOJI[m]).replace(/([A-Za-zäöü])Ã\?(?![A-ZÄÖÜ])/g, '$1ß').replace(/Ã\?/g, 'Ö');
// Excel speichert Nummern ohne Leerzeichen als Zahl → führende 0 fehlt (z. B. „4164123456“ oder „-1601234567“)
const fixPhone = p => /^-?[1-9]\d{5,12}$/.test(p) ? '0' + p.replace('-', '') : p;
const num = s => parseFloat(String(s||'0').replace(/[^\d,.-]/g, '').replace(/\./g, '').replace(',', '.')) || 0;
const today = () => new Date().toLocaleDateString('de-DE', { day:'2-digit', month:'2-digit', year:'numeric' });

// Orte im Liefergebiet (+ Nachbarorte) für die Korrektur von Tippfehlern („Harsefedl“ → „Harsefeld“)
const PLACES = ['Harsefeld','Ohrensen','Hollenbeck','Ahlerstedt','Bargstedt','Bliedersdorf','Griemshorst','Issendorf','Kakerbeck',
  'Kammerbusch','Revenahe','Ruschwedel','Ahrensmoor','Ahrenswohlde','Bokel','Brest','Doosthof','Helmste','Klethen','Nottensdorf',
  'Oersdorf','Ottendorf','Postmoor','Wangersen','Wiegersen','Horneburg','Stade','Buxtehude','Apensen','Beckdorf','Sauensiek',
  'Deinste','Fredenbeck','Kutenholz','Grundoldendorf','Frankenmoor','Hedendorf','Neukloster','Dollern','Agathenburg'];
function lev(a, b){
  const m = a.length, n = b.length, d = Array.from({length:m+1}, (_, i) => [i, ...Array(n).fill(0)]);
  for(let j = 1; j <= n; j++) d[0][j] = j;
  for(let i = 1; i <= m; i++) for(let j = 1; j <= n; j++)
    d[i][j] = Math.min(d[i-1][j]+1, d[i][j-1]+1, d[i-1][j-1] + (a[i-1]===b[j-1] ? 0 : (a[i-1]===b[j] && a[i]===b[j-1] ? 0.5 : 1)));
  return d[m][n];
}
function fixCity(c){
  c = nv(c); if(!c) return '';
  const lc = c.toLowerCase(); let best = null, bd = 9;
  for(const p of PLACES){ const dd = lev(lc, p.toLowerCase()); if(dd < bd){ bd = dd; best = p; } }
  return bd <= (c.length < 6 ? 1 : 2) ? best : c;
}

/* ---------- CSV ---------- */
function parseCSV(text){
  const sep = (text.split('\n')[0].match(/;/g)||[]).length >= (text.split('\n')[0].match(/,/g)||[]).length ? ';' : ',';
  const rows = []; let row = [], cur = '', q = false;
  for(let i = 0; i < text.length; i++){
    const ch = text[i];
    if(q){ if(ch === '"'){ if(text[i+1] === '"'){ cur += '"'; i++; } else q = false; } else cur += ch; }
    else if(ch === '"') q = true;
    else if(ch === sep){ row.push(cur); cur = ''; }
    else if(ch === '\n'){ row.push(cur.replace(/\r$/, '')); rows.push(row); row = []; cur = ''; }
    else cur += ch;
  }
  if(cur || row.length){ row.push(cur.replace(/\r$/, '')); rows.push(row); }
  return rows.filter(r => r.some(x => x.trim()));
}
function decode(buf){
  try { return new TextDecoder('utf-8', { fatal:true }).decode(buf).replace(/^\uFEFF/, ''); }
  catch { return new TextDecoder('windows-1252').decode(buf); }
}
function fromCSV(text){
  const rows = parseCSV(text); if(rows.length < 2) throw new Error('Keine Kunden in der Datei gefunden.');
  const H = rows[0].map(h => h.trim().toUpperCase());
  const col = (r, ...names) => { for(const n of names){ const i = H.indexOf(n); if(i >= 0 && nv(r[i])) return fixEnc(nv(r[i])); } return ''; };
  if(!H.includes('CUSTOMERNAME') && !H.includes('LASTNAME') && !H.includes('NAME') && !H.includes('NACHNAME')) throw new Error('Unbekanntes Format: Spalte CUSTOMERNAME/NAME fehlt.');
  const out = [];
  rows.slice(1).forEach(r => {
    const o = {
      no: col(r,'CUSTOMERNO','KUNDENNR','KUNDEN-NR.','KUNDEN-NR'), name: col(r,'CUSTOMERNAME','NAME') || [col(r,'FIRSTNAME'), col(r,'LASTNAME')].filter(Boolean).join(' '),
      phone: fixPhone(col(r,'PHONE','TELEFON','TELEFON-NR.') || col(r,'MOBILE','MOBIL','MOBIL-NR.')), street: col(r,'ADDRESS','STRASSE'), street2: col(r,'ADDRESS2','ZUSATZ','ADRESSZUSATZ'),
      zip: col(r,'ZIP','PLZ'), city: fixCity(col(r,'CITY','ORT')), note: col(r,'COMMENT','LIEFERHINWEIS','WEGBESCHREIBUNG'),
      intern: col(r,'INTERNALCOMMENT','INTERN','INTERNER KOMMENTAR').replace(/^Kunde wurde über GloriaFood Bestellung angelegt$/i, ''),
      orders: Math.round(num(col(r,'ORDERSTOTAL','BESTELLUNGEN','ANZAHL'))), sum: num(col(r,'ORDERSSUMTOTAL','UMSATZ','SUMME')),
      first: col(r,'FIRSTORDERDATE','ERSTES BESTELLDATUM'), last: col(r,'LASTORDERDATE','LETZTES BESTELLDATUM'), email: col(r,'EMAIL','E-MAIL'), company: col(r,'COMPANY','FIRMA'),
      title: col(r,'TITLE','ANREDE'), firstname: col(r,'FIRSTNAME','VORNAME'), lastname: col(r,'LASTNAME','NACHNAME')
    };
    if(o.name || o.phone) out.push(o);
  });
  return out;
}
const EXPORT_H = ['CUSTOMERNAME','ADDRESS','ADDRESS2','ZIP','CITY','COMPANY','TITLE','FIRSTNAME','LASTNAME','CUSTOMERNO','FIRSTORDERDATE','LASTORDERDATE','PHONE','EMAIL','ORDERSTOTAL','ORDERSSUMTOTAL','COMMENT','INTERNALCOMMENT'];
function toCSV(){
  const q = v => { v = String(v ?? ''); return /[;"\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
  const lines = [EXPORT_H.join(';')].concat(all().map(o => [o.name,o.street,o.street2,o.zip,o.city,o.company,o.title,o.firstname,o.lastname,o.no,o.first,o.last,o.phone,o.email,
    o.orders, (+o.sum||0).toFixed(2).replace('.', ',') + ' €', o.note, o.intern].map(q).join(';')));
  return '\uFEFF' + lines.join('\r\n');
}

/* ---------- Speicher ---------- */
function all(){
  if(!list){ try { list = (JSON.parse(localStorage.getItem(KEY)) || []).map(toObj); } catch { list = []; } }
  return list;
}
function persist(){ localStorage.setItem(KEY, JSON.stringify(list.map(toArr))); }
/* ---------- Adressen vereinheitlichen (nur Eindeutiges; Tippfehler nicht raten) ---------- */
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const SMALL = /^(der|die|das|den|dem|des|de|op|to|und|bei|auf|von|vom|am|im|zum|zur|an|in|up|bi|achter|achtern)$/;
// „am eselbusch“ → „Am Eselbusch“, „Staderstrasse“ → „Staderstr.“
const niceStreet = n => n.split(' ').map((w, i) => i && SMALL.test(w.toLowerCase()) ? w.toLowerCase() : cap(w)).join(' ')
  .replace(/(str)(asse|aße)$/i, '$1.').replace(/(str)$/i, '$1.');
const splitStreet = s => { const m = String(s).trim().match(/^(.*?)[\s,]*(\d+\s*[a-zA-Z]?(?:\s*[-\/+]\s*\d*\s*[a-zA-Z]?)?)?\s*$/); return [m[1].trim().replace(/[\s,.]+$/, m[1].trim().match(/str\.$/i) ? '.' : ''), (m[2] || '').replace(/\s+/g, '')]; };
const streetKey = n => n.toLowerCase().replace(/ß/g, 'ss').replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/str(\.|asse|aße|\b)/g, 'strasse').replace(/[^a-z]/g, '');
// „Ahlerstedt/Ottendorf“, „Harsefeld OT Hollenbeck“, „Rutenbeck (Harsefeld)“ → nur der Ortsteil
const GEMEINDEN = /^(harsefeld|ahlerstedt|bargstedt|fredenbeck|deinste|sauensiek|kutenholz|apensen|horneburg|bliedersdorf|nottensdorf|buxtehude|stade)$/i;
// Tippfehler in Ortsnamen, die die automatische Erkennung nicht sicher trifft
const ORTFIX = { 'ahlerdestet':'Ahlerstedt','alerhsted':'Ahlerstedt','bliededof':'Bliedersdorf','griemhorts':'Griemshorst','harserfedl':'Harsefeld','harse':'Harsefeld',
  'issendofer':'Issendorf','ahrenswöde':'Ahrenswohlde','ahrenwolder':'Ahrenswohlde','honerbrgu':'Horneburg','klein wangesen':'Klein Wangersen','lusthoof':'Lusthoop',
  'wohlert':'Wohlerst','kleine reith':'Klein Reith','hohe hausen':'Hohenhausen','ahrensmooor nord':'Ahrensmoor-Nord','ahrensmoor nord':'Ahrensmoor-Nord',
  'ahrensmoor ost':'Ahrensmoor-Ost','ahrensmoor(ost)':'Ahrensmoor-Ost','ahrensmoor west':'Ahrensmoor-West','ahrenmoor west':'Ahrensmoor-West','ahrensmoorwest':'Ahrensmoor-West' };
function ortsteil(c){
  c = c.replace(/,\s*(kreis stade|landkreis stade|niedersachsen|nds\.?)$/i, '').trim();
  const parts = c.split(/\s*(?:\/|\(|\)|,|\s-\s|-\s|\s-|\bO\.?\s?T\.?(?=\s)|\bOT\b)\s*/i).map(s => s.replace(/^(ot|o\.t\.)\s+/i, '').trim()).filter(Boolean);
  if(parts.length < 2){
    const h = c.split(/\s*[-.]\s*/).filter(Boolean);   // „Kakerbeck-Ahlerstedt“, „Ahlerstedt. Ahrenswohlde“
    if(h.length === 2 && h.some(p => GEMEINDEN.test(fixCity(p)))){ const o = h.filter(p => !GEMEINDEN.test(fixCity(p))); if(o.length === 1) return fixCity(cap(o[0])); }
    const m = c.match(/^(\S+)\s+(\S.*)$/);   // „Harsefeld Hollenbeck“, „Bargstedt ohrensen“
    if(m && GEMEINDEN.test(m[1]) && !/^(ot\.?|o\.t\.)$/i.test(m[2]) && fixCity(m[2]) !== m[2] || (m && GEMEINDEN.test(m[1]) && PLACES.includes(cap(m[2])))) return fixCity(cap(m[2]));
    return c;
  }
  const rest = parts.filter(p => !GEMEINDEN.test(fixCity(p)));
  if(rest.length === 1 && parts.length === 2) return fixCity(cap(rest[0]));
  if(rest.length === 0) return fixCity(cap(parts[0]));
  return c;   // unklar („Ahrensmoor (Ost)“) → so lassen
}
function cleanAddresses(arr){
  const sfix = (typeof window !== 'undefined' && window.STRASSEN_FIX) || null;
  if(sfix) arr.forEach(o => { if(!o.street) return; const [n, nr] = splitStreet(o.street); if(!nr && /\d/.test(o.street)) return;
    const v = sfix[streetKey(n)]; if(v) o.street = nr ? v + ' ' + nr : v; });
  arr.forEach(o => {
    const m = String(o.city).match(/^(\d{5})\s+(.+)$/); if(m){ if(!/^\d{5}$/.test(o.zip)) o.zip = m[1]; o.city = fixCity(m[2]); }
    o.city = cap(ortsteil(o.city.replace(/\s{2,}/g, ' ').trim()));
    o.city = ORTFIX[o.city.toLowerCase()] || o.city;
    const am = o.city.match(/^ahrensmoo?r\s*[-(]?\s*(ost|west|nord)\)?$/i); if(am) o.city = 'Ahrensmoor-' + cap(am[1].toLowerCase());
    if(/^\d{5}$/.test(o.city)){ if(!/^\d{5}$/.test(o.zip)) o.zip = o.city; o.city = ''; }   // PLZ im Ortsfeld
    if(o.street) o.street = o.street.replace(/\s{2,}/g, ' ').trim();
  });
  // Straßen mit dem offiziellen Verzeichnis abgleichen: exakt → offizielle Schreibweise, klarer Tippfehler → korrigieren
  const dir = (typeof window !== 'undefined' && window.STRASSEN) || null;
  if(dir){
    const byKey = new Map(), byZip = new Map();
    for(const z in dir){ const m = new Map(); for(const n of dir[z]){ const k = streetKey(n); m.set(k, n); if(!byKey.has(k)) byKey.set(k, new Map()); byKey.get(k).set(z, n); } byZip.set(z, m); }
    const allKeys = new Map(); byKey.forEach((zm, k) => allKeys.set(k, zm.values().next().value));
    const lev2 = (a, b, max) => { if(Math.abs(a.length - b.length) > max) return max + 1; let p = Array.from({length: b.length + 1}, (_, j) => j);
      for(let i = 1; i <= a.length; i++){ const c = [i]; let lo = i; for(let j = 1; j <= b.length; j++){ c[j] = Math.min(p[j] + 1, c[j-1] + 1, p[j-1] + (a[i-1] === b[j-1] ? 0 : 1)); if(c[j] < lo) lo = c[j]; } if(lo > max) return max + 1; p = c; } return p[b.length]; };
    const cache = new Map();
    const lookup = (k, zip) => {
      const ck = k + '|' + zip; if(cache.has(ck)) return cache.get(ck);
      let r = null;
      if(byKey.has(k)){ const zm = byKey.get(k); r = { name: zm.get(zip) || zm.values().next().value, zips: [...zm.keys()] }; }
      else if(k.length >= 6){
        const pool = byZip.get(zip) || allKeys, max = k.length >= 9 ? 2 : 1; let best = null, bd = 9, second = 9;
        pool.forEach((n, kk) => { if(kk[0] !== k[0]) return; const d = lev2(k, kk, max); if(d < bd){ second = bd; bd = d; best = kk; } else if(d < second) second = d; });
        if(best && bd <= max && second > bd){ const zm = byKey.get(best); r = { name: zm.get(zip) || zm.values().next().value, zips: [...zm.keys()] }; }
      }
      cache.set(ck, r); return r;
    };
    arr.forEach(o => { if(!o.street) return; const [n, nr] = splitStreet(o.street); const k = streetKey(n); if(!k || (!nr && /\d/.test(o.street))) return;
      const r = lookup(k, o.zip); if(!r) return;
      o.street = nr ? r.name + ' ' + nr : r.name; o._ok = 1;
      if(r.zips.length === 1 && !dir[o.zip]) o.zip = r.zips[0];   // PLZ gibt es nicht (z. B. 21694) → PLZ der Straße
    });
  }
  // Straßen: je Ort die häufigste Schreibweise derselben Straße („Herrenstr“, „Herrenstrasse“ → „Herrenstr.“)
  const groups = new Map();
  arr.forEach(o => { if(!o.street || o._ok) return; const [n] = splitStreet(o.street); if(!n) return;
    const k = o.city + '|' + streetKey(n); if(!groups.has(k)) groups.set(k, new Map()); const g = groups.get(k); g.set(n, (g.get(n) || 0) + 1); });
  const best = new Map();
  groups.forEach((g, k) => { let b = null, bn = -1; g.forEach((n, v) => { const sc = n * 2 + (/^[A-ZÄÖÜ]/.test(v) ? 1 : 0); if(sc > bn){ bn = sc; b = v; } }); best.set(k, niceStreet(b)); });
  arr.forEach(o => { if(!o.street || o._ok) return; const [n, nr] = splitStreet(o.street); if(!n) return;
    const b = best.get(o.city + '|' + streetKey(n)); if(b) o.street = nr ? b + ' ' + nr : b; });
  // PLZ: fehlende/ungültige nach Ort ergänzen (nur wenn der Ort eindeutig eine PLZ hat)
  const zc = new Map();
  arr.forEach(o => { if(/^\d{5}$/.test(o.zip) && o.city){ const c = zc.get(o.city) || new Map(); c.set(o.zip, (c.get(o.zip) || 0) + 1); zc.set(o.city, c); } });
  const zipOf = new Map();
  zc.forEach((c, city) => { let tot = 0, b = '', bn = 0; c.forEach((n, z) => { tot += n; if(n > bn){ bn = n; b = z; } }); if(tot >= 5 && bn / tot >= 0.8) zipOf.set(city, b); });
  const cz = new Map(); arr.forEach(o => { if(o.city && /^\d{5}$/.test(o.zip)){ const m = cz.get(o.zip) || new Map(); m.set(o.city, (m.get(o.city) || 0) + 1); cz.set(o.zip, m); } });
  arr.forEach(o => { if(!o.city && o.street && cz.has(o.zip)){ let t = 0, b = '', bn = 0; cz.get(o.zip).forEach((n, c) => { t += n; if(n > bn){ bn = n; b = c; } }); if(bn / t >= 0.8) o.city = b; } });
  arr.forEach(o => { if(zipOf.has(o.city) && o.zip !== zipOf.get(o.city) && (o.street || o.zip)) o.zip = zipOf.get(o.city); });   // PLZ passt nicht zum Ort → PLZ des Ortes
  arr.forEach(o => delete o._ok);
  return arr;
}
function replaceAll(arr){ list = cleanAddresses(arr); persist(); return list.length; }
/* ---------- Excel (.xlsx) aus WinOrder ---------- */
const isZip = buf => { const b = new Uint8Array(buf, 0, 4); return b[0] === 0x50 && b[1] === 0x4B && b[2] === 3 && b[3] === 4; };
async function unzip(buf, want){
  const u = new Uint8Array(buf), dv = new DataView(buf), out = {};
  let e = u.length - 22; while(e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--;
  if(e < 0) throw new Error('Excel-Datei ist beschädigt.');
  let p = dv.getUint32(e + 16, true); const n = dv.getUint16(e + 10, true);
  for(let i = 0; i < n; i++){
    const method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true),
          xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
    const name = new TextDecoder().decode(u.subarray(p + 46, p + 46 + nl)); p += 46 + nl + xl + cl;
    if(!want(name)) continue;
    const start = off + 30 + dv.getUint16(off + 26, true) + dv.getUint16(off + 28, true), data = u.subarray(start, start + csize);
    if(method === 0) out[name] = new TextDecoder().decode(data);
    else if(method === 8){
      if(typeof DecompressionStream === 'undefined') throw new Error('Dieser Browser kann keine Excel-Dateien lesen – bitte als CSV speichern.');
      out[name] = await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
    }
  }
  return out;
}
const xmlText = s => s.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'")
  .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(+d)).replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCharCode(parseInt(h, 16))).replace(/&amp;/g, '&');
async function xlsxRows(buf){
  const f = await unzip(buf, n => n === 'xl/sharedStrings.xml' || /^xl\/worksheets\/sheet\d*\.xml$/.test(n));
  const sheetName = Object.keys(f).filter(n => n.includes('worksheets')).sort()[0];
  if(!sheetName) throw new Error('Keine Tabelle in der Excel-Datei gefunden.');
  const ss = []; (f['xl/sharedStrings.xml'] || '').replace(/<si>([\s\S]*?)<\/si>/g, (_, x) => { ss.push(xmlText(x.replace(/<rPh[\s\S]*?<\/rPh>/g, ''))); return ''; });
  const col = r => { let c = 0; for(const ch of r.replace(/\d+/g, '')) c = c * 26 + ch.charCodeAt(0) - 64; return c - 1; };
  const rows = [];
  f[sheetName].replace(/<row\b[^>]*>([\s\S]*?)<\/row>/g, (_, rx) => {
    const row = [];
    rx.replace(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g, (_, a, inner = '') => {
      const r = (a.match(/\br="([A-Z]+)\d*"/) || [])[1], t = (a.match(/\bt="(\w+)"/) || [])[1];
      let v = '';
      if(t === 'inlineStr') v = xmlText((inner.match(/<is>([\s\S]*?)<\/is>/) || [, ''])[1]);
      else { const m = inner.match(/<v>([\s\S]*?)<\/v>/); v = m ? xmlText(m[1]) : ''; if(t === 's') v = ss[+v] ?? ''; }
      row[r ? col(r) : row.length] = v; return '';
    });
    rows.push(Array.from(row, x => x ?? '')); return '';
  });
  return rows;
}
const rowsToCSV = rows => rows.map(r => r.map(v => /[;"\n\r]/.test(v) ? '"' + String(v).replace(/"/g, '""') + '"' : v).join(';')).join('\n');
// Liefert den Dateiinhalt als CSV-Text (Excel wird umgewandelt)
async function fileText(buf){ return isZip(buf) ? rowsToCSV(await xlsxRows(buf)) : decode(buf); }
async function importBuffer(buf){ return replaceAll(fromCSV(await fileText(buf))); }
function importText(text){ return replaceAll(fromCSV(text)); }

/* ---------- Suche ---------- */
function search(q, max = 8){
  q = String(q||'').trim();
  // Kundennummer: „123“, „#123“, „Nr 123“, „Kd 123“ (Telefonnummern beginnen mit 0)
  const nm = q.match(/^(?:#|nr\.?|kd\.?(?:-?nr\.?)?|k)?\s*([1-9]\d{0,6})$/i), noQ = nm ? nm[1] : '';
  if(q.length < 2 && !noQ) return [];
  const d = digits(q), isPhone = !/^[^\d+]/.test(q) && d.length >= 3 && q.replace(/\D/g, '').length >= q.replace(/\s/g, '').length - 2;
  const toks = q.toLowerCase().split(/\s+/);
  const hits = [];
  for(const o of all()){
    let score = -1;
    if(noQ && String(o.no) === noQ) score = 5000;
    else if(noQ && !isPhone && String(o.no).startsWith(noQ)) score = 50;
    else if(noQ && /^\D/.test(q)) score = -1;
    else if(isPhone){ const pd = digits(o.phone); const i = pd.indexOf(d); if(i >= 0) score = (i === 0 ? 1000 : 500) - (pd.length - d.length); }
    else { const hay = (o.name + ' ' + o.street + ' ' + o.city + ' ' + o.company).toLowerCase();
           if(toks.every(t => hay.includes(t))) score = o.name.toLowerCase().startsWith(toks[0]) ? 300 : 100; }
    if(score >= 0) hits.push([score + Math.min(+o.orders||0, 99), o]);
  }
  return hits.sort((a,b) => b[0] - a[0]).slice(0, max).map(h => h[1]);
}

/* ---------- Nach dem Drucken speichern / aktualisieren ---------- */
function upsert(c, orderTotal, countOrder){
  const pd = digits(c.phone);
  if(!c.name && pd.length < 5) return null;
  const L = all();
  let o = (c.no && L.find(x => String(x.no) === String(c.no))) || (pd.length >= 5 && L.find(x => digits(x.phone) === pd)) || null;
  if(!o){
    o = { no: String(L.reduce((m,x) => Math.max(m, parseInt(x.no)||0), 0) + 1), orders:0, sum:0, first: today(), intern:'' };
    L.push(o);
  }
  Object.assign(o, { name: c.name || o.name, phone: c.phone || o.phone, street: c.street ?? o.street, street2: c.street2 ?? o.street2,
                     zip: c.zip ?? o.zip, city: fixCity(c.city ?? o.city), note: c.note ?? o.note });
  if(countOrder){ o.orders = (+o.orders||0) + 1; o.sum = Math.round(((+o.sum||0) + orderTotal) * 100) / 100; o.last = today(); if(!o.first) o.first = today(); }
  persist();
  return o;
}

return { all, search, upsert, importBuffer, importText, fileText, cleanAddresses, toCSV, count: () => all().length, digits };
})();
