// Minimal CDP driver: no npm deps. Launches chromium, evaluates JS in the page.
const { spawn } = require('child_process');
const http = require('http');

const PORT = 9333;
const proc = spawn('chromium', [
  '--headless', '--no-sandbox', '--disable-gpu',
  `--remote-debugging-port=${PORT}`,
  '--user-data-dir=/tmp/cdp-profile',
  'about:blank'
], { stdio: 'ignore' });

const get = (path) => new Promise((res, rej) => {
  http.get({ host: '127.0.0.1', port: PORT, path }, r => {
    let d = ''; r.on('data', c => d += c); r.on('end', () => res(d));
  }).on('error', rej);
});

async function waitReady() {
  for (let i = 0; i < 60; i++) {
    try { const j = JSON.parse(await get('/json/version')); return j; }
    catch { await new Promise(r => setTimeout(r, 250)); }
  }
  throw new Error('chromium never came up');
}

(async () => {
  const ver = await waitReady();
  const wsUrl = ver.webSocketDebuggerUrl;

  // Use the WebSocket the DevTools exposes. Node 24 has a global WebSocket.
  const targets = JSON.parse(await get('/json/list'));
  const page = targets.find(t => t.type === 'page');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  let id = 0; const pending = new Map();
  const send = (method, params = {}) => new Promise((res, rej) => {
    const mid = ++id; pending.set(mid, { res, rej });
    ws.send(JSON.stringify({ id: mid, method, params }));
  });
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) {
      const p = pending.get(m.id); pending.delete(m.id);
      m.error ? p.rej(new Error(JSON.stringify(m.error))) : p.res(m.result);
    }
  };
  await new Promise(r => ws.onopen = r);

  const evalJs = async (expr) => {
    const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || 'eval error');
    return r.result.value;
  };

  await send('Page.enable');
  const url = process.argv[2];
  await send('Page.navigate', { url });
  await new Promise(r => setTimeout(r, 1500));

  const script = require('fs').readFileSync(process.argv[3], 'utf8');
  const out = await evalJs(script);
  console.log(JSON.stringify(out, null, 2));

  ws.close(); proc.kill();
  process.exit(0);
})().catch(e => { console.error('FAIL', e.message); proc.kill(); process.exit(1); });
