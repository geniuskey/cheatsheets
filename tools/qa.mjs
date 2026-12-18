// Visual QA with headless Chrome over the DevTools protocol (no dependencies; Node 22+).
// Usage:
//   node tools/qa.mjs </topic/page | public/topic/page.html> [--shot out.png] [--width 1400] [--height 1600] [--full]
//                     [--dark] [--clip "#section-id"] [--eval "js expression"] [--scale 1]
// Pages are served from public/ by tools/serve.mjs (same URL rules as production).
// Prints a JSON report: figure count, figures whose drawing overflows its artboard,
// figures without a highlighted subject (.hl/.hl-f/.hl-s/.hl-t/.sub), figures without a keyboard open button,
// title/description/canonical problems (meta), JS errors. Set CHROME_PATH to use a specific browser.
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { resolve, join, relative } from 'node:path';
import { serve, ROOT } from './serve.mjs';
import { tmpdir } from 'node:os';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? (args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true) : d; };
const page = args.find((a, i) => !a.startsWith('--') && (i === 0 || !args[i - 1].startsWith('--') || ['full', 'dark'].includes(args[i - 1].slice(2))));
if (!page) { console.error('usage: node tools/qa.mjs /ui-ux/components [--shot out.png] ...'); process.exit(2); }
// accept a URL path (/ui-ux/components) or a file (public/ui-ux/components.html)
let path = page.startsWith('/') && !page.startsWith(ROOT + '/') ? page : '/' + relative(ROOT, resolve(page)).replace(/\\/g, '/');
path = path.replace(/index\.html$/, '').replace(/\.html$/, '');
const W = +opt('width', 1400), H = +opt('height', 1600), full = !!opt('full', false);
const shot = opt('shot', null), clip = opt('clip', null), evalJs = opt('eval', null), scale = +opt('scale', 1);
const server = await serve(0);
let url = `http://127.0.0.1:${server.address().port}` + path.replace(/(#.*)?$/, (opt('dark', false) ? '?theme=dark' : '') + '$1');

// CHROME_PATH picks a browser explicitly; otherwise the usual install locations are tried.
const CHROME = [process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
].find(p => p && existsSync(p));
if (!CHROME) { console.error('qa: Chrome or Chromium not found. Install it or set CHROME_PATH to its executable.'); server.close(); process.exit(2); }
const base = process.env.QA_TMP || process.env.TMPDIR || tmpdir();
const profile = mkdtempSync(join(base, 'qa-chrome-'));
// CI runners (e.g. Ubuntu 24.04) block the user namespaces Chrome's sandbox needs; the pages under test are our own.
const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check',
  ...(process.env.CI ? ['--no-sandbox'] : []),
  '--remote-debugging-port=0', '--user-data-dir=' + profile, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
chrome.once('exit', () => rmSync(profile, { recursive: true, force: true, maxRetries: 3 }));
const wsUrl = await new Promise((res, rej) => {
  let buf = ''; const t = setTimeout(() => rej(new Error('chrome did not start: ' + buf.trim().split('\n').slice(-3).join(' | '))), 15000);
  chrome.once('error', e => { clearTimeout(t); rej(new Error(`could not run ${CHROME}: ${e.message}`)); });
  chrome.stderr.on('data', d => { buf += d; const m = buf.match(/DevTools listening on (ws:\/\/\S+)/); if (m) { clearTimeout(t); res(m[1]); } });
});
const ws = new WebSocket(wsUrl);
await new Promise(r => ws.addEventListener('open', r, { once: true }));
let id = 0; const pending = new Map(); const listeners = [];
ws.addEventListener('message', ev => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); }
  else listeners.forEach(f => f(m));
});
const send = (method, params = {}, sessionId) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params, sessionId })); });
const sleep = ms => new Promise(r => setTimeout(r, ms));

const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
const { sessionId: s } = await send('Target.attachToTarget', { targetId, flatten: true });
// QA visits are not real visits: keep them out of the analytics property.
const ANALYTICS = /googletagmanager\.com|google-analytics\.com/;
const errors = [];
listeners.push(m => {
  if (m.sessionId !== s) return;
  if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
  if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(m.params.args.map(a => a.value ?? a.description).join(' '));
  if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error' && !/favicon/.test(m.params.entry.url || '') && !ANALYTICS.test(m.params.entry.url || '')) errors.push(m.params.entry.text + ' ' + (m.params.entry.url || ''));
});
await send('Runtime.enable', {}, s); await send('Page.enable', {}, s); await send('Log.enable', {}, s);
await send('Network.enable', {}, s);
await send('Network.setBlockedURLs', { urls: ['*googletagmanager.com*', '*google-analytics.com*'] }, s);
await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: scale, mobile: W < 600 }, s);
const loaded = new Promise(r => listeners.push(m => { if (m.sessionId === s && m.method === 'Page.loadEventFired') r(); }));
await send('Page.navigate', { url }, s);
let timeout;
await Promise.race([loaded, new Promise(r => { timeout = setTimeout(r, 10000); })]);
clearTimeout(timeout);
await sleep(900);
const ev = async (expr) => (await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }, s)).result?.value;

const report = await ev(`(() => {
  const ids = Array.from(document.querySelectorAll('[id]'), el => el.id);
  const duplicateIds = ids.filter((id, i) => ids.indexOf(id) !== i);
  const out = { figs: 0, overflow: [], noSubject: [], noOpenButton: [], missingId: 0, duplicateIds };
  document.querySelectorAll('.fig').forEach(f => {
    out.figs++; if (!f.id) out.missingId++;
    const art = f.querySelector('.art') || f.querySelector('.stage');
    if (art) {
      const ar = art.getBoundingClientRect(); let bad = art.scrollWidth > art.clientWidth + 1 || art.scrollHeight > art.clientHeight + 1;
      if (!bad) for (const el of art.querySelectorAll('*')) { const r = el.getBoundingClientRect(); if (r.width && (r.right > ar.right + 2 || r.left < ar.left - 2 || r.bottom > ar.bottom + 2 || r.top < ar.top - 2)) { bad = true; break; } }
      if (bad) out.overflow.push(f.id || '(no id)');
      if (f.querySelector('figcaption h3') && !f.querySelector('.fig-open[aria-label]')) out.noOpenButton.push(f.id);
      if (!f.hasAttribute('data-nosub') && !art.querySelector('.hl,.hl-f,.hl-s,.hl-t,.sub,.ss,.vlabel,.cl.on')) out.noSubject.push(f.id);
    }
  });
  out.docOverflowX = Math.max(document.documentElement.scrollWidth, innerWidth) > ${W} + 1; // mobile viewports silently widen to fit overflowing content
  // Search snippets: a title Google shows whole, a description that adds to it, and links that name this page.
  const meta = [], title = document.title, desc = document.querySelector('meta[name="description"]')?.content || '';
  if (title.length > 60) meta.push('title is ' + title.length + ' chars (max 60)');
  if (desc.length < 50 || desc.length > 160) meta.push('description is ' + desc.length + ' chars (50–160)');
  if (desc && title.includes(desc)) meta.push('description repeats the title');
  for (const [sel, attr] of [['link[rel="canonical"]', 'href'], ['meta[property="og:url"]', 'content']]) {
    const v = document.querySelector(sel)?.getAttribute(attr);
    if (!v || new URL(v).pathname !== location.pathname) meta.push(sel + ' is ' + v);
  }
  out.meta = meta;
  return out;
})()`);
if (evalJs) { report.evalResult = await ev(evalJs); await sleep(600); }

if (shot) {
  let params = { format: 'png' };
  if (clip) {
    const r = await ev(`(() => { const e = document.querySelector(${JSON.stringify(clip)}); if (!e) return null; e.scrollIntoView(); const b = e.getBoundingClientRect(); return { x: b.left + scrollX, y: b.top + scrollY, width: b.width, height: Math.min(b.height, 8000) }; })()`);
    if (r) { params.clip = { ...r, scale: 1 }; params.captureBeyondViewport = true; }
  } else if (full) {
    const h = await ev('document.documentElement.scrollHeight');
    params.clip = { x: 0, y: 0, width: W, height: Math.min(h, 14000), scale: 1 }; params.captureBeyondViewport = true;
  }
  const { data } = await send('Page.captureScreenshot', params, s);
  writeFileSync(shot, Buffer.from(data, 'base64'));
  report.shot = shot;
}
report.errors = errors;
console.log(JSON.stringify(report, null, 1));
ws.close(); chrome.kill('SIGTERM'); server.close();
setTimeout(() => process.exit(0), 2000).unref();
