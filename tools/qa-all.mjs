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
const testInteractions = p => ['/', '/data/sql'].includes(p) || p.startsWith('/ui-ux/');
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
    } else if (location.pathname.startsWith('/ui-ux/')) {
      const cards = [...document.querySelectorAll('.ux-try')];
      check(cards.length, 'missing interactive cards');
      if (location.pathname === '/ui-ux/') {
        const name = one('.ux-location strong').textContent;
        one('.ux-photo > button:last-of-type').click();
        check(one('.ux-location strong').textContent !== name, 'carousel did not advance');
        const heart = one('.ux-location button');
        heart.click();
        check(heart.ariaPressed === 'true', 'toggle did not update');
        one('.ux-toast button').click();
        check(heart.ariaPressed === 'false', 'undo did not restore like');
        const names = [...document.querySelectorAll('.ux-names button')];
        check(one('.ux-lesson b').textContent === 'Toast' && names[2].ariaPressed === 'true', 'used part was not named');
        names[3].click();
        check(one('.ux-post .ux-panel > .ux-tag')?.textContent === 'Bottom sheet', 'name did not show its part');
        names[0].click();
        check(!one('.ux-post .ux-panel') && one('.ux-photo > .ux-tag') && names.filter(b => b.classList.contains('ux-found')).length === 4, 'name progress');
        check(cards.length === document.querySelectorAll('#confusing .fig').length, 'incomplete comparisons');
      }
      for (const button of cards) {
        const id = button.closest('figure').id;
        button.click();
        const preview = one('.zoom[open] .ux-preview');
        check(preview?.dataset.demo === id && preview.offsetWidth, 'missing preview ' + id);
        for (const tab of preview.querySelectorAll('.ux-example:has(> .ux-compare) > .ux-segments button')) {
          tab.click();
          check(preview.querySelector('.ux-compare .ux-example')?.childElementCount, 'empty comparison ' + id);
        }
        check(preview.scrollWidth <= preview.clientWidth + 1, 'preview overflow ' + id);
        if (id === 'toast') {
          check(preview.querySelector('.ux-cue'), 'missing cue');
          preview.querySelector('.ux-cue').click();
          check(preview.querySelector('.ux-toast > .ux-tag')?.textContent === 'Toast', 'missing name tag');
        }
        if (id === 'switch') check(preview.querySelector('.ux-subject'), 'missing subject ring');
        if (id === 'slider') {
          const slider = preview.querySelector('input');
          slider.value = 30;
          slider.dispatchEvent(new Event('input'));
          slider.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));
          check(location.hash === '#slider' && preview.querySelector('output').value.startsWith('30'), 'range input');
          one('.ux-tools .ux-reset').click();
          check(preview.querySelector('input').value === '20', 'reset example');
        }
        one('.ux-tools button:nth-child(2)').click();
        check(!preview.offsetWidth && one('.zoom .stage').offsetWidth, 'drawing mode ' + id);
      }
      one('.zoom').close();
      if (one('.ux-filter')) {
        one('.ux-filter').click();
        await new Promise(resolve => setTimeout(resolve, 220));
        const visible = [...document.querySelectorAll('main .fig')].filter(f => f.offsetWidth);
        check(visible.length === cards.length && visible.every(f => f.querySelector('.ux-try')), 'interactive filter');
      }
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
      const open = one('#table .fig-open');
      check(one('#table').tabIndex === -1 && open.getAttribute('aria-label') === 'Table 크게 보기', 'card open button');
      open.focus(); open.click();
      check(one('.zoom[open]') && location.hash === '#table', 'open button opens zoom');
      one('.zoom').close();
      check(document.activeElement === open, 'focus returns to the card');
      await new Promise(UXCS.ensureIndex);
      one('.library').click();
      check(one('#result-0')?.hash === '#table', 'saved list');
    }
    return 'ok';
  } catch (e) { return String(e); }
}
const run = ([p, m]) => new Promise(ok => execFile('node', [join(here, 'qa.mjs'), p, ...m,
  ...(testInteractions(p) ? ['--eval', '(' + interactions + ')()'] : [])], { maxBuffer: 1 << 24 }, (e, out) => {
  let r; try { r = JSON.parse(out); } catch { r = { errors: [String(e || out)] }; }
  const bad = ['overflow', 'noSubject', 'noOpenButton', 'duplicateIds', 'meta', 'errors'].filter(k => r[k]?.length).map(k => `${k}: ${r[k].join(', ')}`);
  if (testInteractions(p) && r.evalResult !== 'ok') bad.push(r.evalResult || 'interaction checks failed');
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
