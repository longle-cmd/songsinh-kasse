/* Anruf-Helfer für die Kasse (FRITZ!Box-Anruferkennung)
   Läuft unsichtbar auf dem Kassen-PC, verbindet sich mit dem Callmonitor der FRITZ!Box (Port 1012)
   und meldet eingehende Anrufe an die Kasse im Browser (http://127.0.0.1:8765).
   Einmalig an einem Telefon der FRITZ!Box  #96*5*  wählen, damit der Callmonitor an ist.
   Keine Kundendaten hier – die Kasse sucht den Kunden selbst. Nur Node.js nötig. */
'use strict';
const http = require('http'), https = require('https'), net = require('net'), fs = require('fs'), path = require('path');
const CFG = path.join(__dirname, 'anrufe-config.json');
const LOG = path.join(__dirname, 'anrufe-log.json');
const PORT = +process.env.ANRUF_PORT || 8765;
let cfg = {}; try { cfg = JSON.parse(fs.readFileSync(CFG, 'utf8')); } catch {}
let host = process.argv[2] || cfg.host || 'fritz.box', sock = null, timer = null, status = 'verbinde …';
const saveCfg = () => { try { fs.writeFileSync(CFG, JSON.stringify({ host, ntfy: cfg.ntfy || '' })); } catch {} };
// Weiterleitung ans iPhone über ntfy.sh: nur Rufnummer + Uhrzeit, keine Namen/Adressen
function push(c){
  if(!cfg.ntfy) return;
  const body = 'Anruf: ' + (c.number || 'unterdrückt');
  const r = https.request({ host: 'ntfy.sh', path: '/' + encodeURIComponent(cfg.ntfy), method: 'POST', timeout: 8000,
    headers: { 'Title': 'Kasse', 'Tags': 'telephone_receiver', 'Priority': 'high', 'Content-Type': 'text/plain; charset=utf-8' } },
    res => { res.resume(); if(res.statusCode >= 300) console.log('ntfy:', res.statusCode); });
  r.on('error', e => console.log('ntfy:', e.message)); r.on('timeout', () => r.destroy()); r.end(body);
}
const clients = new Set(), byConn = {};
let log = []; try { log = JSON.parse(fs.readFileSync(LOG, 'utf8')); } catch {}
setInterval(() => saveLog(), 3600e3);   // Anrufe älter als ein Tag stündlich löschen
function saveLog(){ const cut = Date.now() - 864e5; log = log.filter(c => c.time > cut).slice(0, 3000);
  try { fs.writeFileSync(LOG + '.tmp', JSON.stringify(log)); fs.renameSync(LOG + '.tmp', LOG); } catch(e) { console.log('Log:', e.message); } }
function send(ev, data){ const m = `event: ${ev}\ndata: ${JSON.stringify(data)}\n\n`; clients.forEach(r => r.write(m)); }
function call(number, line, conn){ const c = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), time: Date.now(),
    number: number || '', line: line || '', answered: false, dur: 0, done: false };
  if(conn != null) byConn[conn] = c;
  log.unshift(c); saveLog(); console.log('Anruf', number || '(unterdrückt)'); send('call', c); push(c); }
function upd(conn, fn){ const c = byConn[conn]; if(!c) return; fn(c); saveLog(); send('update', c); }
function connect(){
  clearTimeout(timer); timer = null; let buf = '';
  const s = net.connect(1012, host); sock = s; status = 'verbinde …'; s.setKeepAlive(true, 30000);
  s.on('connect', () => { status = 'verbunden mit ' + host; console.log(status); });
  s.on('data', d => { buf += d.toString('latin1'); let i;
    while((i = buf.indexOf('\n')) >= 0){ const f = buf.slice(0, i).trim().split(';'); buf = buf.slice(i + 1);
      if(f[1] === 'RING') call(f[3], f[4], f[2]);           // 26.12.26 18:01:02;RING;0;041645726;897724;SIP0;
      if(f[1] === 'CONNECT') upd(f[2], c => { c.answered = true; c.ext = f[3]; });          // …;CONNECT;0;10;041645726;
      if(f[1] === 'DISCONNECT') upd(f[2], c => { c.dur = +f[3] || 0; c.done = true; delete byConn[f[2]]; });   // …;DISCONNECT;0;95;
    } });
  const retry = e => { if(sock !== s) return; sock = null;
    status = 'FRITZ!Box nicht erreichbar' + (e && e.code ? ` (${e.code})` : ''); timer = setTimeout(connect, 15000); };
  s.on('error', retry); s.on('close', () => retry());
}
function setHost(h){ h = String(h || '').trim(); if(!h || h === host || !/^[\w.-]+$/.test(h)) return;
  host = h; saveCfg(); if(sock){ const s = sock; sock = null; s.destroy(); } connect(); }
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Private-Network': 'true',
               'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': '*', 'Cache-Control': 'no-store' };
http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  if(req.method === 'OPTIONS'){ res.writeHead(204, CORS); return res.end(); }
  if(u.searchParams.get('host')) setHost(u.searchParams.get('host'));
  if(u.searchParams.has('ntfy')){ const t = u.searchParams.get('ntfy'); const v = /^[\w-]{8,64}$/.test(t) ? t : '';
    if(v !== (cfg.ntfy || '')){ cfg.ntfy = v; saveCfg(); console.log(v ? 'Weiterleitung ans iPhone an' : 'Weiterleitung ans iPhone aus'); } }
  if(u.pathname === '/events'){
    res.writeHead(200, { ...CORS, 'Content-Type': 'text/event-stream', 'Connection': 'keep-alive' });
    res.write('retry: 5000\n\n'); clients.add(res);
    const ka = setInterval(() => res.write(': ka\n\n'), 25000);
    req.on('close', () => { clearInterval(ka); clients.delete(res); }); return;
  }
  if(u.pathname === '/clear'){ log = []; saveLog(); res.writeHead(200, { ...CORS, 'Content-Type': 'application/json' }); return res.end('{"ok":true}'); }
  if(u.pathname === '/test'){ call(u.searchParams.get('nr') || '', 'Test'); res.writeHead(200, { ...CORS, 'Content-Type': 'application/json' }); return res.end('{"ok":true}'); }
  res.writeHead(200, { ...CORS, 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify({ ok: true, status: status + (cfg.ntfy ? ' · Weiterleitung ans iPhone an' : ''), host, calls: u.pathname === '/log' ? log : log.slice(0, 10) }));
}).on('error', e => { console.log(e.code === 'EADDRINUSE' ? 'Anruf-Helfer läuft bereits.' : e.message); process.exit(0); })
  .listen(PORT, '127.0.0.1', () => { console.log(`Anruf-Helfer bereit: http://127.0.0.1:${PORT}`); connect(); });
