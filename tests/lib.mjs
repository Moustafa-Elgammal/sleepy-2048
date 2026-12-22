// Shared helpers for the tests: a static server, headless Chrome over the DevTools protocol, and a tiny reporter.
// Only Node built-ins (Node 22+ for the global WebSocket). Each test file is a plain script: `node tests/<name>.test.mjs`
// runs it on its own against dist/ (build first), and `npm test` builds and runs them all.
import { createServer } from 'node:http';
import { spawn, execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { existsSync, mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, extname, normalize, basename } from 'node:path';
import { tmpdir } from 'node:os';

export const root = new URL('..', import.meta.url).pathname;
export const dist = process.env.DIST || join(root, 'dist');
// screenshots go here (ignored by git; CI keeps them when a test fails)
export const shots = process.env.TEST_OUT || join(root, 'test-results');
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// in-page code that waits, for ev(): await p.ev(wait(300))
export const wait = (ms) => `new Promise(r=>setTimeout(r,${ms}))`;

// polls f until it returns something truthy (errors count as "not yet")
export async function until(f, what, ms = 20000) {
  const end = Date.now() + ms; let last;
  while (Date.now() < end) { try { const v = await f(); if (v) return v; } catch (e) { last = e; } await sleep(40); }
  throw Error(`timed out waiting for ${what}${last ? ` (${last.message})` : ''}`);
}

// prints PASS/FAIL lines and sets the exit code; done() prints the summary
export function reporter() {
  let pass = 0, fail = 0;
  return {
    ok(name, cond, extra = '') { cond ? pass++ : fail++; console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${!cond && extra !== '' ? ` (${extra})` : ''}`); },
    done() { console.log(`${pass} passed, ${fail} failed`); process.exitCode = fail ? 1 : 0; },
  };
}

const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.mp3': 'audio/mpeg', '.webmanifest': 'application/manifest+json', '.json': 'application/json' };

// serves a folder on a free port. prefix puts the site under a path (like /sleepy-2048/ on GitHub Pages).
// setDir switches the folder (to serve a new version); close stops it (to test offline play).
export async function serve(dir = dist, { prefix = '', cache = 'no-cache' } = {}) {
  if (!existsSync(join(dir, 'index.html'))) throw Error(`${dir} has no index.html: run npm run build first`);
  const sockets = new Set();
  const srv = createServer(async (req, res) => {
    let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (prefix) { if (!path.startsWith(prefix + '/')) { res.writeHead(404).end(); return; } path = path.slice(prefix.length); }
    if (path.endsWith('/')) path += 'index.html';
    const file = normalize(join(dir, path));
    if (!file.startsWith(normalize(dir))) { res.writeHead(403).end(); return; }
    try { res.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream', 'Cache-Control': cache }).end(await readFile(file)); }
    catch { res.writeHead(404).end('Not found'); }
  });
  srv.on('connection', (s) => { sockets.add(s); s.on('close', () => sockets.delete(s)); });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  return {
    url: `http://localhost:${srv.address().port}${prefix}/`,
    setDir(d) { dir = d; },
    close: () => new Promise((r) => { for (const s of sockets) s.destroy(); srv.close(r); }),
  };
}

// a copy of dist/ in a temporary folder, to change without touching the real build
export function copyDist(name) {
  const d = mkdtempSync(join(tmpdir(), `sleepy-${name}-`));
  execFileSync('cp', ['-R', dist + '/.', d]);
  return d;
}

export function findChrome() {
  const env = process.env.CHROME_PATH;
  if (env) return env;
  const mac = ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium'];
  for (const p of mac) if (existsSync(p)) return p;
  for (const n of ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser']) {
    try { return execFileSync('which', [n], { encoding: 'utf8' }).trim(); } catch {}
  }
  throw Error('Chrome not found. Install Google Chrome or set CHROME_PATH to its program file.');
}

// stops the page from registering the service worker (most tests want a plain page)
// closes the "Who's playing?" window as soon as the game opens it, so a test starts at the game like a returning grown-up
export const SKIP_WHO = "new MutationObserver(()=>{const d=document.getElementById('who');if(d&&d.open)d.close()}).observe(document,{subtree:true,attributes:true,attributeFilter:['open']})";
export const NO_SW = "Object.defineProperty(Navigator.prototype,'serviceWorker',{get:()=>({register:()=>new Promise(()=>{}),addEventListener(){}})})";
// stops Chrome's own install prompt, so the game's install window can be tested
export const NO_INSTALL_PROMPT = "addEventListener('beforeinstallprompt',e=>e.stopImmediatePropagation(),true);";

const KEYS = { Tab: ['Tab', 9], Enter: ['Enter', 13, '\r'], Escape: ['Escape', 27], ' ': ['Space', 32, ' '], PageDown: ['PageDown', 34], PageUp: ['PageUp', 33],
  ArrowLeft: ['ArrowLeft', 37], ArrowRight: ['ArrowRight', 39], ArrowDown: ['ArrowDown', 40], ArrowUp: ['ArrowUp', 38],
  w: ['KeyW', 87, 'w'], a: ['KeyA', 65, 'a'], s: ['KeyS', 83, 's'], d: ['KeyD', 68, 'd'] };

// starts headless Chrome with a fresh profile on a free port. Always call close() (in finally).
export async function chrome() {
  const profile = mkdtempSync(join(tmpdir(), 'sleepy-chrome-'));
  const args = ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check',
    '--mute-audio', '--autoplay-policy=no-user-gesture-required', '--disable-background-timer-throttling', '--disable-renderer-backgrounding',
    '--disable-crash-reporter', '--disable-breakpad'];
  // CI machines (and root in containers) can't use Chrome's sandbox
  if (process.env.CI || process.getuid?.() === 0) args.push('--no-sandbox');
  const proc = spawn(findChrome(), [...args, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'], detached: process.platform !== 'win32' });
  // Chrome runs in its own process group, so its helpers (like the crash reporter, which outlives a killed Chrome and
  // held the test's stderr pipe open, so the test never exited) stop with it
  const kill = () => { try { process.kill(process.platform === 'win32' ? proc.pid : -proc.pid, 'SIGKILL'); } catch { try { proc.kill('SIGKILL'); } catch {} } };
  process.once('exit', kill);
  let log = '';
  const port = await new Promise((res, rej) => {
    const t = setTimeout(() => rej(Error(`Chrome did not start:\n${log}`)), 30000);
    proc.stderr.on('data', (b) => { log += b; const m = log.match(/DevTools listening on ws:\/\/[^:]+:(\d+)\//); if (m) { clearTimeout(t); res(+m[1]); } });
    proc.on('exit', (c) => { clearTimeout(t); rej(Error(`Chrome exited (${c}):\n${log}`)); });
  });
  proc.removeAllListeners('exit');
  const http = `http://127.0.0.1:${port}`;

  // a new tab of size w x h. stub: script run before the page's own (NO_SW by default).
  // The "Who's playing?" window is closed the moment it opens (the goal stays the grown-ups'), unless who is true (tests/who.test.mjs)
  async function tab({ w = 390, h = 844, stub = NO_SW, who = false } = {}) {
    const t = await (await fetch(`${http}/json/new?about:blank`, { method: 'PUT' })).json();
    const ws = new WebSocket(t.webSocketDebuggerUrl);
    await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
    let id = 0; const pending = new Map(), errs = [], listeners = [];
    ws.onmessage = (e) => {
      const d = JSON.parse(e.data);
      if (d.method === 'Runtime.exceptionThrown') errs.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text);
      if (d.method) for (const f of listeners) f(d);
      if (pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id); }
    };
    const send = (method, params = {}) => new Promise((r) => { pending.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
    // runs code in the page (as if after a tap) and returns its value; throws on page errors
    const ev = async (expr) => {
      const r = (await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true, userGesture: true })).result;
      if (!r || r.exceptionDetails) throw Error(r?.exceptionDetails?.exception?.description || `failed: ${expr.slice(0, 80)}`);
      return r.result.value;
    };
    await send('Page.enable'); await send('Runtime.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 900 });
    if (stub) await send('Page.addScriptToEvaluateOnNewDocument', { source: stub });
    if (!who) await send('Page.addScriptToEvaluateOnNewDocument', { source: SKIP_WHO });
    const READY = "document.readyState==='complete'&&typeof spook==='function'&&!!document.querySelector('#pick button')";
    return {
      n: `${w}x${h}`, w, h, send, ev, errs,
      on: (f) => listeners.push(f),
      // opens the game (or reloads it) and waits until the picker is built
      async open(url, ready = READY) {
        await ev('window.__old=1').catch(() => {});
        await send('Page.navigate', { url });
        await until(() => ev(`!window.__old&&${ready}`), 'the page to load');
      },
      async key(k, shift = false) {
        const [code, vk, text] = KEYS[k];
        const base = { key: k, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers: shift ? 8 : 0 };
        await send('Input.dispatchKeyEvent', { type: text ? 'keyDown' : 'rawKeyDown', ...base, ...(text ? { text, unmodifiedText: text } : {}) });
        await send('Input.dispatchKeyEvent', { type: 'keyUp', ...base });
      },
      async tap(x, y) { for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 }); await sleep(150); },
      async shot(name) {
        mkdirSync(shots, { recursive: true });
        const r = await send('Page.captureScreenshot', { format: 'png' });
        writeFileSync(join(shots, `${name}.png`), Buffer.from(r.result.data, 'base64'));
      },
      close: () => ws.close(),
    };
  }
  // stops Chrome and waits until it has exited before deleting its profile (it keeps writing there while it shuts down)
  async function close() {
    process.removeListener('exit', kill);
    if (proc.exitCode === null && proc.signalCode === null) { const gone = new Promise((r) => proc.once('exit', r)); kill(); await Promise.race([gone, sleep(5000)]); }
    proc.stderr?.destroy(); proc.unref(); // and anything left behind can't keep this test running
    try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch {} // a leftover temp folder is not a test failure
  }
  return { tab, close };
}

// runs a browser test: starts a server for dist/ and Chrome, and always stops both
export async function browserTest(fn, opts) {
  const t = reporter(), srv = await serve(dist, opts), br = await chrome();
  try { await fn({ ok: t.ok, url: srv.url, tab: br.tab, srv }); }
  catch (e) { t.ok(`test ran to the end (${basename(process.argv[1])})`, false, e.stack); }
  finally { await br.close(); await srv.close(); t.done(); }
}
