/* Kundendatei: Import (CSV aus dem alten Kassensystem), Suche nach Telefon/Name/Kundennummer, automatisch speichern, Export.
   Gespeichert im Browser (localStorage) – nur auf diesem PC. */
window.Kunden = (() => {
'use strict';
const KEY = 'kunden';
// Spalten im Speicher (kompakt als Array)
const F = ['no','name','phone','street','street2','zip','city','note','intern','orders','sum','first','last','email','company','title','firstname','lastname'];
const toObj = a => Object.fromEntries(F.map((k,i) => [k, a[i] ?? '']));
const toArr = o => F.map(k => o[k] ?? '');
let list = null;

/* ---------- Hilfen ---------- */
const digits = s => { let d = String(s||'').replace(/\D/g, ''); if(d.startsWith('0049')) d = '0' + d.slice(4); else if(d.startsWith('49') && d.length > 10) d = '0' + d.slice(2); return d; };
const nv = s => { s = String(s ?? '').trim(); return /^n\.?\s?v\.?$/i.test(s) ? '' : s; };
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
  const col = (r, ...names) => { for(const n of names){ const i = H.indexOf(n); if(i >= 0 && nv(r[i])) return nv(r[i]); } return ''; };
  if(!H.includes('CUSTOMERNAME') && !H.includes('LASTNAME') && !H.includes('NAME')) throw new Error('Unbekanntes Format: Spalte CUSTOMERNAME/NAME fehlt.');
  const out = [];
  rows.slice(1).forEach(r => {
    const o = {
      no: col(r,'CUSTOMERNO','KUNDENNR'), name: col(r,'CUSTOMERNAME','NAME') || [col(r,'FIRSTNAME'), col(r,'LASTNAME')].filter(Boolean).join(' '),
      phone: col(r,'PHONE','TELEFON') || col(r,'MOBILE','MOBIL'), street: col(r,'ADDRESS','STRASSE'), street2: col(r,'ADDRESS2','ZUSATZ'),
      zip: col(r,'ZIP','PLZ'), city: fixCity(col(r,'CITY','ORT')), note: col(r,'COMMENT','LIEFERHINWEIS'),
      intern: col(r,'INTERNALCOMMENT','INTERN').replace(/^Kunde wurde über GloriaFood Bestellung angelegt$/i, ''),
      orders: Math.round(num(col(r,'ORDERSTOTAL','BESTELLUNGEN'))), sum: num(col(r,'ORDERSSUMTOTAL','UMSATZ')),
      first: col(r,'FIRSTORDERDATE'), last: col(r,'LASTORDERDATE'), email: col(r,'EMAIL'), company: col(r,'COMPANY'),
      title: col(r,'TITLE'), firstname: col(r,'FIRSTNAME'), lastname: col(r,'LASTNAME')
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
function replaceAll(arr){ list = arr; persist(); return list.length; }
function importBuffer(buf){ return replaceAll(fromCSV(decode(buf))); }
function importText(text){ return replaceAll(fromCSV(text)); }

/* ---------- Suche ---------- */
function search(q, max = 8){
  q = String(q||'').trim();
  // Kundennummer: „123“, „#123“, „Nr 123“, „Kd 123“ (Telefonnummern beginnen mit 0)
  const nm = q.match(/^(?:#|nr\.?|kd\.?(?:-?nr\.?)?|k)?\s*([1-9]\d{0,6})$/i), noQ = nm ? nm[1] : '';
  if(q.length < 2 && !noQ) return [];
  const d = digits(q), isPhone = !/^\D/.test(q) && d.length >= 3 && d.length >= q.replace(/\s/g, '').length - 1;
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

return { all, search, upsert, importBuffer, importText, toCSV, count: () => all().length, digits };
})();
