/* Datenablage – zwei Betriebsarten:
   • lokal  : index.html per Doppelklick geöffnet → alles im Browser dieses Geräts (localStorage)
   • Server : über server.js aufgerufen (http://<PC-IP>:8080) → PC, iPhone, Tablet teilen Bonnummern,
              Tagesliste, Kundendatei, Einstellungen und Logo. */
window.Store = (() => {
'use strict';
const LS = { get:(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}}, set:(k,v)=>localStorage.setItem(k,JSON.stringify(v)) };
const today = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset()*60000).toISOString().slice(0,10); };  // Ortszeit
let mode = 'local';

async function api(path, opt = {}){
  const r = await fetch('api/' + path, { cache:'no-store', ...opt,
    headers: opt.body && typeof opt.body === 'string' ? { 'Content-Type':'application/json' } : undefined });
  if(!r.ok) throw new Error((await r.text()) || ('Server-Fehler ' + r.status));
  const ct = r.headers.get('content-type') || '';
  return ct.includes('json') ? r.json() : r.text();
}
const post = (p, data) => api(p, { method:'POST', body: JSON.stringify(data) });

async function init(){
  if(/^https?:$/.test(location.protocol)){
    try { const p = await api('ping'); if(p && p.ok) mode = 'server'; } catch {}
  }
  if(mode === 'local' && window.Kunden && Kunden.count() === 0 && window.KUNDEN_CSV){
    try { Kunden.importText(window.KUNDEN_CSV); } catch(e) { console.warn(e); }
  }
  return mode;
}

const local = {
  getSettings: async () => LS.get('settings', {}),
  saveSettings: async s => LS.set('settings', { ...LS.get('settings', {}), ...s }),
  getLogo: async () => LS.get('logo', null),
  saveLogo: async url => url ? LS.set('logo', url) : localStorage.removeItem('logo'),
  nextNo: async () => { const s = LS.get('settings', {}); const n = +s.nextNo || 1; s.nextNo = n + 1; LS.set('settings', s); return n; },
  archive: async o => { const h = LS.get('history', {}); if(h.day !== today()){ h.day = today(); h.list = []; }
    const i = h.list.findIndex(x => x.no === o.no); if(i >= 0) h.list[i] = o; else h.list.push(o); LS.set('history', h); },
  history: async () => { const h = LS.get('history', {}); return h.day === today() ? h.list : []; },
  unarchive: async o => { const h = LS.get('history', {}); if(h.list){ h.list = h.list.filter(x => x.no !== o.no); LS.set('history', h); } },
  kSearch: async q => Kunden.search(q),
  kUpsert: async (c, total, count) => Kunden.upsert(c, total, count),
  kImport: async buf => Kunden.importBuffer(buf),
  kExport: async () => Kunden.toCSV(),
  kCount: async () => Kunden.count(),
};
const server = {
  getSettings: () => api('settings'),
  saveSettings: s => post('settings', s),
  getLogo: async () => (await api('logo')).logo || null,
  saveLogo: url => post('logo', { logo: url || null }),
  nextNo: async () => (await post('next-no', {})).no,
  archive: o => post('history', o),
  history: () => api('history?day=' + today()),
  unarchive: o => post('history-delete', { no:o.no, time:o.time }),
  kSearch: q => api('kunden/search?q=' + encodeURIComponent(q)),
  kUpsert: (c, total, count) => post('kunden/upsert', { c, total, count }),
  kImport: async buf => (await api('kunden/import', { method:'POST', body: new TextEncoder().encode(await Kunden.fileText(buf)) })).count,
  kExport: () => api('kunden/export'),
  kCount: async () => (await api('kunden/count')).count,
};
// Live-Anrufe (nur Server-Modus)
function onCall(cb, upd){
  if(mode !== 'server' || !window.EventSource) return false;
  const es = new EventSource('api/events');
  es.addEventListener('call', e => { try { cb(JSON.parse(e.data)); } catch {} });
  es.addEventListener('update', e => { try { upd && upd(JSON.parse(e.data)); } catch {} });
  return true;
}
const callStatus = () => mode === 'server' ? api('calls') : Promise.resolve({ status:'nur mit Server', calls:[] });
const callTest = number => post('call-test', { number });
const callClear = () => post('call-clear', {});
const info = () => mode === 'server' ? api('info') : Promise.resolve(null);
const findEpson = () => api('find-epson');
const impl = () => mode === 'server' ? server : local;
const S = { init, onCall, callStatus, callTest, callClear, info, findEpson, get mode(){ return mode; } };
Object.keys(local).forEach(k => S[k] = (...a) => impl()[k](...a));
// Drucker-Wahl gilt pro Gerät (PC → Star/Epson, iPhone → Epson-App), auch wenn sich alle den PC-Server teilen
const DEVICE_KEYS = ['kitchenPrinter', 'receiptPrinter', 'paper'];
S.getSettings = async () => { const s = await impl().getSettings() || {};
  if(mode === 'server'){ DEVICE_KEYS.forEach(k => delete s[k]); Object.assign(s, LS.get('deviceSettings', {})); } return s; };
S.saveSettings = async s => { if(mode !== 'server') return local.saveSettings(s);
  const dev = LS.get('deviceSettings', {}), rest = Object.assign({}, s);
  DEVICE_KEYS.forEach(k => { if(k in rest){ dev[k] = rest[k]; delete rest[k]; } });
  LS.set('deviceSettings', dev); return server.saveSettings(rest); };
return S;
})();
