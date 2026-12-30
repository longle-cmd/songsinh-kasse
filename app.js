/* Kasse – Bestellungen aufnehmen, Rechnung & Küchenzettel drucken (Star TSP100III via Druckertreiber) */
(() => {
'use strict';
const M = window.MENU;
const $ = s => document.querySelector(s);
const eur = n => n.toFixed(2).replace('.', ',') + ' €';
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const LS = { get:(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}}, set:(k,v)=>localStorage.setItem(k,JSON.stringify(v)) };

const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const defaults = { name:M.restaurant?.name||'Restaurant', addr1:M.restaurant?.addr1||'', addr2:M.restaurant?.addr2||'',
  phone:M.restaurant?.phone||'', taxId:'43/126/14503', footer:'Wir wünschen Ihnen einen guten Appetit', paper:'80', kitchenSize:'normal',
  kitchenCopyPerCategory:true, clearAfterPrint:true, nextNo:1, showLogo:true, logoWidth:'25', minOrder:'10', mapsQR:true, lunchAlways:false,
  kitchenPrinter:IOS?'tpa':'epson', receiptPrinter:IOS?'tpa':'epson', epsonIp:'192.168.178.24', epsonCols:'42',
  callMonitor:false, fritzHost:'fritz.box', callPush:false, ntfyTopic:'',
  zones:'1,50 | 15 | Harsefeld\n2,00 | 20 | Ohrensen, Hollenbeck\n2,50 | 25 | Bargstedt, Ahlerstedt, Issendorf, Kakerbeck, Kammerbusch, Bliedersdorf, Ruschwedel, Revenahe, Griemshorst\n3,50 | 30 | Ahrenswohlde, Ahrensmoor, Wangersen, Wiegersen, Ottendorf, Oersdorf, Brest, Helmste, Nottensdorf, Bokel, Postmoor, Doosthof, Klethen' };
const DEFAULT_LOGO = window.DEFAULT_LOGO || '';
let logoUrl = null;
const logoSrc = () => logoUrl || DEFAULT_LOGO;
let settings = Object.assign({}, defaults);
const EMPTY = { when:'', whenM:'', started:false, custNew:false, feeManual:false, card:false, table:'', customer:'', phone:'', street:'', street2:'', zip:'', city:'', dnote:'', custNo:'', custInfo:null, note:'', items:[] };
let order = Object.assign({ type:'tisch' }, JSON.parse(JSON.stringify(EMPTY)), LS.get('order', {}));   // Kopie, nie die Vorlage selbst   // offene Bestellung bleibt je Gerät
const today = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset()*60000).toISOString().slice(0,10); };  // Ortszeit

// ---------- Menü vorbereiten ----------
const allItems = [];
// Artikelnummer vergleichen ohne Punkt/Leerzeichen: „s7“ = „S.7“, „d2“ = „D.2“
const nrKey = v => String(v||'').toLowerCase().replace(/[\s.]/g, '');
M.categories.forEach(cat => cat.items.forEach(it => { it._cat = cat; it._p0 = it.price; allItems.push(it);
  if(it.nr && !it.mod) it.nr = String(it.nr).toUpperCase(); }));   // Artikelnummern einheitlich groß: 60A, S.1A
// Häufigste Wünsche zuerst (im Gericht-Fenster und in der Leiste über dem Ziffernblock)
const TOP_WISH = ['ohne Gemüse', 'ohne Geschmacksverstärker', 'scharf', 'nicht scharf'];
const wishRank = n => { const i = TOP_WISH.indexOf(String(n).trim()); return i < 0 ? 99 : i; };
if(M.groups?.wuensche?.choices) M.groups.wuensche.choices.sort((a, b) => wishRank(a.name) - wishRank(b.name));
const groupsOf = it => (it.groups || []).map(g => typeof g === 'string' ? Object.assign({id:g}, M.groups[g]) : g).filter(g => g && g.choices);

// ---------- Mittagsmenü nur zu Mittagszeiten (Di–Fr 11–15, Sa 12–15, nicht an Feiertagen) ----------
const LUNCH_CAT = 'mittagsmenue';
function holidaysNI(y){   // gesetzliche Feiertage Niedersachsen
  const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),
        h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),
        mon=Math.floor((h+l-7*m+114)/31),day=((h+l-7*m+114)%31)+1;
  const easter = new Date(y, mon-1, day), rel = n => { const x = new Date(easter); x.setDate(x.getDate()+n); return x; };
  const key = x => `${x.getFullYear()}-${x.getMonth()+1}-${x.getDate()}`;
  return new Set([new Date(y,0,1), rel(-2), rel(0), rel(1), new Date(y,4,1), rel(39), rel(49), rel(50),
                  new Date(y,9,3), new Date(y,9,31), new Date(y,11,25), new Date(y,11,26)].map(key));
}
function isHoliday(d = new Date()){ return holidaysNI(d.getFullYear()).has(`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`); }
function lunchOpen(d = new Date()){
  if(settings.lunchAlways) return true;
  const wd = d.getDay(), t = d.getHours()*60 + d.getMinutes();
  if(isHoliday(d)) return false;
  if(wd >= 2 && wd <= 5) return t >= 11*60 && t < 15*60;
  if(wd === 6) return t >= 12*60 && t < 15*60;
  return false;
}
const visibleCats = () => M.categories.filter(c => c.id !== LUNCH_CAT || lunchOpen());
let lunchState = null;
setInterval(() => { const now = lunchOpen(); if(now !== lunchState){ lunchState = now; if(!now && activeCat === LUNCH_CAT) activeCat = null; renderCategories(); renderDishes(); } }, 30000);

// ---------- Kategorien & Gerichte ----------
let activeCat = null;
function renderCategories(){
  const nav = $('#categories');
  nav.innerHTML = `<button data-c="" class="${activeCat?'':'on'}">Alle</button>` +
    visibleCats().map(c => `<button data-c="${esc(c.id)}" class="${activeCat===c.id?'on':''}">${esc(c.name)}</button>`).join('');
}
$('#categories').addEventListener('click', e => {
  const b = e.target.closest('button'); if(!b) return;
  activeCat = b.dataset.c || null; $('#search').value=''; renderCategories(); renderDishes();
  $('#dishes').scrollTop = 0;
});
function priceLabel(it){
  const gs = groupsOf(it); const min = Math.min(0, ...gs.filter(g=>g.type!=='multi'&&g.required!==false).map(g=>Math.min(...g.choices.map(c=>c.price||0))));
  const hasVar = gs.some(g => g.type!=='multi' && g.choices.some(c => (c.price||0)!==0));
  return (hasVar ? 'ab ' : '') + eur(it.price + min);
}
// „3×54“ = 3 Portionen von Nr. 54 (auch 3x54 oder 3*54)
const splitQty = v => { const m = String(v).match(/^\s*(\d{1,2})\s*[×x*]\s*(.*)$/i); return m ? { n:Math.max(1, +m[1]), q:m[2] } : { n:0, q:String(v) }; };
function renderDishes(){
  const q = splitQty($('#search').value).q.trim().toLowerCase();
  lunchState = lunchOpen();
  let cats = visibleCats().filter(c => !activeCat || c.id === activeCat);
  // Nummer getippt → ganze Kategorie dieses Artikels als Liste, Treffer markiert (wie im bisherigen Kassensystem)
  const k = nrKey(q); let sel = null;
  if(k){ const vis = cats.flatMap(c => c.items);
    sel = vis.find(it => nrKey(it.nr) === k) || vis.find(it => nrKey(it.nr).startsWith(k)) || null;
    if(sel) cats = [sel._cat]; }
  selMoved = false;
  const pc = !matchMedia('(max-width:700px)').matches;   // PC: immer kompakte Liste wie im bisherigen Kassensystem
  $('#dishes').classList.toggle('list', !!q || pc);
  $('#dishes').classList.toggle('browse', pc && !q);
  document.body.classList.toggle('searching', !!q);
  let html = '';
  cats.forEach(c => {
    const items = sel ? c.items : c.items.filter(it => !q || it.name.toLowerCase().includes(q));
    if(!items.length) return;
    html += `<h3>${esc(c.name)}</h3>` + items.map(it => `<button class="dish${it === sel ? ' sel' : ''}" data-id="${allItems.indexOf(it)}">
      ${it.nr?`<span class="nr">${esc(it.nr)}</span>`:''}<span class="nm">${esc(it.name)}</span>${it.spicy?`<span class="sp">🌶 ${esc(it.spicy)}</span>`:''}<span class="pr">${priceLabel(it)}</span></button>`).join('');
  });
  $('#dishes').innerHTML = html || '<p class="muted">Nichts gefunden.</p>';
  // Anzeige über dem Ziffernblock: was getippt wurde + Treffer
  const raw = $('#search').value.trim();
  if(padField()) updPadDisplay();
  else { $('#npIn').textContent = raw || '';
  $('#npIn').classList.toggle('empty', !raw);
  const sqn = splitQty(raw).n, pre = sqn ? `<b>${sqn}×</b> ` : '';
  $('#npHit').innerHTML = !raw ? (padMsg && Date.now() - padMsg.t < 6000 ? `<span class="np-ok">${esc(padMsg.txt)}</span>` : 'Nummer eintippen') : sqn && !q ? `${sqn}× – jetzt Nummer eintippen` : sel ? `${pre}<b>${esc(sel.name)}</b> · ${priceLabel(sel)}`
    : html ? 'Gericht antippen oder weiter tippen' : '<span class="warn">Keine Nummer gefunden</span>'; }
  const s = $('#dishes .dish.sel'); if(s) s.scrollIntoView({ block: padOn() ? 'start' : 'nearest' }); else $('#dishes').scrollTop = 0;
}
let selMoved = false;
var padMsg = null;   // letzte Buchung kurz in der schwarzen Anzeige zeigen
function padNote(txt){ padMsg = { txt, t:Date.now() }; if(!padOn()) toast(txt); if(!padField()) renderDishes(); clearTimeout(padNote._t); padNote._t = setTimeout(() => { if(!$('#search').value && !padField()) renderDishes(); }, 6100); }
function moveSel(d){
  const list = [...document.querySelectorAll('#dishes .dish')]; if(!list.length) return;
  let i = list.findIndex(b => b.classList.contains('sel'));
  list.forEach(b => b.classList.remove('sel'));
  i = i < 0 ? (d > 0 ? 0 : list.length - 1) : Math.max(0, Math.min(list.length - 1, i + d));
  list[i].classList.add('sel'); list[i].scrollIntoView({ block: padOn() ? 'start' : 'nearest' }); selMoved = true;
}
$('#search').addEventListener('input', () => { activeCat = null; renderCategories(); renderDishes(); });

// ---------- Ziffernblock fürs iPhone (wie der Nummernblock am PC) ----------
const MOBILE = matchMedia('(max-width:700px)');
const padOn = () => document.body.classList.contains('pad-on');
function setPad(on){
  document.body.classList.toggle('pad-on', on);
  localStorage.setItem('numpad', on ? '1' : '0');
  $('#search').setAttribute('inputmode', on ? 'none' : 'search');
  if(on && MOBILE.matches) $('#search').blur();   // PC: Suchfeld bleibt für die Tastatur nutzbar
}
// Wunsch-Knöpfe: die 4 häufigsten immer, die übrigen hinter „Weitere“
$('#npWish').innerHTML = allItems.filter(it => it.mod).sort((a, b) => wishRank(a.name) - wishRank(b.name))
  .map(it => `<button data-w="${esc(it.nr)}"${wishRank(it.name) < 99 ? ' class="top"' : ' class="extra"'}>${esc(it.name)}</button>`).join('')
  + '<button data-more="1" class="more">Weitere Wünsche ▾</button>';
$('#npWish').addEventListener('click', e => { const b = e.target.closest('button'); if(!b) return;
  if(b.dataset.more){ const open = $('#npWish').classList.toggle('open'); b.textContent = open ? 'Weniger ▴' : 'Weitere Wünsche ▾'; return; }
  const it = allItems.find(x => x.mod && x.nr === b.dataset.w); if(it) addLine(it, [], '', 1);
  $('#npWish').classList.remove('open'); $('#npWish .more').textContent = 'Weitere Wünsche ▾'; });
// Ziffernblock schreibt ins gerade aktive Feld: Kundensuche, Telefon, PLZ, Tisch-Nr. … – sonst in die Gerichtesuche
const PAD_FIELDS = { '#custSearch':'Kunde suchen', '#custPhone':'Telefon', '#custZip':'PLZ', '#tableNo':'Tisch-Nr.', '#custStreet':'Straße / Hausnr.',
  '#custStreet2':'Adresszusatz', '#custName':'Name', '#custCity':'Ort' };
var padTarget = null;
document.addEventListener('focusin', e => {
  const sel = Object.keys(PAD_FIELDS).find(x => e.target.matches(x));
  if(sel) padTarget = e.target; else if(e.target.id === 'search' || e.target.closest('#dishes, #categories')) padTarget = null;
  updPadDisplay();
});
function padField(){ return padTarget && !padTarget.closest('.hidden') && padTarget.offsetParent ? padTarget : null; }
function updPadDisplay(){
  const f = padField(); if(!f){ renderDishes(); return; }
  const v = f.value.trim(), lbl = PAD_FIELDS[Object.keys(PAD_FIELDS).find(x => f.matches(x))];
  $('#npIn').textContent = v || ''; $('#npIn').classList.toggle('empty', !v);
  $('#npHit').innerHTML = f.id === 'custSearch'
    ? (!v ? 'Kunde: Telefon oder Kd-Nr. eintippen' : sugList.length ? `<b>${esc(sugList[0].name)}</b> · ↵ übernehmen` : '↵ = neuer Kunde')
    : `${esc(lbl)} · ↵ weiter`;
}
// Fokus beim Antippen der Tasten nicht verlieren (Kundenvorschläge bleiben offen)
$('#numpad').addEventListener('pointerdown', e => { if(e.target.closest('button')) e.preventDefault(); });
$('#numpad').addEventListener('mousedown', e => { if(e.target.closest('button')) e.preventDefault(); });
$('#numpad .np-keys').addEventListener('click', e => {
  const b = e.target.closest('button'); if(!b) return;
  const f = padField(), s = f || $('#search'), k = b.dataset.k;
  if(k === 'ok'){ s.dispatchEvent(new KeyboardEvent('keydown', { key:'Enter', bubbles:true, cancelable:true })); if(f) setTimeout(updPadDisplay, 50); return; }
  if(k === 'abc'){ if(!f) setPad(false); s.focus(); return; }
  if(k === '×' && (f || !/^\d{1,2}$/.test(s.value.trim()))){ toast('Erst Menge, dann × und Nummer: z. B. 3 × 54'); return; }
  if(k === 'bs' && !f && !s.value){ undoLast(); return; }
  s.value = k === 'bs' ? s.value.slice(0, -1) : s.value + k;
  s.dispatchEvent(new Event('input', { bubbles:true }));
  if(f){ if(document.activeElement !== f && !MOBILE.matches) f.focus(); updPadDisplay(); setTimeout(updPadDisplay, 300); }
});
$('#btnPad').addEventListener('click', () => setPad(!padOn()));
// Kategorien links am PC: standardmäßig aus, per ☰ einblenden
// Kategorien-Spalte am PC nicht mehr nötig (Suche/Ziffernblock) → immer aus
document.body.classList.add('cats-off');
$('#search').addEventListener('focus', () => { if(padOn() && MOBILE.matches) $('#search').blur(); });
// iPhone: Ziffernblock immer zuerst. PC/Surface: gemerkte Wahl, bei Touchscreen standardmäßig an
const TOUCH = navigator.maxTouchPoints > 0 || matchMedia('(pointer:coarse)').matches;
if(MOBILE.matches) setPad(true); else setPad(localStorage.getItem('numpad') ? localStorage.getItem('numpad') === '1' : TOUCH);
$('#search').addEventListener('keydown', e => {
  if(e.key === 'ArrowDown' || e.key === 'ArrowUp'){ e.preventDefault(); moveSel(e.key === 'ArrowDown' ? 1 : -1); return; }
  if(e.key === 'Backspace' && !e.target.value && !e.repeat){ e.preventDefault(); undoLast(); return; }
  if(e.key !== 'Enter') return;
  e.preventDefault();
  if(!e.target.value.trim() && !selMoved){   // Enter bei leerer Anzeige = Küche + Rechnung drucken
    if(!order.items.length){ padNote('Erst Gerichte eintippen'); return; }
    if(printing) return;
    padNote('🖨 Wird gedruckt …'); $('#btnBoth').click(); return; }
  const sq = splitQty(e.target.value), q = sq.q.trim().toLowerCase();
  const k = nrKey(q);
  // Nummer einer Sorte/Größe (z. B. 401 = Ente mittel) → Gericht mit dieser Auswahl öffnen
  let preset = null;
  if(k) for(const it of allItems){ groupsOf(it).forEach((g, gi) => g.choices.forEach((c, ci) => { if(!preset && c.nr && nrKey(c.nr) === k) preset = { it, gi, ci }; })); if(preset) break; }
  const selB = $('#dishes .dish.sel'), selIt = selB && allItems[+selB.dataset.id];
  const hit = (selMoved && selIt) || (k && allItems.find(it => nrKey(it.nr) === k || (it.alias && nrKey(it.alias) === k))) || (preset && preset.it)
            || selIt || (document.querySelectorAll('.dish').length===1 && allItems[+$('.dish').dataset.id]);
  if(!hit) return;
  if(hit._cat && hit._cat.id === LUNCH_CAT && !lunchOpen()){ toast(isHoliday() ? 'Heute Feiertag – kein Mittagsmenü' : 'Mittagsmenü nur Di–Fr 11–15 Uhr, Sa 12–15 Uhr'); return; }
  e.target.value=''; renderDishes();
  if(hit.mod){ addLine(hit, [], '', 1); return; }   // Wunsch-Kürzel → sofort ans letzte Gericht
  if(hit._cat.id === 'lieferkosten'){ addLine(hit, [], '', 1); $('#search').value=''; renderDishes(); return; }   // Lieferkosten ohne Dialog
  const pr = preset && preset.it === hit ? preset : null;
  setTimeout(() => openItem(hit, null, true, pr, sq.n), 0);   // per Nummer → Anzahl bestätigen (Enter)
});
$('#dishes').addEventListener('click', e => { const b = e.target.closest('.dish'); if(b) openItem(allItems[+b.dataset.id]); });

// ---------- Optionen-Dialog ----------
let current = null, curQty = 1;
function openItem(it, editIndex = null, askQty = false, preset = null, qty = 0){
  const gs = groupsOf(it);
  const existing = editIndex != null ? order.items[editIndex] : null;
  if(existing == null && (it.mod || (!askQty && !gs.some(g => g.type !== 'multi')))){ addLine(it, [], '', 1); return; }  // nur optionale Wünsche → direkt hinzufügen (Zeile antippen zum Ändern)
  current = { it, gs, editIndex, fromSearch: askQty };
  curQty = existing ? existing.qty : (qty || 1);   // immer mindestens 1
  $('#optTitle').textContent = (it.nr ? it.nr + '. ' : '') + it.name;
  $('#optDesc').textContent = [priceLabel(it), it.desc].filter(Boolean).join(' · ');
  $('#optNote').value = existing ? existing.note : '';
  $('#optQty').value = curQty;
  $('#optGroups').innerHTML = gs.map((g, gi) => {
    const multi = g.type === 'multi';
    const req = !multi && g.required !== false;
    return `<fieldset class="grp${multi?(g.tiles?' wishes':''):' single'}${!multi&&g.choices.length<=3?' row':''}"><legend>${esc(g.name)}${req?'<span class="req">Pflicht</span>':''}</legend><div class="choices">` +
      g.choices.map((c, ci) => {
        const checked = existing ? existing.opts.some(o => o.g===gi && o.c===ci)
                      : preset && preset.gi === gi ? preset.ci === ci : (!multi && ci===0 && (g.preselect || req));
        if(!multi) return `<label class="choice tile"><input type="radio" name="g${gi}" value="${ci}" ${checked?'checked':''} ${req?'required':''}>
          <span>${c.nr?`<small>#${esc(c.nr)}</small>`:/^\d{3}\b/.test(c.short||'')?`<small>${c.short.slice(0,3)}</small>`:''}<b>${esc(c.name)}</b><em>${g.surcharge ? (c.price ? '+ ' + eur(c.price) : 'inklusive') : eur(it.price + (c.price||0))}</em></span></label>`;
        if(g.tiles) return `<label class="choice tile wish${c.name.length > 18 ? ' wide' : ''}"><input type="checkbox" name="g${gi}" value="${ci}" ${checked?'checked':''}>
          <span><b>${esc(c.name)}</b></span></label>`;
        return `<label class="choice"><input type="checkbox" name="g${gi}" value="${ci}" ${checked?'checked':''}>
        <span>${esc(c.name)}${c.price?` ${c.price>0?'+':''}${eur(c.price)}`:''}</span></label>`;
      }).join('') + `</div></fieldset>`;
  }).join('');
  $('#optOk').dataset.label = existing ? 'Übernehmen' : 'Hinzufügen';
  updOptTotal();
  $('#optDialog').showModal();
  $('#optQty').setAttribute('inputmode', padOn() ? 'none' : 'numeric');
  if(askQty && (!padOn() || !MOBILE.matches)) setTimeout(() => { $('#optQty').focus(); $('#optQty').select(); }, 0);
}
$('#optForm').addEventListener('keydown', e => {
  if(e.key === 'Enter' && e.target.tagName !== 'BUTTON'){ e.preventDefault(); $('#optOk').click(); }
});
// Button zeigt den Gesamtpreis der Auswahl: „Hinzufügen · 18,00 €“
function updOptTotal(){
  if(!current) return;
  let unit = current.it.price;
  current.gs.forEach((g, gi) => document.querySelectorAll(`#optGroups input[name="g${gi}"]:checked`).forEach(inp => unit += g.choices[+inp.value].price || 0));
  const n = readQty();
  $('#optOk').textContent = `${n > 1 ? n + '× ' : ''}${$('#optOk').dataset.label}  ${eur(unit * n)}`;
}
$('#optGroups').addEventListener('change', updOptTotal);
$('#optQty').addEventListener('input', updOptTotal);
$('#optX').onclick = () => $('#optDialog').close('cancel');
const readQty = () => Math.min(99, Math.max(1, parseInt($('#optQty').value) || 1));
$('#optMinus').onclick = () => { $('#optQty').value = Math.max(1, readQty()-1); updOptTotal(); };
$('#optPlus').onclick = () => { $('#optQty').value = Math.min(99, readQty()+1); updOptTotal(); };
$('#optDialog').addEventListener('close', () => {
  if($('#optDialog').returnValue !== 'ok' || !current) { current = null; return; }
  const opts = [];
  current.gs.forEach((g, gi) => document.querySelectorAll(`#optGroups input[name="g${gi}"]:checked`).forEach(inp => opts.push({ g:gi, c:+inp.value })));
  const note = $('#optNote').value.trim();
  curQty = readQty();
  if(current.editIndex != null){
    const l = order.items[current.editIndex];
    l.opts.filter(o => o.g < 0).forEach(o => opts.push(o));   // angeheftete Extras behalten
    Object.assign(l, buildLine(current.it, opts, note, curQty));
    save(); renderCart();
  } else addLine(current.it, opts, note, curQty);
  const back = current.fromSearch; current = null;
  if(back) $('#search').focus();   // nächste Nummer direkt eintippen
});

let flashLine = null;   // zuletzt geänderte Zeile kurz aufleuchten lassen
// „201 Gebratene Nudeln“: Nummer der Beilage mit anzeigen (aus dem Küchentext „201 statt Reis: …“)
const optNm = o => { const m = /^(\d{3})\b/.exec(o.short || ''); return (m ? m[1] + ' ' : '') + o.name; };
function buildLine(it, opts, note, qty){
  const gs = groupsOf(it);
  const optList = opts.map(o => o.g < 0 ? Object.assign({}, o) : ({ g:o.g, c:o.c, group:gs[o.g].name, name:gs[o.g].choices[o.c].name, price:gs[o.g].choices[o.c].price||0, short:gs[o.g].choices[o.c].short, hideKitchen:!!gs[o.g].choices[o.c].hideKitchen }));
  return { key: allItems.indexOf(it), nr: it.nr||'', name: it.name, short: it.short, cat: it._cat.id,
    tax: it.tax ?? it._cat.tax ?? 7, kitchen: it._cat.kitchen !== false,
    unit: it.price + optList.reduce((s,o)=>s+o.price,0), opts: optList, note, qty };
}
function addLine(it, opts, note, qty){
  if(it.attach && attachExtra(it, qty)) return;
  if(it.mod){ attachWish(it); return; }
  if(it._cat.id === 'lieferkosten'){   // von Hand eingegeben → ersetzt die automatischen Lieferkosten
    order.items = order.items.filter(x => x.cat !== 'lieferkosten'); order.items.push(buildLine(it, [], '', 1));
    order.feeManual = true; save(); renderCart(); toast(`Lieferkosten ${eur(it.price)}`); return; }
  const l = buildLine(it, opts, note, qty);
  const same = order.items.find(x => x.key===l.key && x.note===l.note && JSON.stringify(x.opts)===JSON.stringify(l.opts));
  if(same) same.qty += qty; else order.items.push(l);
  flashLine = same || l;
  save(); renderCart();
  const ex = l.opts.filter(o => o.price || o.short).map(optNm).join(', ');
  padNote(`✓ ${qty > 1 ? qty + '× ' : ''}${it.nr ? it.nr + ' ' : ''}${it.name}${ex ? ' + ' + ex : ''}`);
}
// ⌫ bei leerer Anzeige: zuletzt eingegebene Zeile wieder entfernen
function undoLast(){
  const idx = (() => { for(let j = order.items.length - 1; j >= 0; j--) if(order.items[j].cat !== 'lieferkosten') return j; return -1; })();
  if(idx < 0){ padNote('Nichts zum Entfernen'); return; }
  const l = order.items[idx]; order.items.splice(idx, 1); save(); renderCart();
  padNote(`↶ entfernt: ${l.qty > 1 ? l.qty + '× ' : ''}${l.nr ? l.nr + ' ' : ''}${l.name}`);
}

// „Nudeln/gebr. Reis statt Reis“ (201/202) an das zuletzt eingegebene Gericht anheften
function attachExtra(it, qty){
  for(let i = order.items.length - 1; i >= 0; i--){
    const l = order.items[i], def = allItems[l.key];
    if(!def) continue;
    const gs = groupsOf(def);
    const gi = gs.findIndex(g => g.choices.some(c => c.name === it.attach));
    if(gi < 0) continue;   // Gericht ohne Reis-Beilage (z. B. Suppe, Nudelgericht) → weiter zum vorherigen
    const ci = gs[gi].choices.findIndex(c => c.name === it.attach);
    const opts = l.opts.filter(o => o.g !== gi).concat({ g:gi, c:ci }).sort((a,b) => a.g - b.g || a.c - b.c);
    const n = Math.min(qty, l.qty);
    if(n === l.qty){ Object.assign(l, buildLine(def, opts, l.note, l.qty)); flashLine = l; }
    else { l.qty -= n; flashLine = buildLine(def, opts, l.note, n); order.items.splice(i + 1, 0, flashLine); }   // nur ein Teil der Portionen
    save(); renderCart();
    padNote(`✓ ${it.nr ? it.nr + ' ' : ''}${it.attach || it.name} → ${def.nr || def.name}`);
    return true;
  }
  return false;   // kein passendes Gericht → als eigene Zeile
}

// Wunsch-Kürzel (oz, ok, 0c …) an das letzte Gericht hängen (nicht an Getränke/Extras)
function attachWish(it){
  const NO = ['getraenke','extras','lieferkosten','kuerzel'];
  for(let i = order.items.length - 1; i >= 0; i--){
    const l = order.items[i], def = allItems[l.key];
    if(!def || NO.includes(l.cat)) continue;
    const gs = groupsOf(def);
    let opts = l.opts.slice();
    const gi = gs.findIndex(g => g.type === 'multi' && g.choices.some(c => c.name.toLowerCase() === it.name.toLowerCase()));
    if(gi >= 0){ const ci = gs[gi].choices.findIndex(c => c.name.toLowerCase() === it.name.toLowerCase());
      if(!opts.some(o => o.g === gi && o.c === ci)) opts.push({ g:gi, c:ci }); }
    else if(!opts.some(o => o.g < 0 && o.name === it.name)) opts.push({ g:-1, name:it.name, price:0, short:it.short });
    opts.sort((a,b) => (a.g < 0) - (b.g < 0) || a.g - b.g || (a.c||0) - (b.c||0));
    Object.assign(l, buildLine(def, opts, l.note, l.qty)); flashLine = l;
    save(); renderCart(); padNote(`✓ ${it.name} → ${def.nr || def.name}`);
    return;
  }
  toast('Erst ein Gericht eingeben, dann den Wunsch.');
}

// leerer Warenkorb: „＋ Gerichte hinzufügen“ → zur Eingabe (iPhone: Ziffernblock, PC: Suchfeld)
// Gerichte eingeben: am iPhone immer zuerst der Ziffernblock (auch wenn vorher auf ABC umgeschaltet wurde)
function goDishes(){ document.body.classList.remove('show-order'); if(MOBILE.matches) setPad(true); updateStart(); if(!padOn() || !MOBILE.matches) $('#search').focus(); }
document.addEventListener('click', e => { if(e.target.closest('#addFirst')) goDishes(); });

// Bestellfenster immer von oben zeigen (iPhone scrollte sonst ans Ende)
function toTop(){ const o = $('.order-scroll'); if(o) o.scrollTop = 0; const a = $('.order'); if(a) a.scrollTop = 0; window.scrollTo(0, 0); }
let wasOpen = false;
new MutationObserver(() => { const open = document.body.classList.contains('show-order');
  if(open && !wasOpen){ toTop(); requestAnimationFrame(toTop); setTimeout(toTop, 250); } wasOpen = open; })
  .observe(document.body, { attributes:true, attributeFilter:['class'] });

// ---------- Warenkorb ----------
function total(){ return order.items.reduce((s,l)=>s+l.unit*l.qty,0); }
// ---------- Liefergebiete: Lieferkosten und Mindestbestellwert nach Ort ----------
function zones(){
  return String(settings.zones || '').split('\n').map(l => l.split('|').map(x => x.trim())).filter(p => p.length >= 3 && p[2])
    .map(([f, m, pl]) => ({ fee:+f.replace(',', '.') || 0, min:+m.replace(',', '.') || 0, places:pl.split(',').map(x => x.trim()).filter(Boolean) }));
}
const normPlace = s => ' ' + String(s||'').toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').replace(/[^a-z]+/g,' ').trim() + ' ';
function zoneFor(o){
  if(o.type !== 'lieferung') return null;
  const hay = normPlace([o.city, o.street2].join(' ')); if(!hay.trim()) return null;
  let best = null;   // „Harsefeld OT Issendorf“ → Issendorf (der Ortsteil zählt)
  zones().forEach(z => z.places.forEach(p => { if(hay.includes(normPlace(p)) && (!best || z.fee > best.fee)) best = { fee:z.fee, min:z.min, place:p }; }));
  return best;
}
const FEE_ITEMS = () => allItems.filter(x => x._cat.id === 'lieferkosten');
function syncFee(){
  const idx = order.items.findIndex(l => l.cat === 'lieferkosten'), cur = idx >= 0 ? order.items[idx] : null;
  if(order.feeManual || (cur && !cur.auto)) return false;   // von Hand gesetzt → nicht anfassen
  const z = zoneFor(order), food = order.items.some(l => l.cat !== 'lieferkosten');
  const want = order.type === 'lieferung' && food && z && z.fee > 0 ? z.fee : 0;
  if(!want){ if(cur){ order.items.splice(idx, 1); return true; } return false; }
  if(cur && Math.abs(cur.unit - want) < .001 && idx === order.items.length - 1) return false;
  if(cur) order.items.splice(idx, 1);
  const it = FEE_ITEMS().find(x => Math.abs(x.price - want) < .001) || FEE_ITEMS()[0];
  const l = buildLine(it, [], '', 1); l.unit = want; l.auto = true; l.name = 'Lieferkosten ' + z.place;
  order.items.push(l); return true;
}
const foodTotal = () => order.items.filter(l => l.cat !== 'lieferkosten').reduce((s,l)=>s+l.unit*l.qty,0);
function renderCart(){
  if(syncFee()) save();
  const ul = $('#cart');
  ul.innerHTML = order.items.length ? order.items.map((l,i) => `<li data-i="${i}">
      <div class="q"><button data-a="minus">−</button><b>${l.qty}</b><button data-a="plus">+</button></div>
      <div class="t" data-a="edit" title="${esc(l.name)} – antippen: ändern">${l.nr?`<b class="cnr">${esc(l.nr)}</b> `:''}${esc(l.name)}</div>
      <div class="p">${eur(l.unit*l.qty)}</div>
      ${(l.opts.length||l.note)?`<div class="o">${l.opts.map(o=>esc(optNm(o))).join(', ')}${l.note?` <i>„${esc(l.note)}“</i>`:''}</div>`:''}
    </li>`).join('') + '<li class="empty more"><button type="button" class="add-first" id="addFirst"><span>＋</span> Weitere Gerichte</button></li>' : '<li class="empty"><button type="button" class="add-first" id="addFirst"><span>＋</span> Gerichte hinzufügen</button></li>';
  $('#total').textContent = eur(total());
  const fi = flashLine ? order.items.indexOf(flashLine) : -1; flashLine = null;
  if(fi >= 0){ const li = ul.querySelector(`li[data-i="${fi}"]`); if(li){ li.classList.add('flash'); li.scrollIntoView({ block:'nearest' }); } }
  updateStart();
  const z = zoneFor(order), min = z ? z.min : (+String(settings.minOrder||'').replace(',', '.') || 0), miss = min - foodTotal();
  $('#minHint').textContent = order.type === 'lieferung' && order.items.length && miss > 0.001 ? `Mindestbestellwert${z ? ' ' + z.place : ''} ${eur(min)} – es fehlen ${eur(miss)}` : '';
  $('#zoneInfo').innerHTML = order.type !== 'lieferung' ? '' : z ? `🛵 ${esc(z.place)}: ${eur(z.fee)} Lieferkosten · ab ${eur(z.min)}`
    : order.city ? `<span class="warn">⚠ „${esc(order.city)}“ steht nicht im Liefergebiet – Lieferkosten eintippen (1500–3500)</span>` : '';
  $('#btnCard').classList.toggle('hidden', order.type !== 'abholung');
  $('#btnCard').classList.toggle('on', !!order.card);
  $('#btnCard').textContent = order.card ? '💳 Kartenzahlung ✓' : '💳 Kartenzahlung';
  const n = order.items.reduce((s,l)=>s+l.qty,0);
  $('#mbCount').textContent = n + (n === 1 ? ' Artikel' : ' Artikel'); $('#mbTotal').textContent = eur(total());
  const mb = $('#mobileBar'); mb.classList.toggle('empty', !n);
  $('#mbLabel').textContent = n ? 'Bestellung ›' : 'Nr. eintippen oder Gericht antippen';
  if(n > (renderCart._n || 0)){ mb.classList.remove('pulse'); void mb.offsetWidth; mb.classList.add('pulse'); }
  renderCart._n = n;
}
$('#mobileBar').onclick = () => document.body.classList.add('show-order');
$('#btnCard').onclick = () => { order.card = !order.card; save(); renderCart(); };
$('#orderBack').onclick = () => document.body.classList.remove('show-order');
$('#cart').addEventListener('click', e => {
  const li = e.target.closest('li[data-i]'); const a = e.target.closest('[data-a]')?.dataset.a; if(!li||!a) return;
  const i = +li.dataset.i, l = order.items[i];
  if(a==='plus') l.qty++;
  if(a==='minus'){ l.qty--; if(l.qty<=0){ order.items.splice(i,1); if(l.cat === 'lieferkosten') order.feeManual = true; } }
  if(a==='edit' && l.cat === 'lieferkosten'){   // Lieferkosten von Hand ändern
    const v = prompt('Lieferkosten in € (0 = keine):', l.unit.toFixed(2).replace('.', ','));
    if(v == null) return;
    const n = +v.replace(',', '.'); if(isNaN(n) || n < 0) return toast('Ungültiger Betrag');
    if(n === 0) order.items.splice(i, 1); else Object.assign(l, { unit:n, auto:false, name:'Lieferkosten', nr:'' });
    order.feeManual = true; save(); renderCart(); return;
  }
  if(a==='plus' && l.cat === 'lieferkosten'){ l.qty--; }
  if(a==='edit'){ openItem(allItems[l.key], i); return; }
  save(); renderCart();
});

// ---------- Bestellart & Kunde ----------
const CUST_FIELDS = [['#tableNo','table'],['#custPhone','phone'],['#custName','customer'],['#custStreet','street'],['#custStreet2','street2'],
                     ['#custZip','zip'],['#custCity','city'],['#custNote','dnote'],['#orderNote','note']];
function renderHead(){
  document.querySelectorAll('#orderType button').forEach(b => b.classList.toggle('on', b.dataset.type===order.type));
  $('#tableNo').classList.toggle('hidden', order.type!=='tisch');
  $('#custBox').classList.toggle('hidden', order.type==='tisch');
  $('#delivBox').classList.toggle('hidden', order.type!=='lieferung');
  renderWhen();
  CUST_FIELDS.forEach(([sel,k]) => $(sel).value = order[k] || '');
  const known = !!(order.custNo || order.custNew || order.phone || order.customer);
  $('#custSearch').classList.toggle('hidden', known);
  $('#custDetail').classList.toggle('hidden', !known);
  renderCustInfo();
  if(typeof updateStart === 'function' && $('#typeChip')) updateStart();
}
function renderCustInfo(){
  const c = order.custInfo, el = $('#custInfo');
  if(!c){ el.innerHTML = ''; return; }
  el.innerHTML = '';
  if(!c){ if(order.custNew || order.phone || order.customer) el.innerHTML = `<span>Neuer Kunde</span><button type="button" class="link" id="custClear">Anderen Kunden suchen</button>`; return; }
  el.innerHTML = `<span>Kd-Nr. ${esc(c.no)} · ${+c.orders||0} Bestellungen${+c.sum?` · ${eur(+c.sum)}`:''}${c.last?` · zuletzt ${esc(c.last)}`:''}</span>`
    + (c.intern ? `<span class="intern">⚠ ${esc(c.intern)}</span>` : '')
    + `<button type="button" class="link" id="custClear">Anderen Kunden suchen</button>`;
}
$('#orderType').addEventListener('click', e => { const b=e.target.closest('button'); if(!b) return; chooseType(b.dataset.type); });
// Erst Abholung/Lieferung/Tisch wählen, dann Kunde, dann Gerichte
const TYPE_ICON = { abholung:'🛍', lieferung:'🛵', tisch:'🍽' }, TYPE_NAME = { abholung:'Abholung', lieferung:'Lieferung', tisch:'Tisch' };
function chooseType(t){
  order.type = t; order.started = true; save(); renderHead(); renderCart();
  const known = order.custNo || order.custNew || order.phone || order.customer;
  const f = t === 'tisch' ? '#tableNo' : known ? (t === 'lieferung' && !order.street ? '#custStreet' : '#custName') : '#custSearch';
  $(f).focus({ preventScroll:true }); toTop();
}
function updateStart(){
  const mobile = matchMedia('(max-width:700px)').matches;
  document.body.classList.toggle('start', mobile && !order.started && !order.items.length);
  const who = order.type === 'tisch' ? (order.table ? 'Tisch ' + order.table : '') : (order.customer || order.phone || '');
  $('#typeChip').innerHTML = `${TYPE_ICON[order.type]||''} <b>${TYPE_NAME[order.type]||''}</b>${who ? ' · ' + esc(who) : ''} <span>✎</span>`;
}
$('#startSheet').addEventListener('click', e => {
  const g = e.target.closest('[data-go]'); if(g){ $('#' + g.dataset.go).click(); return; }
  const b = e.target.closest('[data-start]'); if(!b) return;
  document.body.classList.remove('start'); document.body.classList.add('show-order');
  chooseType(b.dataset.start);
});
$('#typeChip').onclick = () => document.body.classList.add('show-order');
['#custName','#custPhone','#tableNo'].forEach(s => $(s).addEventListener('input', updateStart));
CUST_FIELDS.forEach(([sel,k]) => $(sel).addEventListener('input', e => {
  order[k] = e.target.value;
  if(k === 'phone' && order.custNo){ order.custNo = ''; order.custInfo = null; renderCustInfo(); }   // andere Nummer = anderer Kunde
  save();
  if(['city','street2','zip'].includes(k)) renderCart();
}));
// Kundensuche: Telefon, Name oder Kundennummer tippen → Vorschläge
let sugTimer = null, sugList = [];
function showSug(q, anchor){
  clearTimeout(sugTimer);
  sugTimer = setTimeout(async () => {
    sugList = (q.trim().length >= 2 || /^[1-9]$/.test(q.trim())) ? await Store.kSearch(q).catch(() => []) : [];
    const box = $('#custSug');
    if(!q.trim()){ box.classList.add('hidden'); return; }
    box.innerHTML = sugList.map((c,i) => `<button type="button" data-i="${i}"><b>${esc(c.name)}</b> <span class="muted">${esc(c.phone)}${c.no?` · Nr. ${esc(c.no)}`:''}</span><br>
      <small>${esc([c.street, [c.zip, c.city].filter(Boolean).join(' ')].filter(Boolean).join(', '))}${+c.orders?` · ${c.orders}× bestellt`:''}</small></button>`).join('')
      + `<button type="button" data-new="1" class="sug-new">＋ Neuer Kunde „${esc(q.trim())}“</button>`;
    box.dataset.anchor = anchor;
    box.classList.remove('hidden');
    if(padField()) updPadDisplay();
  }, 120);
}
// Ein Suchfeld für Telefon, Name und Kundennummer
const cs = $('#custSearch');
cs.addEventListener('input', e => showSug(e.target.value, '#custSearch'));
cs.addEventListener('focus', e => { if(e.target.value) showSug(e.target.value, '#custSearch'); });
cs.addEventListener('blur', () => setTimeout(() => $('#custSug').classList.add('hidden'), 200));
cs.addEventListener('keydown', e => { if(e.key !== 'Enter') return; e.preventDefault();
  if(sugList.length && !$('#custSug').classList.contains('hidden')) pickCustomer(sugList[0]); else if(cs.value.trim()) newCustomer(cs.value.trim()); });
// Enter in den Kundenfeldern: zum nächsten leeren Pflichtfeld, sonst weiter zu den Gerichten
['#custName','#custPhone','#custStreet','#custStreet2','#custZip','#custCity','#custNote'].forEach(sel => $(sel).addEventListener('keydown', e => {
  if(e.key !== 'Enter') return; e.preventDefault();
  const need = order.type === 'lieferung' ? ['#custName','#custPhone','#custStreet','#custZip','#custCity'] : ['#custName','#custPhone'];
  const nx = need.slice(need.indexOf(sel) + 1).find(x => !$(x).value.trim());
  if(nx) $(nx).focus(); else goDishes();
}));
function newCustomer(q){
  const isPhone = /^[+\d][\d\s\/-]{4,}$/.test(q);
  Object.assign(order, { custNo:'', custInfo:null, custNew:true, customer: isPhone ? '' : q, phone: isPhone ? q : '' });
  cs.value = ''; $('#custSug').classList.add('hidden'); save(); renderHead(); updateStart();
  $(isPhone ? '#custName' : '#custPhone').focus();
}
$('#custSug').addEventListener('pointerdown', e => {
  const n = e.target.closest('[data-new]'); if(n){ e.preventDefault(); newCustomer(cs.value.trim()); return; }
  const b = e.target.closest('button[data-i]'); if(!b) return; e.preventDefault(); pickCustomer(sugList[+b.dataset.i]); });
function pickCustomer(c){
  Object.assign(order, { custNo:c.no, customer:c.name, phone:c.phone, street:c.street, street2:c.street2, zip:c.zip, city:c.city, dnote:c.note,
    custInfo:{ no:c.no, orders:c.orders, sum:c.sum, last:c.last, intern:c.intern } });
  if(order.type === 'tisch') order.type = c.street ? 'lieferung' : 'abholung';
  order.custNew = false; order.feeManual = false; $('#custSearch').value = '';
  $('#custSug').classList.add('hidden'); save(); renderHead(); renderCart();
  toast(`Kunde: ${c.name}`);
  // Adresse vollständig → direkt Gerichte eingeben; sonst Adresse ergänzen
  if(order.type !== 'lieferung' || (order.street && (order.city || order.zip))) setTimeout(goDishes, 30);
  else $(order.street ? '#custCity' : '#custStreet').focus();
}
$('#custInfo').addEventListener('click', e => { if(e.target.id !== 'custClear') return;
  Object.assign(order, { custNo:'', custInfo:null, custNew:false, customer:'', phone:'', street:'', street2:'', zip:'', city:'', dnote:'' }); save(); renderHead(); cs.focus(); });

$('#btnNew').onclick = () => {
  if(order.items.length && !confirm('Neue Bestellung beginnen? Die aktuelle Bestellung wird verworfen.')) return;
  resetOrder(); document.body.classList.remove('show-order'); $('#search').value = ''; if(MOBILE.matches) setPad(true); activeCat = null; renderCategories(); renderDishes();
  if(!matchMedia('(max-width:700px)').matches) $('#orderType button.on')?.focus();
};
$('#btnClear').onclick = () => { if(order.items.length && !confirm('Bestellung wirklich löschen?')) return; resetOrder(); };
function resetOrder(){ order = Object.assign({ type:order.type }, JSON.parse(JSON.stringify(EMPTY))); save(); renderHead(); renderCart(); }
function save(){ LS.set('order', order); }
// Kundenzeilen für die Bons (ohne interne Notiz)
function custLines(o){
  if(o.type === 'tisch') return [];
  const L = [];
  if(o.customer) L.push(o.customer);
  if(o.phone) L.push('Tel. ' + o.phone);
  if(o.type === 'lieferung'){
    if(o.street) L.push(o.street);
    if(o.street2) L.push(o.street2);
    const zc = [o.zip, o.city].filter(Boolean).join(' '); if(zc) L.push(zc);
    if(o.address) L.push(o.address);   // ältere Bestellungen
  }
  if(o.dnote) L.push('Hinweis: ' + o.dnote);
  return L;
}

// ---------- Abhol-/Lieferzeit ----------
const hhmm = d => d.toLocaleTimeString('de-DE', { hour:'2-digit', minute:'2-digit' });
function renderWhen(){
  $('#whenRow').classList.toggle('hidden', order.type === 'tisch');
  $('#whenRow .when-l').textContent = order.type === 'lieferung' ? 'Lieferzeit' : 'Abholzeit';
  document.querySelectorAll('#whenRow [data-m]').forEach(b => b.classList.toggle('on', String(order.whenM || '0') === b.dataset.m));
  $('#whenShow').textContent = order.when ? order.when + ' Uhr' : '';
}
$('#whenRow').addEventListener('click', e => {
  const b = e.target.closest('[data-m]'); if(!b) return; const m = b.dataset.m;
  if(m === '0'){ order.when = ''; order.whenM = ''; }
  else if(m === 't'){
    const v = prompt('Uhrzeit (z. B. 18:30 oder 1830):', order.when || ''); if(v == null) return;
    const x = v.replace(/\D/g, ''); if(!x){ order.when = ''; order.whenM = ''; }
    else { const h = +(x.length <= 2 ? x : x.slice(0, x.length - 2)), mi = x.length <= 2 ? 0 : +x.slice(-2);
      if(h > 23 || mi > 59) return toast('Ungültige Uhrzeit');
      order.when = String(h).padStart(2, '0') + ':' + String(mi).padStart(2, '0'); order.whenM = 't'; }
  } else { const d = new Date(Date.now() + m * 60000); d.setMinutes(Math.ceil(d.getMinutes() / 5) * 5, 0, 0);
    order.when = hhmm(d); order.whenM = m; }
  save(); renderWhen();
});

// ---------- Drucken ----------
const typeLabel = o => o.type==='tisch' ? `Tisch ${o.table||'–'}` : o.type==='abholung' ? 'ABHOLUNG' : 'LIEFERUNG';
const fmtDate = d => d.toLocaleDateString('de-DE') + ' ' + d.toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'});

// Bon-Layout wie bisher in WinOrder (ohne TSE)
const TAXL = r => +r === 19 ? 'A' : 'B';                     // A = 19 %, B = 7 %
const boNr = o => `${o.no} / ${String(new Date(o.time).getFullYear()).slice(2)}`;
const isFee = l => l.cat === 'lieferkosten';
function custBlock(o){                                       // Name, Adresse, Tel, Kunden-Nr.
  if(o.type === 'tisch') return { addr:[], tel:[] };
  const addr = [o.customer, ...(o.type === 'lieferung' ? [o.street, o.street2, [o.zip, o.city].filter(Boolean).join(' ')] : [])].filter(Boolean);
  const tel = [o.phone && 'Tel  ' + o.phone, o.custNo && 'Kunden-Nr.  ' + o.custNo].filter(Boolean);
  return { addr, tel, note: o.type === 'lieferung' ? o.dnote : '' };
}
function custHTML(o){ const c = custBlock(o); if(!c.addr.length && !c.tel.length) return '';
  return `<div class="cust">${c.addr.map(esc).join('<br>')}${c.tel.length ? `<div class="tel">${c.tel.map(esc).join('<br>')}</div>` : ''}${c.note ? `<div><b>${esc(c.note)}</b></div>` : ''}</div>`; }
const vbHTML = o => o.when && o.type !== 'tisch' ? `<div class="vb">Vorbestellung zu&nbsp; ${esc(o.when)} Uhr</div>` : '';
function receiptHTML(o){
  const d = new Date(o.time), uhr = d.toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'});
  const rows = o.items.map(l => isFee(l)
    ? `<tr><td></td><td>Lieferpauschale</td><td class="r">${eur(l.unit*l.qty)} ${TAXL(l.tax)}</td></tr>`
    : `<tr><td class="q">${l.qty}</td><td>${l.nr?'('+esc(l.nr)+') ':''}${esc(l.name)}${
      l.opts.some(x => !(x.hideKitchen && !x.price))?`<div class="opt">${l.opts.filter(x => !(x.hideKitchen && !x.price)).map(x=>esc(optNm(x))+(x.price?` (${x.price>0?'+':''}${eur(x.price)})`:'')).join('<br>')}</div>`:''}${
      l.qty>1?`<div class="opt">à ${eur(l.unit)}</div>`:''}</td><td class="r">${eur(l.unit*l.qty)} ${TAXL(l.tax)}</td></tr>`).join('');
  const byTax = {};
  o.items.forEach(l => byTax[l.tax] = (byTax[l.tax]||0) + l.unit*l.qty);
  const sum = o.items.reduce((s,l)=>s+l.unit*l.qty,0);
  const taxRows = Object.keys(byTax).sort((a,b) => b - a).map(r => { const b=byTax[r], n=b/(1+r/100);
    return `<tr><td>${r}% MwSt. (${TAXL(r)})</td><td class="r">${eur(b)}</td><td class="r">${eur(b-n)}</td></tr>`; }).join('');
  return `<div class="ticket receipt wo">
    ${settings.showLogo?`<img class="logo" src="${esc(logoSrc())}" style="width:${+settings.logoWidth||35}mm" alt="">`:''}
    <div class="c big">${esc(settings.name)}</div>
    <div class="hr1"></div>
    <div class="c addr">${[settings.addr1, settings.addr2].filter(Boolean).map(esc).join('&nbsp;&nbsp; ')}${settings.phone?'<br>Telefon '+esc(settings.phone):''}</div>
    ${custHTML(o)}
    ${vbHTML(o)}
    <table class="meta"><tr><td><b>RE / AN-Nr.:</b></td><td><b>${boNr(o)}</b></td><td></td></tr>
      <tr><td>Datum:</td><td>${d.toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit',year:'2-digit'})}</td><td class="r">${uhr} Uhr</td></tr>
      ${o.type==='tisch' ? `<tr><td>Tisch:</td><td><b>${esc(o.table||'–')}</b></td><td></td></tr>` : ''}</table>
    <div class="sec">RECHNUNG${o.type==='abholung' ? ' · Abholung' : o.type==='lieferung' ? ' · Lieferung' : ''}</div>
    <table class="items">${rows}</table>
    <div class="hr1"></div>
    <table><tr class="tot"><td>Rechnungsbetrag</td><td class="r">${eur(sum)}</td></tr></table>
    ${o.type==='abholung' && o.card ? '<div><b>Zahlung: Kartenzahlung</b></div>' : ''}
    <table class="tax">${taxRows}</table>
    ${qrHTML(o)}
    ${settings.taxId?`<div class="c">Steuernummer&nbsp;&nbsp; ${esc(settings.taxId)}</div>`:''}
    <div class="c">${esc(settings.footer)}</div>
  </div>`;
}
// Google-Maps-Link zur Lieferadresse (für den QR-Code auf der Rechnung)
function mapsURL(o){
  if(o.type !== 'lieferung' || !o.street) return '';
  const dest = [o.street, [o.zip, o.city].filter(Boolean).join(' ')].filter(Boolean).join(', ');
  return 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(dest);
}
window.mapsURL = mapsURL;
function qrHTML(o){
  const url = settings.mapsQR !== false && mapsURL(o);
  if(!url || typeof qrcode !== 'function') return '';
  try { const q = qrcode(0, 'M'); q.addData(url); q.make();
    return `<div class="hr"></div><div class="c qr">${q.createSvgTag(4, 0)}<div class="small">Navigation: QR-Code scannen</div></div>`;
  } catch(e){ return ''; }
}
function kitchenHTML(o){
  const d = new Date(o.time);
  const items = o.items.filter(l => !isFee(l) && (l.kitchen || !settings.kitchenCopyPerCategory));
  if(!items.length) return '';
  return `<div class="ticket kitchen wo ${settings.kitchenSize}">
    ${o.storno ? '<div class="c"><span class="inv">ALLES STORNIERT – NICHT KOCHEN</span></div>' : o.edited ? '<div class="c"><span class="inv">GEÄNDERTE BESTELLUNG</span></div>' : ''}
    ${custHTML(o)}
    ${vbHTML(o)}
    <table class="meta"><tr><td><b>Bestellung:</b></td><td><b>${boNr(o)}</b></td></tr>
      <tr><td>Bestellzeit</td><td>${d.toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})} Uhr</td></tr></table>
    <div class="sec">${o.storno ? 'STORNO' : 'KÜCHENBON'} · ${esc(typeLabel(o))}</div>
    ${items.map(l => `<div class="item"><span class="kq">${l.qty}</span> ${l.nr?'('+esc(l.nr)+') ':''}${esc(l.short||l.name)}
       ${l.opts.filter(x=>!x.hideKitchen).map(x=>`<div class="opt">${esc(x.short||x.name)}</div>`).join('')}
       ${l.note?`<div class="opt"><b>!! ${esc(l.note)}</b></div>`:''}</div>`).join('')}
    ${o.note?`<div class="note">${esc(o.note)}</div>`:''}
  </div>`;
}
window.__bon = { receiptHTML: o => receiptHTML(o), kitchenHTML: o => kitchenHTML(o) };   // Vorschau/Test
// Jeder Zettel = eigener Druckauftrag → der Star-Treiber schneidet am Ende jedes Auftrags ab.
let printing = false;
const sleep = ms => new Promise(r => setTimeout(r, ms));
function printOne(html){
  const pa = $('#print-area');
  pa.style.setProperty('--pw', settings.paper==='58' ? '48mm' : '72mm');
  pa.innerHTML = html;
  const imgs = [...pa.querySelectorAll('img')].map(i => i.decode ? i.decode().catch(()=>{}) : Promise.resolve());
  return Promise.all(imgs).then(() => sleep(60)).then(() => {
    // Seitenlänge = Bonlänge → der Drucker schiebt nicht meterweise leeres Papier heraus
    pa.classList.add('measure');
    const mm = Math.ceil(pa.getBoundingClientRect().height * 25.4 / 96) + 4;
    pa.classList.remove('measure');
    let st = document.getElementById('page-size');
    if(!st){ st = document.createElement('style'); st.id = 'page-size'; document.head.appendChild(st); }
    const pw = settings.paper==='58' ? 58 : 80;   // Seite nie breiter als hoch, sonst dreht Firefox den Zettel ins Querformat
    // Firefox nimmt ohnehin das Papier des Druckertreibers und dreht nur nach dem Seitenformat → dort keine Größe vorgeben
    st.textContent = /Firefox\//.test(navigator.userAgent) ? '@media print{@page{margin:0}}'
                   : `@media print{@page{size:${pw}mm ${Math.max(mm, pw + 5)}mm;margin:0}}`;
  }).then(() => new Promise(res => {
    let done = false; const fin = () => { if(!done){ done = true; res(); } };
    window.addEventListener('afterprint', fin, { once:true });
    const t0 = Date.now();
    window.print();            // Chrome/Edge: kehrt erst zurück, wenn der Dialog zu ist. Firefox: kehrt sofort zurück
    // blockierender Browser → gleich weiter; sonst auf „afterprint“ warten (max. 2 Minuten)
    setTimeout(fin, Date.now() - t0 > 300 ? 50 : 120000);
  }));
}
// Druckt die gewünschten Zettel einer Bestellung – jeder Zettel auf dem in den Einstellungen gewählten Drucker:
//   'star'  = Druckertreiber (Star TSP100III per USB) über den Browser-Druck
//   'epson' = Epson TM-T88 im WLAN, direkt per ePOS-Print (ohne Dialog)
const printerFor = kind => kind === 'kitchen' ? settings.kitchenPrinter : settings.receiptPrinter;
const printerName = p => p === 'epson' ? 'Epson (WLAN)' : p === 'tpa' ? 'Epson-App' : 'Star (USB)';
// iPhone: Bons an die Epson-App „TM Print Assistant“ übergeben (druckt ohne Zertifikat direkt auf den Epson)
async function eposXml(kind, o){ return kind === 'kitchen' ? EpsonEpos.kitchen(o, settings) : await EpsonEpos.receipt(o, settings, logoSrc()); }
window.__openURL = url => { location.href = url; };
async function printViaApp(kinds, o){
  const parts = [];
  for(const k of kinds){ const x = await eposXml(k, o); if(x) parts.push(x.replace(/^<epos-print[^>]*>/, '').replace(/<\/epos-print>$/, '')); }
  if(!parts.length) return;
  const xml = '<epos-print xmlns="http://www.epson-pos.com/schemas/2011/03/epos-print">' + parts.join('') + '</epos-print>';
  window.__openURL('tmprintassistant://tmprintassistant.epson.com/print?ver=1&data-type=eposprintxml&reselect=no&data=' + encodeURIComponent(xml));
}
async function printJob(kind, o, printer){
  if(printer === 'tpa') return printViaApp([kind], o);
  if(printer === 'epson'){
    const xml = kind === 'kitchen' ? EpsonEpos.kitchen(o, settings) : await EpsonEpos.receipt(o, settings, logoSrc());
    if(!xml) return;
    await EpsonEpos.send(settings.epsonIp, xml);
  } else {
    const html = kind === 'kitchen' ? kitchenHTML(o) : receiptHTML(o);
    if(html) await printOne(html);
  }
}
async function doPrint(o, kinds){
  if(printing) return false;
  printing = true; let allOk = true;
  try {
    const appKinds = kinds.filter(k => printerFor(k) === 'tpa');
    if(appKinds.length){ await printViaApp(appKinds, o); kinds = kinds.filter(k => printerFor(k) !== 'tpa'); }
    const done = new Set();
    for(let i = 0; i < kinds.length; i++){
      const kind = kinds[i], printer = printerFor(kind), label = kind === 'kitchen' ? 'Küchenzettel' : 'Rechnung';
      if(done.has(kind)) continue;
      if(i && printer === 'star') await sleep(400);
      try {
        await printJob(kind, o, printer);
        if(printer === 'epson') toast(`${label} → ${printerName(printer)} gedruckt`);
      } catch(e) {
        if(printer === 'epson' && IOS){
          // iPhone erreicht den Epson nicht direkt → alle restlichen Epson-Zettel in EINEM Schritt über die Epson-App
          // und das für die Zukunft merken (dann wird der Direktdruck gar nicht mehr versucht)
          const rest = kinds.slice(i).filter(k => printerFor(k) === 'epson');
          rest.forEach(k => { settings[k === 'kitchen' ? 'kitchenPrinter' : 'receiptPrinter'] = 'tpa'; done.add(k); });
          Store.saveSettings({ kitchenPrinter: settings.kitchenPrinter, receiptPrinter: settings.receiptPrinter }).catch(() => {});
          toast('Druckt ab jetzt über die Epson-App');
          await printViaApp(rest, o);
          continue;
        }
        const other = printer === 'epson' ? 'star' : 'epson';
        if(confirm(`${label} konnte nicht gedruckt werden:\n${e.message}\n\nStattdessen auf ${printerName(other)} drucken?`)
           && (other === 'star' || settings.epsonIp)){
          try { await printJob(kind, o, other); } catch(e2) { alert(e2.message); allOk = false; }
        } else allOk = false;
      }
    }
  } finally { printing = false; }   // Druckbereich bleibt bis zum nächsten Druck (Firefox druckt verzögert)
  return allOk;
}
async function snapshot(){
  if(!order.items.length){ toast('Die Bestellung ist leer.'); return null; }
  if(order.type === 'lieferung' && !order.street && !confirm('Lieferung ohne Adresse drucken?')) return null;
  if(!order._no){ order._no = await Store.nextNo(); save(); }
  const o = Object.assign(JSON.parse(JSON.stringify(order)), { no: order._no, time: Date.now() });
  o.custLines = custLines(o); delete o.custInfo;
  return o;
}
async function archive(o){
  try {
    if(o.type !== 'tisch' && (o.customer || o.phone)){
      const c = await Store.kUpsert({ no:o.custNo, name:o.customer, phone:o.phone, street:o.street, street2:o.street2, zip:o.zip, city:o.city, note:o.dnote },
                                    o.items.reduce((s,l)=>s+l.unit*l.qty,0), !order._custCounted);
      if(c && !order._custCounted){ order._custCounted = true; order.custNo = o.custNo = c.no; save(); }
    }
    await Store.archive(o);
  } catch(e) { toast('Speichern fehlgeschlagen: ' + e.message); }
}
const run = kinds => async () => {
  const o = await snapshot(); if(!o) return;
  kinds = kinds.filter(k => k !== 'kitchen' || kitchenHTML(o));
  if(!kinds.length) return toast('Keine Küchenartikel.');
  await archive(o);
  const ok = await doPrint(o, kinds);
  if(ok && kinds.length > 1 && settings.clearAfterPrint){ resetOrder(); document.body.classList.remove('show-order'); if(MOBILE.matches) setPad(true); }
};
$('#btnPrintMore').onclick = () => { const on = $('.actions').classList.toggle('more'); $('#btnPrintMore').textContent = on ? 'Einzeln drucken ▴' : 'Einzeln drucken ▾'; };
$('#btnReceipt').onclick = run(['receipt']);
$('#btnKitchen').onclick = run(['kitchen']);
$('#btnBoth').onclick = run(['kitchen','receipt']);
// ---------- Verlauf ----------
let histCache = [];
const oSum = o => o.items.reduce((a,l)=>a+l.unit*l.qty,0);
async function renderHist(){
  const list = histCache = await Store.history().catch(() => []);
  const ok = list.filter(o => !o.storno), sum = ok.reduce((s,o)=>s+oSum(o),0), st = list.length - ok.length;
  $('#histList').innerHTML = list.length ? list.slice().reverse().map(o => {
    const who = [o.type === 'tisch' ? '' : o.customer || o.phone, o.type === 'lieferung' ? o.city : ''].filter(Boolean).join(' · ');
    return `<div class="hist${o.storno ? ' storno' : ''}"><div class="h-main"><b>#${o.no}</b> · ${esc(typeLabel(o))} · ${new Date(o.time).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})}
      ${o.when && o.type !== 'tisch' ? ` · <b>⏰ ${esc(o.when)}</b>` : ''}
      ${o.storno ? ' · <b class="red">STORNIERT</b>' : o.edited ? ' · <span class="muted">geändert</span>' : ''}
      ${who || (o.type==='abholung' && o.card) ? `<br><span>${esc(who)}${o.type==='abholung' && o.card ? `${who ? ' · ' : ''}💳 Karte` : ''}</span>` : ''}
      <br><span class="muted">${o.items.map(l=>l.qty+'× '+esc(l.nr||l.name)).join(', ')}</span></div><b class="h-sum">${eur(oSum(o))}</b>
      <div class="h-btns"><button type="button" data-no="${o.no}" data-k="r">Rechnung</button><button type="button" data-no="${o.no}" data-k="k">Küche</button>
      ${o.storno ? '' : `<button type="button" data-no="${o.no}" data-k="edit">✎ Ändern</button><button type="button" data-no="${o.no}" data-k="storno" class="danger">Storno</button>`}
      <button type="button" data-no="${o.no}" data-k="again">↻ Wiederholen</button><button type="button" data-no="${o.no}" data-k="del" class="danger">🗑 Löschen</button></div></div>`; }).join('')
      + `<p><b>Gesamt heute: ${eur(sum)}</b> (${ok.length} Bestellungen${st ? `, ${st} storniert` : ''})</p>` : '<p class="muted">Heute noch keine Bestellungen gedruckt.</p>';
}
$('#btnHistClear').onclick = async () => {
  const list = await Store.history().catch(() => []);
  if(!list.length) return toast('Keine Bestellungen vorhanden');
  if(!confirm(`Alle ${list.length} Bestellungen von heute endgültig löschen?\nSie verschwinden ganz aus dem Verlauf und der Tagessumme.`)) return;
  for(const o of list) await Store.unarchive(o).catch(() => {});
  if(order._no) resetOrder();
  await renderHist(); toast(`${list.length} Bestellungen gelöscht`);
};
$('#btnHistory').onclick = async () => { await renderHist(); $('#histDialog').showModal(); };
// Bestellung aus dem Verlauf in die Eingabe holen: „Ändern“ behält die Nummer, „Wiederholen“ wird eine neue Bestellung
function loadOrder(o, keepNo){
  if(order.items.length && !confirm('Die offene Bestellung wird verworfen. Weiter?')) return false;
  const c = JSON.parse(JSON.stringify(o));
  ['no','time','custLines','storno'].forEach(k => delete c[k]); if(!keepNo){ c.when = ''; c.whenM = ''; }
  order = Object.assign(JSON.parse(JSON.stringify(EMPTY)), c, { started:true, custInfo:null, feeManual:true },
    keepNo ? { _no:o.no, _custCounted:true, edited:true } : { _no:undefined, _custCounted:false, edited:false });
  save(); renderHead(); renderCart(); $('#histDialog').close(); document.body.classList.add('show-order');
  toast(keepNo ? `Bestellung #${o.no} ändern – danach neu drucken` : 'Bestellung übernommen');
  return true;
}
$('#histList').addEventListener('click', async e => {
  const b = e.target.closest('button[data-no]'); if(!b) return;
  const o = histCache.find(x => x.no===+b.dataset.no), k = b.dataset.k;
  if(k === 'edit') return loadOrder(o, true);
  if(k === 'again') return loadOrder(o, false);
  if(k === 'del'){   // ohne Spur entfernen (z. B. Testbestellung, doppelt eingegeben)
    if(!confirm(`Bestellung #${o.no} (${eur(oSum(o))}) endgültig löschen?\nSie verschwindet ganz aus dem Verlauf und der Tagessumme.`)) return;
    await Store.unarchive(o).catch(err => alert('Nicht gelöscht: ' + err.message));
    if(order._no === o.no) resetOrder();
    await renderHist(); toast(`Bestellung #${o.no} gelöscht`); return;
  }
  if(k === 'storno'){
    if(!confirm(`Bestellung #${o.no} (${eur(oSum(o))}) stornieren?`)) return;
    o.storno = true; await Store.archive(o).catch(err => alert('Nicht gespeichert: ' + err.message));
    if(order._no === o.no) resetOrder();
    await renderHist();
    if(kitchenHTML(o) && confirm('Storno-Zettel an die Küche drucken?')) doPrint(o, ['kitchen']);
    return;
  }
  $('#histDialog').close(); doPrint(o, [k==='r' ? 'receipt' : 'kitchen']);
});

// ---------- Anrufe (FRITZ!Box über den Server) ----------
function showCall(call){
  logCallLocal(call);
  // wie bei WinOrder: Anrufliste mit dem neuen Anruf und Kundendetails öffnen (sonst kleines Fenster, wenn gerade ein anderes Fenster offen ist)
  if($('#callDialog').open || ![...document.querySelectorAll('dialog')].some(d => d.open)){
    callRange = 0; callSel = 0; $('#callRange').querySelectorAll('button').forEach(x => x.classList.toggle('on', x.dataset.d === '0'));
    renderCallLog().then(() => { if(!$('#callDialog').open) $('#callDialog').showModal(); $('#callLief').focus(); });
    try { navigator.vibrate && navigator.vibrate(200); } catch {}
    return;
  }
  const box = $('#calls'), c = (call.customers || [])[0];
  const el = document.createElement('div'); el.className = 'call';
  const t = new Date(call.time).toLocaleTimeString('de-DE', { hour:'2-digit', minute:'2-digit' });
  el.innerHTML = `<div class="call-h">📞 Anruf ${esc(t)} <button type="button" class="x" title="Schließen">×</button></div>
    <div class="call-no">${esc(call.number || 'Nummer unterdrückt')}</div>` + (c
      ? `<div class="call-name">${esc(c.name)}</div><div class="muted">${esc([c.street, [c.zip, c.city].filter(Boolean).join(' ')].filter(Boolean).join(', '))}</div>
         <div class="muted">${+c.orders ? `${c.orders}× bestellt` : 'noch keine Bestellung'}${c.last ? ` · zuletzt ${esc(c.last)}` : ''}</div>
         ${c.intern ? `<div class="intern">⚠ ${esc(c.intern)}</div>` : ''}
         ${call.customers.length > 1 ? `<div class="muted">+ ${call.customers.length - 1} weitere mit dieser Nummer</div>` : ''}
         <div class="call-a"><button type="button" class="primary" data-a="take">Übernehmen</button></div>`
      : `<div class="muted">Unbekannter Kunde</div>${call.number ? `<div class="call-a"><button type="button" class="primary" data-a="new">Neuer Kunde mit Nummer</button></div>` : ''}`);
  el.addEventListener('click', e => {
    const a = e.target.closest('[data-a]')?.dataset.a;
    if(e.target.classList.contains('x')){ el.remove(); return; }
    if(!a) return;
    if(order.items.length && (order.custNo || order.phone) && !confirm('Die offene Bestellung gehört zu einem anderen Kunden. Trotzdem übernehmen?')) return;
    if(a === 'take') pickCustomer(c);
    if(a === 'new'){ Object.assign(order, { custNo:'', custInfo:null, customer:'', phone:call.number, street:'', street2:'', zip:'', city:'', dnote:'' });
      if(order.type === 'tisch') order.type = 'abholung'; save(); renderHead(); $('#custName').focus(); }
    el.remove();
  });
  box.prepend(el);
  while(box.children.length > 3) box.lastChild.remove();
  setTimeout(() => el.remove(), 5 * 60 * 1000);
  try { navigator.vibrate && navigator.vibrate(200); } catch {}
}
$('#btnCallTest').onclick = async () => {
  const nr = $('#callTestNo').value || '04164 5726';
  $('#setDialog').close();
  if(Store.mode === 'server') return Store.callTest(nr);
  try { const r = await fetch(HELPER + '/test?nr=' + encodeURIComponent(nr)); if(!r.ok) throw 0;
        if(!helperES) helperCall({ time:Date.now(), number:nr, line:'Test' }); }
  catch { toast('Anruf-Helfer läuft nicht – Test nur in der Kasse'); helperCall({ time:Date.now(), number:nr, line:'Test' }); }
};
// ---------- Anruferkennung ohne Server: Anruf-Helfer auf dem Kassen-PC (anrufe.js, http://127.0.0.1:8765) ----------
const HELPER = 'http://127.0.0.1:8765';
let helperES = null;
async function helperCall(c){
  const d = window.Kunden ? Kunden.digits(c.number) : String(c.number || '').replace(/\D/g, '');
  let hits = [];
  if(d.length >= 5){
    const L = window.Kunden ? Kunden.all() : await Store.kSearch(d).catch(() => []);
    const dg = p => window.Kunden ? Kunden.digits(p) : String(p || '').replace(/\D/g, '');
    hits = L.filter(k => dg(k.phone) === d);
    if(!hits.length) hits = L.filter(k => { const p = dg(k.phone); return p.length >= 5 && (p.endsWith(d) || d.endsWith(p)); });
  }
  showCall({ ...c, customers: hits.slice(0, 3) });
}
// iPhone & Co.: Anrufe vom Kassen-PC über ntfy.sh empfangen (nur Nummer + Uhrzeit)
const NTFY = 'https://ntfy.sh';
// iPhone: Anrufe der letzten Stunden aus dem Zwischenspeicher von ntfy.sh holen (auch die, als die Kasse zu war)
async function ntfyLog(){
  try { const t = await fetch(`${NTFY}/${encodeURIComponent(settings.ntfyTopic)}/json?poll=1&since=24h`).then(r => r.text());
    return t.split('\n').filter(Boolean).map(l => { try { return JSON.parse(l); } catch { return null; } })
      .filter(m => m && m.event === 'message' && /Anruf: /.test(m.message || ''))
      .map(m => { const n = /Anruf: (.*)/.exec(m.message)[1].trim(); return { id:'n' + m.id, time:m.time * 1000, number: /\d/.test(n) ? n : '', line:'' }; });
  } catch { return []; }
}
let pushES = null;
function connectPush(){
  if(pushES){ pushES.close(); pushES = null; }
  if(!settings.callPush || !settings.ntfyTopic || !window.EventSource) return;
  if(Store.mode !== 'server' && settings.callMonitor) return;   // dieses Gerät hört die FRITZ!Box selbst (Kassen-PC)
  pushES = new EventSource(`${NTFY}/${encodeURIComponent(settings.ntfyTopic)}/sse`);
  pushES.onmessage = e => { try { const m = JSON.parse(e.data); if(m.event && m.event !== 'message') return;
    if(!m.time || m.time * 1000 < Date.now() - 120000) return;
    const nr = /Anruf: (.*)/.exec(m.message || ''); if(!nr) return;
    helperCall({ id:'n' + m.id, time:m.time * 1000, number: /\d/.test(nr[1]) ? nr[1].trim() : '', line:'' }); } catch {} };
}
document.addEventListener('visibilitychange', () => { if(!document.hidden && settings.callPush && (!pushES || pushES.readyState === 2)) connectPush(); });
const newTopic = () => { const a = 'abcdefghjkmnpqrstuvwxyz23456789'; let t = 'songsinh-';
  crypto.getRandomValues(new Uint8Array(14)).forEach(v => t += a[v % a.length]); return t; };
function connectHelper(){
  connectPush();
  if(helperES){ helperES.close(); helperES = null; }
  if(Store.mode === 'server' || !settings.callMonitor || !window.EventSource) return;
  helperES = new EventSource(HELPER + '/events?host=' + encodeURIComponent(settings.fritzHost || 'fritz.box')
    + '&ntfy=' + encodeURIComponent(settings.callPush && settings.ntfyTopic ? settings.ntfyTopic : 'off'));
  helperES.addEventListener('call', e => { try { helperCall(JSON.parse(e.data)); } catch {} });
  helperES.addEventListener('update', e => { try { logCallLocal(JSON.parse(e.data)); } catch {} });
}
const helperStatus = () => fetch(HELPER + '/status?host=' + encodeURIComponent(settings.fritzHost || 'fritz.box')).then(r => r.json())
  .catch(() => ({ status: 'Anruf-Helfer läuft nicht (Schritt 1)' }));

// ---------- Anrufliste: wann wer angerufen hat, angenommen/verpasst, Dauer, bestellt? ----------
const callLogLS = () => { try { return JSON.parse(localStorage.getItem('callLog') || '[]'); } catch { return []; } };
const callKey = c => c.id || 't' + c.time;
function logCallLocal(c){
  if(!c || !c.time) return;
  const { customers, ...rest } = c, L = callLogLS(), i = L.findIndex(x => callKey(x) === callKey(c));
  if(i >= 0) Object.assign(L[i], rest); else L.unshift(rest);
  try { localStorage.setItem('callLog', JSON.stringify(L.filter(x => x.time > Date.now() - 864e5).slice(0, 1500))); } catch {}
  if($('#callDialog').open) renderCallLog();
  if(typeof updCallBadge === 'function') updCallBadge();
}
async function loadCallLog(){
  try { localStorage.setItem('callLog', JSON.stringify(callLogLS().filter(x => x.time > Date.now() - 864e5))); } catch {}
  const remote = Store.mode === 'server' ? ((await Store.callStatus().catch(() => null)) || {}).calls || []
    : settings.callMonitor ? ((await fetch(HELPER + '/log').then(r => r.json()).catch(() => null)) || {}).calls || []
    : settings.callPush && settings.ntfyTopic ? await ntfyLog() : [];
  const m = new Map();
  [...callLogLS(), ...remote].forEach(c => m.set(callKey(c), Object.assign(m.get(callKey(c)) || {}, c)));
  return [...m.values()].sort((a, b) => b.time - a.time);
}
const dig = p => window.Kunden ? Kunden.digits(p) : String(p || '').replace(/\D/g, '');
async function custForNumbers(nums){                 // Nummer → alle Kunden mit dieser Nummer
  const out = {}, m = (d, p) => p.length >= 5 && (p === d || p.endsWith(d) || d.endsWith(p));
  if(window.Kunden && Store.mode !== 'server'){
    const all = Kunden.all().map(k => [dig(k.phone), k]);
    nums.forEach(n => { const d = dig(n); if(d.length < 5) return; out[n] = all.filter(([p]) => m(d, p)).map(x => x[1])
      .sort((a, b) => (dig(b.phone) === d) - (dig(a.phone) === d) || (+b.orders || 0) - (+a.orders || 0)); });
  } else await Promise.all(nums.map(async n => { const d = dig(n); if(d.length < 5) return;
      out[n] = ((await Store.kSearch(d).catch(() => [])) || []).filter(k => m(d, dig(k.phone))); }));
  return out;
}
// Rufnummer lesbar: 0171-4908004, 04164-811016
function fmtNr(n){ const d = String(n || '').replace(/\D/g, ''); if(!d) return '';
  const pre = /^01[5-7]/.test(d) ? 4 : /^0(30|40|69|89)/.test(d) ? 3 : /^0[2-9]/.test(d) ? 5 : 0;
  return pre && d.length > pre + 2 ? d.slice(0, pre) + '-' + d.slice(pre) : d; }
function netz(n){ const d = String(n || '').replace(/\D/g, ''); if(!d) return '';
  const p4 = d.slice(0, 4);
  if(['0151','0160','0170','0171','0175'].includes(p4)) return 'Telekom D1';
  if(['0152','0162','0172','0173','0174'].includes(p4)) return 'Vodafone D2';
  if(['0155','0157','0159','0163','0176','0177','0178','0179'].includes(p4)) return 'O2';
  if(/^01[5-7]/.test(d)) return 'Mobil';
  const ON = { '04164':'Harsefeld', '04161':'Buxtehude', '04141':'Stade', '040':'Hamburg' };
  const k = Object.keys(ON).find(x => d.startsWith(x)); return k ? ON[k] : /^0/.test(d) ? 'Festnetz' : '';
}
let callRange = 0, callRows = [], callSel = 0, callCust = {}, callOrders = [];
const dayStart = off => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - off); return d.getTime(); };
const mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const callOrd = c => { const cd = dig(c.number); return cd.length >= 5 && callOrders.find(o => o.time >= c.time - 60000 && o.time <= c.time + 3 * 3600e3
  && dig(o.phone) && (dig(o.phone).endsWith(cd) || cd.endsWith(dig(o.phone)))); };
async function renderCallLog(){
  const all = await loadCallLog();
  const list = callRows = all.filter(c => c.time >= Date.now() - 864e5);   // Anrufe werden nach einem Tag gelöscht
  callCust = await custForNumbers([...new Set(list.map(c => c.number).filter(Boolean))]);
  callOrders = (await Store.history().catch(() => [])).filter(o => !o.storno);
  $('#callSum').textContent = `Anrufliste (${list.length} Anrufe)`;
  if(callSel >= list.length) callSel = 0;
  $('#callList').innerHTML = list.length ? list.map((c, i) => {
    const d = new Date(c.time), ord = callOrd(c);
    return `<tr data-ci="${i}" class="${i === callSel ? 'sel' : ''}${c.done && !c.answered && !ord ? ' missed' : ''}">
      <td>${c.time < dayStart(0) ? 'gestern ' : ''}${d.toLocaleTimeString('de-DE')}</td>
      <td>${c.number ? esc(fmtNr(c.number)) : '<i>unterdrückt</i>'}${ord ? ' <span title="hat bestellt">🧾</span>' : ''}</td>
      <td>${esc((callCust[c.number] || [])[0]?.name || (c.number ? '–' : ''))}</td></tr>`; }).join('')
    : `<tr><td colspan="3" class="muted">Keine Anrufe in den letzten 24 Stunden.${
        Store.mode !== 'server' && !settings.callMonitor && !settings.callPush ? ' Die Anruferkennung ist aus: Einstellungen → 📞 Anrufe.' : ''}</td></tr>`;
  renderCallDetail();
}
function renderCallDetail(){
  const c = callRows[callSel], el = $('#callDetail');
  $('#callList').querySelectorAll('tr[data-ci]').forEach(tr => tr.classList.toggle('sel', +tr.dataset.ci === callSel));
  $('#callAbh').disabled = $('#callLief').disabled = !(c && c.number);
  if(!c){ el.innerHTML = ''; return; }
  const ks = callCust[c.number] || [], k = ks[0], ord = callOrd(c);
  const row = (l, v) => v ? `<div class="cd-l">${l}</div><div>${v}</div>` : '';
  el.innerHTML = `<div class="cd-h">Details:</div><div class="cd-g">
    ${row('Rufnummer:', c.number ? `<a href="tel:${esc(c.number)}">${esc(c.number)}</a>` : 'unterdrückt')}
    ${k ? row('Kunden-Nr.:', esc(k.no || '–')) + row('Name:', `<b>${esc(k.name)}</b>`) + row('Adresse:', esc([k.street, k.street2].filter(Boolean).join(', ')))
        + row('Ort:', esc([k.zip, k.city].filter(Boolean).join(' '))) + row('Letzte Bestellung:', esc(k.last || '')) + row('Anzahl Bestellungen:', String(+k.orders || 0))
        + row('Interner Kommentar:', k.intern ? `<span class="intern">${esc(k.intern)}</span>` : '')
        : row('Kunde:', c.number ? 'Unbekannt – neuer Kunde' : '')}
    ${ord ? row('Bestellt:', `<span class="ok">🧾 #${ord.no} um ${hhmm(new Date(ord.time))} · ${eur(oSum(ord))}</span>`) : ''}
    ${ks.length > 1 ? row('', `<span class="muted">+ ${ks.length - 1} weitere Kunden mit gleicher Rufnummer: ${ks.slice(1, 4).map(x => esc(x.name)).join(', ')}</span>`) : ''}
  </div>`;
}
const openCallLog = async () => { if($('#histDialog').open) $('#histDialog').close(); if($('#setDialog').open) $('#setDialog').close();
  callSel = 0; await renderCallLog(); $('#callDialog').showModal(); };
$('#btnCalls').onclick = openCallLog;
// rote Zahl am Knopf: verpasste Anrufe der letzten 24 Stunden
async function updCallBadge(){ const n = (await loadCallLog()).filter(c => c.time > Date.now() - 864e5 && c.done && !c.answered).length;
  $('#callBadge').textContent = n; $('#callBadge').classList.toggle('hidden', !n); }
setTimeout(updCallBadge, 1500); setInterval(updCallBadge, 600e3);
$('#callRange').addEventListener('click', e => { const b = e.target.closest('[data-d]'); if(!b) return; callRange = +b.dataset.d; callSel = 0;
  $('#callRange').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); renderCallLog(); });
$('#callList').addEventListener('click', e => { const tr = e.target.closest('tr[data-ci]'); if(!tr) return; callSel = +tr.dataset.ci; renderCallDetail(); });
$('#callList').addEventListener('dblclick', e => { if(e.target.closest('tr[data-ci]')) takeCall('lieferung'); });
function takeCall(type){
  const c = callRows[callSel]; if(!c || !c.number) return;
  const k = (callCust[c.number] || [])[0];
  if(order.items.length && (order.custNo || order.phone) && !confirm('Die offene Bestellung gehört zu einem anderen Kunden. Trotzdem übernehmen?')) return;
  $('#callDialog').close();
  order.type = type;
  if(k) pickCustomer(k);
  else { Object.assign(order, { custNo:'', custInfo:null, custNew:true, customer:'', phone:c.number, street:'', street2:'', zip:'', city:'', dnote:'' });
    save(); renderHead(); renderCart(); $('#custName').focus(); }
}
$('#callAbh').onclick = () => takeCall('abholung');
$('#callLief').onclick = () => takeCall('lieferung');
$('#callDialog').addEventListener('keydown', e => {
  if(e.key === 'ArrowDown' || e.key === 'ArrowUp'){ e.preventDefault(); callSel = Math.max(0, Math.min(callRows.length - 1, callSel + (e.key === 'ArrowDown' ? 1 : -1)));
    renderCallDetail(); $('#callList tr.sel')?.scrollIntoView({ block:'nearest' }); }
  if(e.key === 'Enter' && !e.target.closest('button')){ e.preventDefault(); takeCall('lieferung'); }
});
$('#callClear').onclick = async () => {
  if(!confirm('Ganze Anrufliste löschen?')) return;
  localStorage.removeItem('callLog');
  if(Store.mode === 'server') await Store.callClear().catch(() => {}); else await fetch(HELPER + '/clear', { method:'POST' }).catch(() => {});
  callSel = 0; renderCallLog();
};

// ---------- Passwortsperre (pro Gerät) ----------
// Gespeichert wird nur ein Prüfwert (SHA-256 mit Zufallssalz), nie das Passwort selbst.
function sha256(str){
  const K = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
    0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
    0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
    0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
  const b = Array.from(new TextEncoder().encode(str)), l = b.length * 8;
  b.push(0x80); while(b.length % 64 !== 56) b.push(0);
  for(let i = 7; i >= 0; i--) b.push(i > 3 ? 0 : (l >>> (i * 8)) & 255);
  let h = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
  const r = (x, n) => (x >>> n) | (x << (32 - n));
  for(let o = 0; o < b.length; o += 64){
    const w = []; for(let i = 0; i < 16; i++) w[i] = (b[o+i*4] << 24) | (b[o+i*4+1] << 16) | (b[o+i*4+2] << 8) | b[o+i*4+3];
    for(let i = 16; i < 64; i++){ const s0 = r(w[i-15],7) ^ r(w[i-15],18) ^ (w[i-15] >>> 3), s1 = r(w[i-2],17) ^ r(w[i-2],19) ^ (w[i-2] >>> 10); w[i] = (w[i-16] + s0 + w[i-7] + s1) | 0; }
    let [A,B,C,D,E,F,G,H] = h;
    for(let i = 0; i < 64; i++){ const t1 = (H + (r(E,6) ^ r(E,11) ^ r(E,25)) + ((E & F) ^ (~E & G)) + K[i] + w[i]) | 0, t2 = ((r(A,2) ^ r(A,13) ^ r(A,22)) + ((A & B) ^ (A & C) ^ (B & C))) | 0;
      H = G; G = F; F = E; E = (D + t1) | 0; D = C; C = B; B = A; A = (t1 + t2) | 0; }
    h = h.map((v, i) => (v + [A,B,C,D,E,F,G,H][i]) | 0);
  }
  return h.map(v => (v >>> 0).toString(16).padStart(8, '0')).join('');
}
const lockGet = () => LS.get('lock', null);
const lockHash = (pw, salt) => { let x = salt + pw; for(let i = 0; i < 2000; i++) x = sha256(x + salt); return x; };
function lockCheck(){
  const L = lockGet(); if(!L || sessionStorage.getItem('unlocked') === L.h) return;
  $('#lockPw').value = ''; $('#lockErr').textContent = ''; $('#lockDialog').showModal(); setTimeout(() => $('#lockPw').focus(), 50);
}
$('#lockDialog').addEventListener('cancel', e => e.preventDefault());   // Esc schließt die Sperre nicht
$('#lockForm').addEventListener('submit', e => { e.preventDefault();
  const L = lockGet(); if(!L) return $('#lockDialog').close();
  if(lockHash($('#lockPw').value, L.s) === L.h){ sessionStorage.setItem('unlocked', L.h); $('#lockDialog').close(); }
  else { $('#lockErr').textContent = 'Falsches Passwort'; $('#lockPw').select(); } });
$('#lockForgot').onclick = () => {
  if(!confirm('Passwort vergessen?\n\nZum Entsperren muss die Kasse auf diesem Gerät zurückgesetzt werden: Bestellungen, Kunden, Anrufe und Einstellungen auf diesem Gerät werden gelöscht. Die Kundendatei kannst du danach neu importieren.\n\nJetzt zurücksetzen?')) return;
  if(!confirm('Wirklich alles auf diesem Gerät löschen?')) return;
  localStorage.clear(); sessionStorage.clear(); try { indexedDB.databases?.().then(l => l.forEach(d => indexedDB.deleteDatabase(d.name))); } catch {}
  location.reload(); };
function lockRender(){ $('#lockState').textContent = lockGet() ? '✅ Passwort ist gesetzt. Beim Öffnen der Kasse wird danach gefragt.' : 'Kein Passwort gesetzt – die Kasse öffnet sich ohne Abfrage.'; $('#lockOff').disabled = !lockGet(); }
$('#lockSet').onclick = () => { const a = $('#lockNew1').value, b = $('#lockNew2').value;
  if(a.length < 4) return alert('Bitte mindestens 4 Zeichen.'); if(a !== b) return alert('Die beiden Passwörter sind nicht gleich.');
  const s = Array.from(crypto.getRandomValues(new Uint8Array(16)), x => x.toString(16).padStart(2, '0')).join(''), h = lockHash(a, s);
  LS.set('lock', { s, h }); sessionStorage.setItem('unlocked', h); $('#lockNew1').value = $('#lockNew2').value = ''; lockRender(); toast('🔒 Passwort gesetzt'); };
$('#lockOff').onclick = () => { if(!confirm('Passwort für dieses Gerät entfernen?')) return; localStorage.removeItem('lock'); lockRender(); toast('Passwort entfernt'); };
lockCheck();

// ---------- Erweiterte Kundensuche ----------
let csIndex = null, csRows = [], csSel = 0, csSort = { k:'no', dir:1 }, csTimer = null;
const csDate = s => { const m = /(\d{1,2})\.(\d{1,2})\.(\d{2,4})/.exec(s || ''); return m ? new Date(+(m[3].length === 2 ? '20' + m[3] : m[3]), m[2] - 1, +m[1]).getTime() : 0; };
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss').replace(/str(\.|asse)\b/g, 'str');
async function csSearch(){
  const f = {}; document.querySelectorAll('#custDialog [data-f]').forEach(i => { if(i.value.trim()) f[i.dataset.f] = i.value.trim(); });
  let base;   // ohne Suchbegriff: alle Kunden (wie bei WinOrder)
  if(window.Kunden && Store.mode !== 'server') base = csIndex || (csIndex = Kunden.all().map(k => Object.assign(k, { _t: norm([k.name, k.street, k.street2, k.zip, k.city, k.no, k.email].join(' ')) + ' ' + dig(k.phone) })));
  else base = (await Store.kSearch(f.phone || f.no || f.name || f.street || f.city || f.all || '').catch(() => [])) || [];
  const words = f.all ? norm(f.all).split(/\s+/).filter(Boolean) : [];
  const hit = k => {
    if(f.name && !norm(k.name).includes(norm(f.name))) return false;
    if(f.street && !norm([k.street, k.street2].join(' ')).includes(norm(f.street))) return false;
    if(f.city && !norm([k.zip, k.city].join(' ')).includes(norm(f.city))) return false;
    if(f.phone && !dig(k.phone).includes(dig(f.phone))) return false;
    if(f.no && !String(k.no || '').startsWith(f.no)) return false;
    if(words.length){ const t = k._t || norm([k.name, k.street, k.street2, k.zip, k.city, k.no, k.email].join(' ')) + ' ' + dig(k.phone);
      if(!words.every(w => t.includes(w) || (/\d{3,}/.test(w) && dig(k.phone).includes(dig(w))))) return false; }
    return true;
  };
  const list = base.filter(hit);
  const key = { orders: k => +k.orders || 0, last: k => csDate(k.last), no: k => +k.no || 0 }[csSort.k] || (k => norm(k[csSort.k]));
  list.sort((a, b) => { const x = key(a), y = key(b); return (x > y ? 1 : x < y ? -1 : 0) * csSort.dir; });
  csRows = list; csSel = 0;
  $('#csSum').textContent = `${list.length.toLocaleString('de-DE')} Kunden${list.length > 400 ? ' – die ersten 400 werden angezeigt, zum Eingrenzen tippen' : ''}`;
  csRender();
}
function csRender(){
  $('#csList').innerHTML = csRows.slice(0, 400).map((k, i) => `<tr data-i="${i}" class="${i === csSel ? 'sel' : ''}">
    <td>${esc(k.no || '')}</td><td><b>${esc(k.name || '')}</b></td><td>${esc([k.street, k.street2].filter(Boolean).join(', '))}</td>
    <td>${esc([k.zip, k.city].filter(Boolean).join(' '))}</td><td>${esc(fmtNr(k.phone) || k.phone || '')}</td><td>${esc(k.email || '')}</td><td>${+k.orders || 0}</td><td>${esc(k.last || '')}</td></tr>`).join('');
  document.querySelectorAll('#custDialog th[data-s]').forEach(th => th.textContent = th.textContent.replace(/ [▴▾]$/, '') + (th.dataset.s === csSort.k ? (csSort.dir < 0 ? ' ▾' : ' ▴') : ''));
  csDetail();
}
function csDetail(){
  const k = csRows[csSel], el = $('#csDetail');
  $('#csList').querySelectorAll('tr').forEach(tr => tr.classList.toggle('sel', +tr.dataset.i === csSel));
  $('#csAbh').disabled = $('#csLief').disabled = !k;
  if(!k){ el.innerHTML = ''; return; }
  const row = (l, v) => v ? `<div class="cd-l">${l}</div><div>${v}</div>` : '';
  el.innerHTML = `<div class="cd-h">Details:</div><div class="cd-g">
    ${row('Kunden-Nr.:', esc(k.no || '–'))}${row('Name:', `<b>${esc(k.name)}</b>`)}${row('Adresse:', esc([k.street, k.street2].filter(Boolean).join(', ')))}
    ${row('Ort:', esc([k.zip, k.city].filter(Boolean).join(' ')))}${row('Telefon:', k.phone ? `<a href="tel:${esc(k.phone)}">${esc(k.phone)}</a>` : '')}${row('E-Mail:', esc(k.email || ''))}
    ${row('Bestellungen:', `${+k.orders || 0}${+k.sum ? ' · ' + eur(+k.sum) : ''}${k.first ? ' · Kunde seit ' + esc(k.first) : ''}`)}
    ${row('Letzte Bestellung:', esc(k.last || ''))}${row('Lieferhinweis:', esc(k.note || ''))}
    ${row('Interner Kommentar:', k.intern ? `<span class="intern">${esc(k.intern)}</span>` : '')}</div>`;
}
function csTake(type){
  const k = csRows[csSel]; if(!k) return;
  if(order.items.length && (order.custNo || order.phone) && !confirm('Die offene Bestellung gehört zu einem anderen Kunden. Trotzdem übernehmen?')) return;
  $('#custDialog').close(); order.type = type; pickCustomer(k);
}
$('#btnCust').onclick = async () => { csIndex = null; document.querySelectorAll('#custDialog [data-f]').forEach(i => i.value = ''); csSort = { k:'no', dir:1 };
  $('#custDialog').showModal(); $('#custDialog .cs-all').focus(); await csSearch(); };
$('#custDialog').addEventListener('input', e => { if(!e.target.dataset.f) return; clearTimeout(csTimer); csTimer = setTimeout(csSearch, 80); });
$('#custDialog thead').addEventListener('click', e => { const th = e.target.closest('[data-s]'); if(!th) return;
  csSort = { k: th.dataset.s, dir: csSort.k === th.dataset.s ? -csSort.dir : (['orders', 'last'].includes(th.dataset.s) ? -1 : 1) }; csSearch(); });
$('#csList').addEventListener('click', e => { const tr = e.target.closest('tr[data-i]'); if(!tr) return; csSel = +tr.dataset.i; csDetail(); });
$('#csList').addEventListener('dblclick', e => { if(e.target.closest('tr[data-i]')) csTake('lieferung'); });
$('#csAbh').onclick = () => csTake('abholung');
$('#csLief').onclick = () => csTake('lieferung');
$('#custDialog').addEventListener('keydown', e => {
  if(e.key === 'ArrowDown' || e.key === 'ArrowUp'){ e.preventDefault(); csSel = Math.max(0, Math.min(Math.min(csRows.length, 400) - 1, csSel + (e.key === 'ArrowDown' ? 1 : -1)));
    csDetail(); $('#csList tr.sel')?.scrollIntoView({ block:'nearest' }); }
  if(e.key === 'Enter' && !e.target.closest('button, summary')){ e.preventDefault(); clearTimeout(csTimer); if(csRows.length) csTake('lieferung'); else csSearch(); }
});

// ✕ oben rechts zum Schließen (Anrufliste, Kundensuche, Bestellungen heute, Einstellungen)
['#callDialog', '#custDialog', '#histDialog', '#setDialog'].forEach(sel => { const d = $(sel); if(!d) return;
  const x = document.createElement('button'); x.type = 'button'; x.className = 'dlg-x'; x.title = 'Schließen'; x.setAttribute('aria-label', 'Schließen'); x.textContent = '✕';
  x.onclick = () => d.close('cancel'); d.prepend(x); });

// ---------- Einstellungen ----------
let shownNextNo = null;
$('#btnSettings').onclick = async () => {
  const fresh = await Store.getSettings().catch(() => ({}));
  if(fresh.nextNo) settings.nextNo = fresh.nextNo;
  shownNextNo = String(settings.nextNo);
  $('#custCount').textContent = (await Store.kCount().catch(() => 0)).toLocaleString('de-DE') + ' Kunden gespeichert';
  Store.info().then(i => $('#phoneUrl').innerHTML = i && i.urls.length ? `📱 Am iPhone in Safari öffnen: <b>${i.urls.map(esc).join(' oder ')}</b>` : '').catch(() => {});
  (Store.mode === 'server' ? Store.callStatus() : helperStatus()).then(c => $('#callStatus').textContent = 'Status: ' + c.status).catch(() => {});
  $('#modeInfo').textContent = Store.mode === 'server' ? '🟢 Server-Modus: Daten werden mit allen Geräten geteilt.' : '⚪ Lokal: Daten nur in diesem Browser.';
  const f = $('#setForm');
  Object.entries(settings).forEach(([k,v]) => { const el=f.elements[k]; if(!el) return; if(el.type==='checkbox') el.checked=!!v; else el.value=v; });
  $('#logoPreview').src = logoSrc(); renderTopicQR(); lockRender();
  prDraft = {}; $('#prSearch').value = ''; renderPrices();
  $('#setDialog').showModal();
};
// Kanal fürs iPhone: Link/QR-Code zum Übernehmen
function renderTopicQR(){
  const t = $('#setForm').elements.ntfyTopic.value.trim(), el = $('#topicQR');
  if(!t || typeof qrcode !== 'function'){ el.innerHTML = ''; return; }
  const url = location.origin + location.pathname + '?kanal=' + encodeURIComponent(t);
  try { const q = qrcode(0, 'M'); q.addData(url); q.make();
    el.innerHTML = `${q.createSvgTag(3, 0)}<div class="muted">Mit der iPhone-Kamera scannen: übernimmt den Kanal in die Kasse in Safari.<br>
      Nutzt du die Kasse als App vom Home-Bildschirm, den Kanal dort in den Einstellungen von Hand eintragen: <b>${esc(t)}</b></div>`;
  } catch { el.innerHTML = ''; }
}
$('#btnTopicNew').onclick = () => { const f = $('#setForm').elements;
  if(f.ntfyTopic.value && !confirm('Neuer Kanal? Das iPhone muss danach den neuen Kanal bekommen.')) return;
  f.ntfyTopic.value = newTopic(); f.callPush.checked = true; renderTopicQR(); };
$('#setForm').elements.ntfyTopic.addEventListener('input', renderTopicQR);
$('#setForm').elements.callPush.addEventListener('change', e => { const f = $('#setForm').elements;
  if(e.target.checked && !f.ntfyTopic.value.trim()) f.ntfyTopic.value = newTopic(); renderTopicQR(); });
$('#setTabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if(!b) return;
  document.querySelectorAll('#setDialog [data-tab]').forEach(x => x.classList.toggle('on', x.dataset.tab === b.dataset.tab)); });
$('#logoFile').addEventListener('change', e => {
  const f = e.target.files[0]; if(!f) return;
  const img = new Image();
  img.onload = () => {   // auf Bonbreite verkleinern und in Schwarz-Weiß umwandeln (Thermodruck)
    const w = Math.min(576, img.width), h = Math.round(img.height * w / img.width);
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0,0,w,h); x.drawImage(img, 0, 0, w, h);
    const d = x.getImageData(0,0,w,h);
    for(let i = 0; i < d.data.length; i += 4){
      const a = d.data[i+3]/255, l = (0.299*d.data[i] + 0.587*d.data[i+1] + 0.114*d.data[i+2])*a + 255*(1-a);
      const v = l < 170 ? 0 : 255; d.data[i] = d.data[i+1] = d.data[i+2] = v; d.data[i+3] = 255;
    }
    x.putImageData(d, 0, 0);
    const url = c.toDataURL('image/png');
    Store.saveLogo(url).then(() => { logoUrl = url; $('#logoPreview').src = url; toast('Logo übernommen'); }).catch(() => toast('Logo ist zu groß.'));
    URL.revokeObjectURL(img.src);
  };
  img.src = URL.createObjectURL(f);
  e.target.value = '';
});
$('#logoReset').onclick = () => Store.saveLogo(null).then(() => { logoUrl = null; $('#logoPreview').src = DEFAULT_LOGO; toast('Standard-Logo'); });
$('#custFile').addEventListener('change', async e => {
  const f = e.target.files[0]; if(!f) return; e.target.value = '';
  if(!confirm(`Kundendatei „${f.name}“ importieren? Die gespeicherten Kunden werden ersetzt.`)) return;
  try { const n = await Store.kImport(await f.arrayBuffer()); $('#custCount').textContent = n.toLocaleString('de-DE') + ' Kunden gespeichert'; toast(n + ' Kunden importiert'); }
  catch(err) { alert('Import fehlgeschlagen: ' + err.message); }
});
$('#custExport').onclick = async () => {
  const csv = await Store.kExport();
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type:'text/csv;charset=utf-8' }));
  a.download = `Kunden_${today()}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
};
// ---------- Preise selbst ändern (Einstellungen → Preise) ----------
// settings.prices = { 'S.1': 13.5, 'g:beilage:Gebratene Nudeln': 3.5 } – nur Abweichungen von der Speisekarte
const priceRows = () => [
  ...allItems.filter(it => !it.mod).map(it => ({ key:it.nr, nr:it.nr, name:it.name, p0:it._p0, ref:it }))
];
function applyPrices(){ const ov = settings.prices || {};
  priceRows().forEach(r => { r.ref.price = ov[r.key] != null ? +ov[r.key] : r.p0; });
  // Auswahl „201 statt Reis …“ bei den Gerichten kostet dasselbe wie Artikel 201/202
  Object.values(M.groups || {}).forEach(g => (g.choices || []).forEach(c => { const m = /^(\d{3})\b/.exec(c.short || '');
    const it = m && allItems.find(x => x.nr === m[1]); if(it){ c._p0 ??= c.price; c.price = ov[it.nr] != null ? +ov[it.nr] : c._p0; } }));
}
let prDraft = {};
const pFmt = n => (+n).toFixed(2).replace('.', ',');
function renderPrices(){
  const q = norm($('#prSearch').value.trim()), qk = nrKey($('#prSearch').value);
  const rows = priceRows().filter(r => !q || nrKey(r.nr) === qk || nrKey(r.nr).startsWith(qk) && qk || norm(r.name).includes(q));
  $('#prList').innerHTML = rows.slice(0, 150).map(r => { const v = prDraft[r.key] ?? (settings.prices || {})[r.key] ?? r.p0, ch = Math.abs(v - r.p0) > 0.001;
    return `<div class="pr-row${ch ? ' ch' : ''}"><b class="cnr">${esc(r.nr)}</b><span>${esc(r.name)}</span>
      <input data-key="${esc(r.key)}" inputmode="decimal" value="${pFmt(v)}"> €
      ${ch ? `<button type="button" class="ghost pr-reset" data-key="${esc(r.key)}" title="Zurück auf ${pFmt(r.p0)} €">↺ ${pFmt(r.p0)}</button>` : '<span></span>'}</div>`; }).join('')
    || '<p class="muted">Nichts gefunden.</p>';
}
$('#prSearch').addEventListener('input', renderPrices);
$('#prList').addEventListener('input', e => { const k = e.target.dataset.key; if(!k) return;
  const v = parseFloat(e.target.value.replace(',', '.')); if(!isNaN(v) && v >= 0) prDraft[k] = Math.round(v * 100) / 100;
  const r = priceRows().find(x => x.key === k); e.target.closest('.pr-row').classList.toggle('ch', !!r && Math.abs((prDraft[k] ?? r.p0) - r.p0) > 0.001); });
$('#prList').addEventListener('change', () => renderPrices());
$('#prList').addEventListener('click', e => { const b = e.target.closest('.pr-reset'); if(!b) return;
  const r = priceRows().find(x => x.key === b.dataset.key); if(r) prDraft[r.key] = r.p0; renderPrices(); });
document.querySelector('.set-tabs [data-tab="preise"]').addEventListener('click', () => setTimeout(() => $('#prSearch').focus(), 50));
function savePrices(){
  if(!Object.keys(prDraft).length) return;
  const ov = Object.assign({}, settings.prices || {});
  priceRows().forEach(r => { if(!(r.key in prDraft)) return; if(Math.abs(prDraft[r.key] - r.p0) < 0.001) delete ov[r.key]; else ov[r.key] = prDraft[r.key]; });
  settings.prices = ov; prDraft = {}; applyPrices();
  Store.saveSettings({ prices: ov }).catch(e => alert('Preise nicht gespeichert: ' + e.message));
}

$('#setDialog').addEventListener('close', () => {
  if($('#setDialog').returnValue !== 'ok'){ prDraft = {}; return; }
  savePrices();
  const f = $('#setForm');
  Object.keys(defaults).forEach(k => { const el=f.elements[k]; if(!el) return; settings[k] = el.type==='checkbox' ? el.checked : (k==='nextNo' ? Math.max(1, +el.value||1) : el.value); });
  const payload = Object.assign({}, settings);
  if(String(settings.nextNo) === shownNextNo) delete payload.nextNo;   // Zähler nicht versehentlich zurücksetzen
  Store.saveSettings(payload).then(() => toast('Gespeichert')).catch(e => alert('Nicht gespeichert: ' + e.message));
  applyBrand(); connectHelper();
  if(!lunchOpen() && activeCat === LUNCH_CAT) activeCat = null; renderCategories(); renderDishes();
});
$('#btnEpsonFind').onclick = async () => {
  const st = $('#epsonStatus');
  if(Store.mode !== 'server'){ st.textContent = 'Die Suche funktioniert nur mit dem Kassen-Server. Bitte IP vom Statusbogen eintragen.'; return; }
  st.textContent = 'Suche im Netzwerk … (bis zu 30 Sekunden)';
  try {
    const list = await Store.findEpson();
    if(!list.length){ st.textContent = '✗ Kein Bondrucker gefunden. Epson eingeschaltet und im selben Netzwerk?'; return; }
    $('#setForm').elements.epsonIp.value = list[0].ip;
    st.textContent = `✓ Gefunden: ${list[0].model} unter ${list[0].ip}` + (list.length > 1 ? ` (weitere: ${list.slice(1).map(x => x.ip).join(', ')})` : '') + ' – jetzt testen & speichern.';
  } catch(e) { st.textContent = '✗ ' + e.message; }
};
$('#btnEpsonTest').onclick = async () => {
  const ip = $('#setForm').elements.epsonIp.value.trim();
  const st = $('#epsonStatus');
  if([$('#setForm').elements.kitchenPrinter.value, $('#setForm').elements.receiptPrinter.value].includes('tpa')){
    st.textContent = 'Öffne „TM Print Assistant“ …';
    window.__openURL('tmprintassistant://tmprintassistant.epson.com/print?ver=1&data-type=eposprintxml&reselect=no&data=' + encodeURIComponent('<epos-print xmlns="http://www.epson-pos.com/schemas/2011/03/epos-print"><text lang="en"/><text align="center"/><text width="2" height="2"/><text>Verbindung OK&#10;</text><text width="1" height="1"/><text>über TM Print Assistant&#10;</text><feed line="2"/><cut type="feed"/></epos-print>'));
    return;
  }
  st.textContent = 'Verbinde …';
  try {
    const xml = '<epos-print xmlns="http://www.epson-pos.com/schemas/2011/03/epos-print"><text lang="en"/><text align="center"/><text width="2" height="2"/><text>Verbindung OK&#10;</text><text width="1" height="1"/><text>Umlaute: ÄÖÜ äöü ß&#10;</text><text>' + new Date().toLocaleString('de-DE') + '&#10;</text><feed line="2"/><cut type="feed"/></epos-print>';
    await EpsonEpos.send(ip, xml); st.textContent = '✓ Drucker erreichbar, Testzettel gedruckt.';
  } catch(e) { st.textContent = '✗ ' + e.message; }
};
$('#btnTestPrint').onclick = () => {
  const o = { no: 0, time: Date.now(), type:'tisch', table:'TEST', note:'Testdruck', customer:'',
    items:[{ nr:'00', name:'Testgericht mit Umlauten ÄÖÜß', unit:9.5, qty:2, tax:7, kitchen:true, opts:[{name:'Option A',price:1}], note:'scharf' },
           { nr:'', name:'Getränk', unit:3, qty:1, tax:19, kitchen:false, opts:[], note:'' }] };
  doPrint(o, ['kitchen','receipt']);
};
function applyBrand(){ $('#brandName').textContent = settings.name; document.title = settings.name + ' – Kasse'; }

// Neue Version online? Beim Zurückkehren zur Kasse (und alle 5 Minuten) prüfen und neu laden – das iPhone hält sonst alte Dateien fest
const MY_V = ((document.querySelector('script[src*="app.js"]')?.getAttribute('src') || '').match(/v=(\d+)/) || [])[1];
async function checkUpdate(){
  if(!MY_V || location.protocol === 'file:' || document.querySelector('dialog[open]') || $('#search').value) return;
  try { const t = await (await fetch('index.html?check=' + Date.now(), { cache:'no-store' })).text();
    const m = t.match(/app\.js\?v=(\d+)/); if(m && m[1] !== MY_V) location.reload(); } catch {}
}
document.addEventListener('visibilitychange', () => { if(!document.hidden) checkUpdate(); });
setInterval(checkUpdate, 5 * 60000);

function toast(t){ const el=$('#toast'); el.textContent=t; el.classList.add('show'); clearTimeout(toast._t); toast._t=setTimeout(()=>el.classList.remove('show'),1600); }

(async () => {
  await Store.init();
  Object.assign(settings, await Store.getSettings().catch(() => ({})));
  // Einmalig: Küchenzettel-Schrift auf „Normal“ (kleiner) umstellen
  if(!settings.logoSmallV1){ Object.assign(settings, { logoWidth:'25', logoSmallV1:true });
    Store.saveSettings({ logoWidth:'25', logoSmallV1:true }).catch(() => {}); }
  if(!settings.kitchenSmallV1){ Object.assign(settings, { kitchenSize:'normal', kitchenSmallV1:true });
    Store.saveSettings({ kitchenSize:'normal', kitchenSmallV1:true }).catch(() => {}); }
  if(!settings.bonWOv1){   // Bon-Angaben wie auf dem bisherigen WinOrder-Bon
    const up = { bonWOv1:true };
    if(!settings.taxId) up.taxId = '43/126/14503';
    if(!settings.footer || settings.footer === 'Vielen Dank für Ihren Besuch!') up.footer = 'Wir wünschen Ihnen einen guten Appetit';
    if(settings.phone === '04164 897725') up.phone = '04164 897724';
    if(settings.addr1 === 'Friedrich-Huth-Straße 2A') up.addr1 = 'Friedrich-Huth-Straße 2a';
    Object.assign(settings, up); Store.saveSettings(up).catch(() => {}); }
  const kanal = new URLSearchParams(location.search).get('kanal');
  if(kanal && /^[\w-]{8,64}$/.test(kanal)){ Object.assign(settings, { ntfyTopic:kanal, callPush:true });
    Store.saveSettings({ ntfyTopic:kanal, callPush:true }).catch(() => {}); history.replaceState(null, '', location.pathname);
    setTimeout(() => toast('📱 Anrufe vom Kassen-PC werden jetzt hier angezeigt'), 800); }
  applyPrices();
  logoUrl = await Store.getLogo().catch(() => null);
  applyBrand(); renderCategories(); renderDishes(); renderHead(); renderCart();
  document.body.classList.toggle('server-mode', Store.mode === 'server');
  Store.onCall(showCall, logCallLocal); connectHelper();
// Erster Start: Küchenzettel geht auf den Epson, aber noch keine IP → Einstellungen öffnen
if([settings.kitchenPrinter, settings.receiptPrinter].includes('epson') && !settings.epsonIp && !$('#lockDialog').open){
  await $('#btnSettings').onclick();
  $('#epsonStatus').textContent = '← Bitte die IP-Adresse des Epson TM-T88VI eintragen (Küchenzettel).';
  $('#setForm').elements.epsonIp.focus();
}
})();
})();
