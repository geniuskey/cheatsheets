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
      const cards = [...document.querySelectorAll('main .fig.ux-has-live')];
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
      // Each example works in its card, without opening anything.
      for (const card of cards) {
        const id = card.id, live = card.querySelector(':scope > .ux-inline'), area = live?.querySelector('.ux-body');
        check(live?.dataset.demo === id && area.offsetWidth && !card.querySelector(':scope > .stage').offsetWidth, 'missing example ' + id);
        for (const tab of area.querySelectorAll('.ux-example:has(> .ux-compare) > .ux-segments button')) {
          tab.click();
          check(area.querySelector('.ux-compare .ux-example')?.childElementCount, 'empty comparison ' + id);
        }
        check(area.scrollWidth <= area.clientWidth + 1, 'example overflow ' + id);
        if (id === 'toast') {
          area.querySelector('.ux-main').click();
          check(live.querySelector('.ux-toast > .ux-tag')?.textContent === 'Toast', 'missing name tag');
          check(!one('.zoom[open]'), 'example opened zoom');
        }
        if (id === 'switch') check(area.querySelector('.ux-subject'), 'missing subject ring');
        if (id === 'slider') {
          const slider = area.querySelector('input');
          slider.value = 30;
          slider.dispatchEvent(new Event('input'));
          check(area.querySelector('output').value.startsWith('30'), 'range input');
          live.querySelector('.ux-cardbar .ux-reset').click();
          check(area.querySelector('input').value === '20', 'reset example');
        }
      }
      // Clicking a card does nothing; the corner button opens the larger view, which can still show the drawing.
      const first = cards[0];
      first.querySelector('figcaption').click();
      check(!one('.zoom[open]'), 'card click opened zoom');
      first.querySelector('.fig-open').click();
      const preview = one('.zoom[open] .ux-preview');
      check(preview?.dataset.demo === first.id && preview.offsetWidth, 'missing zoom preview');
      one('.ux-tools button:nth-child(2)').click();
      check(!preview.offsetWidth && one('.zoom .stage').offsetWidth, 'drawing mode');
      one('.zoom').close();
      if (one('.ux-filter')) {
        one('.ux-filter').click();
        await new Promise(resolve => setTimeout(resolve, 220));
        const visible = [...document.querySelectorAll('main .fig')].filter(f => f.offsetWidth);
        check(visible.length === cards.length && visible.every(f => f.classList.contains('ux-has-live')), 'interactive filter');
      }
    } else if (location.pathname === '/data/sql') {
      const q = one('#q');
      q.value = 'relation';
      q.dispatchEvent(new KeyboardEvent('keydown', {key:'Enter'}));
      check(!one('.zoom[open]') && one('#table').classList.contains('flash'), 'enter before debounce');
      check(!one('#table tr.is-hidden'), 'search filtered a diagram');
      one('#table .fig-open').click();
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
