/* Anruf-Helfer für die Kasse (FRITZ!Box-Anruferkennung)
   Läuft unsichtbar auf dem Kassen-PC, verbindet sich mit dem Callmonitor der FRITZ!Box (Port 1012)
   und meldet eingehende Anrufe an die Kasse im Browser (http://127.0.0.1:8765).
   Einmalig an einem Telefon der FRITZ!Box  #96*5*  wählen, damit der Callmonitor an ist.
   Keine Kundendaten hier – die Kasse sucht den Kunden selbst. Nur Node.js nötig. */
'use strict';
const http = require('http'), net = require('net');
const PORT = +process.env.ANRUF_PORT || 8765;
let host = process.argv[2] || 'fritz.box', sock = null, timer = null, status = 'verbinde …';
const clients = new Set(), recent = [];
function send(ev, data){ const m = `event: ${ev}\ndata: ${JSON.stringify(data)}\n\n`; clients.forEach(r => r.write(m)); }
function call(number, line){ const c = { time: Date.now(), number: number || '', line: line || '' };
  recent.unshift(c); recent.length = Math.min(recent.length, 10); console.log('Anruf', number || '(unterdrückt)'); send('call', c); }
function connect(){
  clearTimeout(timer); timer = null; let buf = '';
  const s = net.connect(1012, host); sock = s; status = 'verbinde …'; s.setKeepAlive(true, 30000);
  s.on('connect', () => { status = 'verbunden mit ' + host; console.log(status); });
  s.on('data', d => { buf += d.toString('latin1'); let i;
    while((i = buf.indexOf('\n')) >= 0){ const f = buf.slice(0, i).trim().split(';'); buf = buf.slice(i + 1);
      if(f[1] === 'RING') call(f[3], f[4]); } });          // 26.12.26 18:01:02;RING;0;041645726;897725;SIP0;
  const retry = e => { if(sock !== s) return; sock = null;
    status = 'FRITZ!Box nicht erreichbar' + (e && e.code ? ` (${e.code})` : ''); timer = setTimeout(connect, 15000); };
  s.on('error', retry); s.on('close', () => retry());
}
function setHost(h){ h = String(h || '').trim(); if(!h || h === host || !/^[\w.-]+$/.test(h)) return;
  host = h; if(sock){ const s = sock; sock = null; s.destroy(); } connect(); }
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Private-Network': 'true',
               'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': '*', 'Cache-Control': 'no-store' };
http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  if(req.method === 'OPTIONS'){ res.writeHead(204, CORS); return res.end(); }
  if(u.searchParams.get('host')) setHost(u.searchParams.get('host'));
  if(u.pathname === '/events'){
    res.writeHead(200, { ...CORS, 'Content-Type': 'text/event-stream', 'Connection': 'keep-alive' });
    res.write('retry: 5000\n\n'); clients.add(res);
    const ka = setInterval(() => res.write(': ka\n\n'), 25000);
    req.on('close', () => { clearInterval(ka); clients.delete(res); }); return;
  }
  if(u.pathname === '/test'){ call(u.searchParams.get('nr') || '', 'Test'); res.writeHead(200, { ...CORS, 'Content-Type': 'application/json' }); return res.end('{"ok":true}'); }
  res.writeHead(200, { ...CORS, 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify({ ok: true, status, host, calls: recent }));
}).on('error', e => { console.log(e.code === 'EADDRINUSE' ? 'Anruf-Helfer läuft bereits.' : e.message); process.exit(0); })
  .listen(PORT, '127.0.0.1', () => { console.log(`Anruf-Helfer bereit: http://127.0.0.1:${PORT}`); connect(); });
