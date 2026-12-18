// Run tools/qa.mjs on every page (light, dark, 390px mobile) and fail on any problem.
// Usage: node tools/qa-all.mjs [/topic-prefix]      e.g. node tools/qa-all.mjs /dev
import { execFile } from 'node:child_process';
import { readdirSync, statSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(here, '../public');
const only = process.argv[2] || '';
const walk = d => readdirSync(d).flatMap(n => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
const pages = walk(ROOT).filter(f => f.endsWith('.html') && !/\/(404|_[^/]*)\.html$/.test(f))
  .map(f => '/' + f.slice(ROOT.length + 1).replace(/index\.html$/, '').replace(/\.html$/, ''))
  .filter(p => p.startsWith(only)).sort();
const modes = [[], ['--dark'], ['--width', '390']];
const jobs = pages.flatMap(p => modes.map(m => [p, m]));
// Runs inside the same disposable Chrome profiles as the visual checks.
async function interactions() {
  const one = sel => document.querySelector(sel);
  const check = (ok, message) => { if (!ok) throw Error(message); };
  try {
    if (location.pathname === '/') {
      one('#contentsBtn').click();
      check(document.querySelectorAll('#contents a').length === UXCS.pages.length - UXCS.site.length - 1, 'incomplete contents');
      await new Promise(UXCS.ensureIndex);
      one('.examples button').click();
      check(one('#result-0')?.hash === '#bottom-sheet', 'descriptive search');
      one('#palette').close();
      one('#comparisons').click();
      check(one('#result-0')?.hash.startsWith('#vs-'), 'comparisons');
    } else if (location.pathname === '/data/sql') {
      const q = one('#q');
      q.value = 'relation';
      q.dispatchEvent(new KeyboardEvent('keydown', {key:'Enter'}));
      check(one('.zoom[open]') && location.hash === '#table', 'enter before debounce');
      check(!one('#table tr.is-hidden'), 'search filtered a diagram');
      check(one('.zoom .art').clientWidth === one('#table .art').clientWidth, 'zoom lost artboard width');
      one('.zoom .save-card').click();
      one('.zoom').close();
      check(one('#table .save-card').getAttribute('aria-pressed') === 'true', 'save from zoom');
      one('#clearSearch').click();
      check(!one('#subnav .is-hidden') && !location.search.includes('q='), 'clear search');
      await new Promise(UXCS.ensureIndex);
      one('.library').click();
      check(one('#result-0')?.hash === '#table', 'saved list');
    }
    return 'ok';
  } catch (e) { return String(e); }
}
const run = ([p, m]) => new Promise(ok => execFile('node', [join(here, 'qa.mjs'), p, ...m,
  ...(['/', '/data/sql'].includes(p) ? ['--eval', '(' + interactions + ')()'] : [])], { maxBuffer: 1 << 24 }, (e, out) => {
  let r; try { r = JSON.parse(out); } catch { r = { errors: [String(e || out)] }; }
  const bad = ['overflow', 'noSubject', 'duplicateIds', 'errors'].filter(k => r[k]?.length).map(k => `${k}: ${r[k].join(', ')}`);
  if (['/', '/data/sql'].includes(p) && r.evalResult !== 'ok') bad.push(r.evalResult || 'interaction checks failed');
  if (r.missingId) bad.push(`missingId: ${r.missingId}`);
  if (r.docOverflowX) bad.push('docOverflowX');
  ok({ p, m: m.join(' ') || 'light', figs: r.figs, bad });
}));
const results = []; let i = 0;
await Promise.all(Array.from({ length: 4 }, async () => { while (i < jobs.length) results.push(await run(jobs[i++])); }));
results.sort((a, b) => a.p.localeCompare(b.p) || a.m.localeCompare(b.m));
let fail = 0;
for (const r of results) { if (r.bad.length) { fail++; console.log(`✗ ${r.p} [${r.m}] ${r.bad.join(' | ')}`); } }
const figs = results.filter(r => r.m === 'light').reduce((n, r) => n + (r.figs || 0), 0);
console.log(`${pages.length} pages × ${modes.length} modes, ${figs} figures — ${fail ? fail + ' problem(s)' : 'all clean'}`);
process.exit(fail ? 1 : 0);
