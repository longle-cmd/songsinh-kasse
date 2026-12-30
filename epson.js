/* Direktdruck auf Epson TM-T88 (V/VI, WLAN/LAN) über die eingebaute ePOS-Print-Schnittstelle.
   Kein Treiber, kein Druckdialog: die App schickt den Bon per HTTP direkt an die IP des Druckers.
   Voraussetzung: im Drucker (Web-Konfiguration, http://<IP>) ist „ePOS-Print“ aktiviert. */
window.EpsonEpos = (() => {
'use strict';
const xesc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
// Epson-Zeichensatz kennt das €-Zeichen nicht sicher → „EUR“; typografische Zeichen vereinfachen
const clean = s => String(s ?? '').replace(/€/g, 'EUR').replace(/[„“”]/g, '"').replace(/[‚‘’]/g, "'").replace(/[–—]/g, '-').replace(/×/g, 'x').replace(/·/g, '-').replace(/…/g, '...');
const money = n => n.toFixed(2).replace('.', ',');

/* ---------- kleiner ePOS-XML-Builder ---------- */
class B {
  constructor(cols){ this.cols = cols; this.x = ['<text lang="en"/><text smooth="true"/>']; }
  style({ align='left', w=1, h=1, bold=false, rev=false } = {}){
    this.x.push(`<text align="${align}"/><text width="${w}" height="${h}"/><text em="${bold}"/><text reverse="${rev}"/>`); return this;
  }
  seg(s, bold){ this.x.push(`<text em="${!!bold}"/><text>${xesc(clean(s))}</text>`); return this; }
  text(s){ this.x.push(`<text>${xesc(clean(s))}&#10;</text>`); return this; }
  line(ch='-'){ return this.style().text(ch.repeat(this.cols)); }
  feed(n=1){ this.x.push(`<feed line="${n}"/>`); return this; }
  image(img){ if(img) this.x.push(`<text align="center"/><image width="${img.w}" height="${img.h}" color="color_1" mode="mono">${img.data}</image>`); return this; }
  qr(data){ this.x.push(`<text align="center"/><symbol type="qrcode_model_2" level="level_m" width="5" height="0" size="0">${xesc(data)}</symbol><feed line="1"/>`); return this; }
  cut(){ this.x.push('<feed line="2"/><cut type="feed"/>'); return this; }
  xml(){ return '<epos-print xmlns="http://www.epson-pos.com/schemas/2011/03/epos-print">' + this.x.join('') + '</epos-print>'; }
}
// Zeilenumbruch auf n Zeichen
function wrap(s, n){
  const out = []; let cur = '';
  clean(s).split(/\s+/).forEach(w => {
    while(w.length > n){ if(cur){ out.push(cur); cur=''; } out.push(w.slice(0, n)); w = w.slice(n); }
    if(!cur) cur = w; else if((cur + ' ' + w).length <= n) cur += ' ' + w; else { out.push(cur); cur = w; }
  });
  if(cur) out.push(cur);
  return out.length ? out : [''];
}
// links Text (umbrechend), rechts Betrag in der ersten Zeile
function lr(b, left, right, indent = ''){
  const rw = right.length, lines = wrap(left, b.cols - rw - 1 - indent.length);
  lines.forEach((l, i) => {
    const s = indent + l;
    b.text(i === 0 && right ? s + ' '.repeat(Math.max(1, b.cols - s.length - rw)) + right : s);
  });
}

/* ---------- Logo → 1-Bit-Raster (Base64) ---------- */
let logoCache = { src:null, w:0, img:null };
function loadLogo(src, widthDots){
  if(logoCache.src === src && logoCache.w === widthDots) return Promise.resolve(logoCache.img);
  return new Promise(res => {
    const im = new Image();
    im.onload = () => { try {
      const w = Math.min(widthDots, 512) & ~7, h = Math.round(im.height * w / im.width);
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0,0,w,h); x.drawImage(im, 0, 0, w, h);
      const d = x.getImageData(0, 0, w, h).data, bpr = w / 8, bytes = new Uint8Array(bpr * h);
      for(let y = 0; y < h; y++) for(let xx = 0; xx < w; xx++){
        const i = (y*w + xx) * 4, a = d[i+3]/255, l = (0.299*d[i] + 0.587*d[i+1] + 0.114*d[i+2])*a + 255*(1-a);
        if(l < 128) bytes[y*bpr + (xx>>3)] |= 0x80 >> (xx & 7);
      }
      let bin = ''; bytes.forEach(v => bin += String.fromCharCode(v));
      logoCache = { src, w:widthDots, img:{ w, h, data: btoa(bin) } };
      res(logoCache.img);
    } catch(e) { console.warn('Logo nicht verwendbar:', e); res(null); } };
    im.onerror = () => res(null);
    im.src = src;
  });
}

/* ---------- Bons ---------- */
const typeLabel = o => o.type==='tisch' ? `Tisch ${o.table||'-'}` : o.type==='abholung' ? 'ABHOLUNG' : 'LIEFERUNG';
const fmtDate = d => d.toLocaleDateString('de-DE') + ' ' + d.toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'});

// Bon-Layout wie bisher in WinOrder (ohne TSE): A = 19 %, B = 7 %
const TAXL = r => +r === 19 ? 'A' : 'B';
const boNr = o => `${o.no} / ${String(new Date(o.time).getFullYear()).slice(2)}`;
const isFee = l => l.cat === 'lieferkosten';
const uhr = d => d.toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'});
function cust(b, o){
  if(o.type === 'tisch') return;
  const addr = [o.customer, ...(o.type === 'lieferung' ? [o.street, o.street2, [o.zip, o.city].filter(Boolean).join(' ')] : [])].filter(Boolean);
  const tel = [o.phone && 'Tel  ' + o.phone, o.custNo && 'Kunden-Nr.  ' + o.custNo].filter(Boolean);
  if(!addr.length && !tel.length) return;
  b.style().feed(1); addr.forEach(l => wrap(l, b.cols).forEach(t => b.text(t)));
  if(tel.length){ b.feed(1); tel.forEach(t => b.text(t)); }
  if(o.type === 'lieferung' && o.dnote){ b.style({ bold:true }); wrap(o.dnote, b.cols).forEach(t => b.text(t)); }
  b.style();
}
function vb(b, o){ if(o.when && o.type !== 'tisch'){ b.feed(1).style({ bold:true, h:2 }).text(`Vorbestellung zu  ${o.when} Uhr`).style(); } }
function two(b, l, r, bold){ const w = Math.floor(b.cols * .55); b.style({ bold:!!bold }).text(l + ' '.repeat(Math.max(1, w - l.length)) + r); }
function sec(b, t){ b.feed(1).style({ bold:true, w:2, h:1 }).text(t); b.line(); }

async function receipt(o, S, logoSrc){
  const b = new B(+S.epsonCols || 42), d = new Date(o.time);
  if(S.showLogo) b.image(await loadLogo(logoSrc, Math.round((+S.logoWidth || 35) * 7.1)));  // 180 dpi ≈ 7,1 Punkte/mm
  b.style({ align:'center', w:1, h:2, bold:true });
  wrap(S.name, b.cols).forEach(l => b.text(l));
  b.line();
  b.style({ align:'center' });
  wrap([S.addr1, S.addr2].filter(Boolean).join('   '), b.cols).forEach(l => b.text(l));
  if(S.phone) b.text('Telefon ' + S.phone);
  b.style();
  cust(b, o); vb(b, o);
  b.feed(1);
  b.style(); lr(b, 'Datum:', d.toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit',year:'2-digit'}) + '   ' + uhr(d) + ' Uhr');   // rechtsbündig, passt immer in eine Zeile
  if(o.type === 'tisch') two(b, 'Tisch:', String(o.table || '-'), true);
  sec(b, 'RECHNUNG' + (o.type === 'abholung' ? ' - Abholung' : o.type === 'lieferung' ? ' - Lieferung' : ''));
  o.items.forEach(l => {
    const right = `${money(l.unit*l.qty)} EUR ${TAXL(l.tax)}`;
    if(isFee(l)) return lr(b, 'Lieferpauschale', right, '   ');
    const pre = String(l.qty).padEnd(2) + ' ' + (l.nr ? `(${l.nr}) ` : '');
    wrap(pre + l.name, b.cols - right.length - 1).forEach((t, i) => b.style().text(i ? '   ' + t : t + ' '.repeat(Math.max(1, b.cols - t.length - right.length)) + right));
    l.opts.filter(x => !(x.hideKitchen && !x.price)).forEach(x => lr(b, ((/^(\d{3})\b/.exec(x.short || '') || [])[1] ? /^(\d{3})/.exec(x.short)[1] + ' ' : '') + x.name + (x.price ? ` (${x.price>0?'+':''}${money(x.price)})` : ''), '', '      '));
    if(l.qty > 1) b.text(`      je ${money(l.unit)} EUR`);
  });
  b.line();
  const sum = o.items.reduce((s,l)=>s+l.unit*l.qty, 0);
  b.style({ bold:true }); lr(b, 'Rechnungsbetrag', money(sum) + ' EUR');
  b.style().feed(1);
  if(o.type === 'abholung' && o.card) b.style({ bold:true }).text('Zahlung: Kartenzahlung').style();
  const byTax = {}; o.items.forEach(l => byTax[l.tax] = (byTax[l.tax]||0) + l.unit*l.qty);
  Object.keys(byTax).sort((a, c) => c - a).forEach(r => { const br = byTax[r], n = br/(1+r/100);
    lr(b, `${r}% MwSt. (${TAXL(r)})`, `${money(br).padStart(8)} EUR ${money(br-n).padStart(7)} EUR`); });
  const maps = S.mapsQR !== false && window.mapsURL && window.mapsURL(o);
  if(maps){ b.feed(1); b.qr(maps); }
  b.style({ align:'center' }).feed(1);
  if(S.taxId) b.text('Steuernummer  ' + S.taxId);
  wrap(S.footer, b.cols).forEach(l => b.text(l));
  return b.cut().xml();
}

function kitchen(o, S){
  const items = o.items.filter(l => !isFee(l) && (l.kitchen || !S.kitchenCopyPerCategory));
  if(!items.length) return null;
  const b = new B(+S.epsonCols || 42), d = new Date(o.time);
  const size = S.kitchenSize === 'xl' ? { w:2, h:2 } : S.kitchenSize === 'large' ? { w:1, h:2 } : { w:1, h:1 };
  const cols = Math.floor(b.cols / size.w);
  if(o.storno) b.style({ align:'center', w:1, h:2, bold:true, rev:true }).text(' ALLES STORNIERT - NICHT KOCHEN ');
  else if(o.edited) b.style({ align:'center', w:1, h:2, bold:true, rev:true }).text(' GEÄNDERTE BESTELLUNG ');
  cust(b, o); vb(b, o);
  b.feed(1);
  two(b, 'Bestellung:', boNr(o), true);
  two(b, 'Bestellzeit', uhr(d) + ' Uhr');
  sec(b, `${o.storno ? 'STORNO' : 'KÜCHENBON'} - ${typeLabel(o)}`);
  items.forEach(l => {
    b.style({ ...size, bold:true });
    const pre = String(l.qty).padEnd(2) + ' ';
    wrap(`${pre}${l.nr ? '(' + l.nr + ') ' : ''}${l.short || l.name}`, cols).forEach((t, i) => b.text(i ? '   ' + t : t));
    b.style({ w:1, h: size.h });
    l.opts.filter(x => !x.hideKitchen).forEach(x => wrap(x.short || x.name, b.cols - 8).forEach(t => b.text('        ' + t)));
    if(l.note){ b.style({ w:1, h:size.h, bold:true, rev:true }); wrap(' !! ' + l.note + ' ', b.cols).forEach(t => b.text(t)); }
    b.line();
  });
  if(o.note){ b.style({ ...size, bold:true }); wrap(o.note, cols).forEach(t => b.text(t)); }
  return b.cut().xml();
}

/* ---------- Senden ---------- */
// Welcher Weg zum Drucker funktioniert hat, merken (spart beim nächsten Bon einen Fehlversuch)
let lastWay = null;
const isPrivateIP = h => /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|127\.|169\.254\.)/.test(h.replace(/:\d+$/, ''));
async function send(ip, xml, timeoutMs = 10000){
  if(!ip) throw new Error('Keine IP-Adresse für den Epson-Drucker eingetragen (Einstellungen).');
  const host = ip.replace(/^https?:\/\//, '').replace(/\/.*$/, '');
  /* Wege zum Drucker:
     'http'      – Seite selbst per http/Datei geöffnet (PC-Server, Doppelklick)
     'http-lna'  – https-Seite in Chrome/Edge: http mit „Local Network Access“ (einmalige Rückfrage „Zulassen“, kein Zertifikat nötig)
     'https'     – https-Seite in Safari/iPhone: verschlüsselt, Drucker-Zertifikat muss vertraut sein */
  let ways;
  if(/^https:/i.test(ip)) ways = ['https'];
  else if(/^http:/i.test(ip) || location.protocol !== 'https:') ways = ['http'];
  else ways = (navigator.userAgentData && isPrivateIP(host)) ? ['http-lna', 'https'] : ['https'];
  if(lastWay && ways.includes(lastWay)) ways = [lastWay, ...ways.filter(w => w !== lastWay)];
  const body = '<?xml version="1.0" encoding="utf-8"?><s:Envelope xmlns:s="http://schemas.xmlsoap.org/soap/envelope/"><s:Body>'
             + xml + '</s:Body></s:Envelope>';
  let res = null, lastErr = null;
  for(const way of ways){
    const url = `${way === 'https' ? 'https' : 'http'}://${host}/cgi-bin/epos/service.cgi?devid=local_printer&timeout=${timeoutMs}`;
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), timeoutMs + 3000);
    const opt = { method:'POST', body, signal: ctl.signal,
      headers: { 'Content-Type':'text/xml; charset=utf-8', 'If-Modified-Since':'Thu, 01 Jan 1970 00:00:00 GMT', 'SOAPAction':'""' } };
    if(way === 'http-lna') opt.targetAddressSpace = 'local';
    try { res = await fetch(url, opt); lastWay = way; break; }
    catch(e) { lastErr = e; }
    finally { clearTimeout(t); }
    if(way === 'https'){
      // 2. Versuch als „einfache“ Anfrage ohne Zusatz-Header (kein CORS-Vorabtest, den ältere Druckerkarten evtl. nicht beantworten)
      const ctl2 = new AbortController(); const t2 = setTimeout(() => ctl2.abort(), timeoutMs + 3000);
      try { res = await fetch(url, { method:'POST', body, signal: ctl2.signal, headers: { 'Content-Type':'text/plain;charset=utf-8' } }); lastWay = way; break; }
      catch(e) { lastErr = e; }
      finally { clearTimeout(t2); }
    }
  }
  if(!res){
    // Diagnose: ist der Drucker per https überhaupt erreichbar (Zertifikat ok)? Dann liegt es an CORS.
    let diag = '';
    if(ways.includes('https')){
      try { const c = new AbortController(); setTimeout(() => c.abort(), 6000);
            await fetch(`https://${host}/`, { mode:'no-cors', signal:c.signal, cache:'no-store' }); diag = 'Verbindung+Zertifikat OK, Drucker lehnt Anfrage der Kasse ab (CORS)'; }
      catch(e) { diag = 'keine sichere Verbindung (' + (e && e.name) + ')'; }
    }
    const tech = ` [Technisch: ${lastErr ? (lastErr.name + ': ' + lastErr.message) : '?'}${diag ? ' | ' + diag : ''}]`;
    if(ways.includes('https')) throw new Error(`Epson unter ${host} nicht erreichbar. Gleiches WLAN? IP richtig? `
      + (ways.includes('http-lna') ? 'In Chrome die Frage nach „Geräten im lokalen Netzwerk“ mit „Zulassen“ beantworten. ' : '')
      + 'Auf dem iPhone muss das Drucker-Zertifikat installiert und vertraut sein.' + tech);
    throw new Error(`Epson-Drucker unter ${host} nicht erreichbar. Gleiches WLAN? IP richtig? ePOS-Print aktiviert?` + tech);
  }
  const txt = await res.text();
  const m = txt.match(/<response[^>]*>/);
  if(!m) throw new Error(`Unerwartete Antwort vom Drucker (HTTP ${res.status}).`);
  const ok = /success="true"/.test(m[0]);
  if(!ok){
    const code = (m[0].match(/code="([^"]*)"/) || [])[1] || '';
    const hint = { EPTR_COVER_OPEN:'Deckel offen', EPTR_REC_EMPTY:'Papier leer', EX_TIMEOUT:'Zeitüberschreitung',
                   EPTR_AUTOMATICAL:'Fehler (z. B. Papierstau)', EPTR_CUTTER:'Abschneider-Fehler', DeviceNotFound:'Gerät „local_printer“ nicht gefunden',
                   EX_BADPORT:'Drucker belegt / nicht verbunden', EPTR_MECHANICAL:'Mechanischer Fehler' }[code] || code || 'unbekannt';
    throw new Error('Epson meldet: ' + hint);
  }
  return true;
}

return { receipt, kitchen, send };
})();
