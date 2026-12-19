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
const testInteractions = p => p.endsWith('/') || p === '/data/sql' || p.startsWith('/ui-ux/');
// Runs inside the same disposable Chrome profiles as the visual checks.
async function interactions() {
  const one = sel => document.querySelector(sel);
  const check = (ok, message) => { if (!ok) throw Error(message); };
  try {
    const expected = {
      '/': ['bottom-sheet', 'revert', 'token'],
      '/ui-ux/': ['bottom-sheet', 'toast', 'skeleton', 'style-glassmorphism'],
      '/dev/': ['revert', 'port-in-use', 'problems', 'network-panel'],
      '/ai/': ['context-window', 'hallucination', 'permission-prompt', 'doom-loop'],
      '/data/': ['anti-join', 'mojibake', 'phone-pattern', 'stack'],
      '/web/': ['query-string', 's401', 'custom-domain', 'cls']
    }[location.pathname];
    if (expected) {
      await new Promise(UXCS.ensureIndex);
      const buttons = document.querySelectorAll('[data-open-palette]:not([data-open-palette=""])');
      check(buttons.length === expected.length, 'example count');
      buttons.forEach((btn, i) => {
        btn.click();
        check(one('#result-0')?.hash === '#' + expected[i], 'example ' + btn.textContent);
        const input = one('#paletteInput');
        input.value = btn.textContent.trim();
        input.dispatchEvent(new Event('input'));
        check(one('#result-0')?.hash === '#' + expected[i], 'typed example ' + input.value);
        one('#palette').close();
      });
    }
    if (location.pathname === '/') {
      one('#contentsBtn').click();
      check(document.querySelectorAll('#contents a').length === UXCS.pages.length - UXCS.site.length - 1, 'incomplete contents');
      one('.examples button').click();
      check(one('#result-0')?.hash === '#bottom-sheet', 'descriptive search');
      for (let i = 0; i < 30 && !one('#result-0 .preview')?.shadowRoot; i++) await new Promise(r => setTimeout(r, 100));
      check(one('#result-0 .preview')?.shadowRoot?.querySelector('.art')?.offsetWidth, 'cross-page preview');
      const input = one('#paletteInput');
      for (const [query, target] of [
        ['AI가 자꾸 같은 실수', '/ai/workflow#doom-loop'],
        ['AI가 고쳤다는데 그대로', '/ai/workflow#false-success'],
        ['버튼 색만 바꿔', '/ai/workflow#scope-creep'],
        ['코드 되돌리기', '/ai/workflow#rollback'],
        ['배포했는데 안 바뀜', '/web/deploy#cache-purge'],
        ['상단 고정', '/ui-ux/components#sticky-header'],
        ['결제가 두 번 됐어요', '/web/architecture#idempotency-key'],
        ['폰에서 옆으로 밀려요', '/ui-ux/code#bug-100vw'],
        // Everyday descriptions: particles, filler words and synonyms (깃 → git, 동그라미 → 원형).
        ['아래에서 올라오는 창 이름이 뭐야', '/ui-ux/components#bottom-sheet'],
        ['글자가 깨져요', '/data/formats#mojibake'],
        ['깃 커밋 취소하고 싶어', '/dev/git#revert'],
        ['켜고 끄는 스위치', '/ui-ux/components#switch'],
        ['숫자 빨간 동그라미', '/ui-ux/components#notification-badge'],
        ['마우스 올리면 나오는 설명', '/ui-ux/components#tooltip']
      ]) {
        input.value = query;
        input.dispatchEvent(new Event('input'));
        check(one('#result-0')?.getAttribute('href') === target, 'first result for ' + query);
      }
      one('#palette').close();
      one('#comparisons').click();
      check(one('#result-0')?.hash.startsWith('#vs-'), 'comparisons');
    } else if (location.pathname.startsWith('/ui-ux/')) {
      const cards = [...document.querySelectorAll('main .fig.ux-has-live')];
      check(cards.length || location.pathname === '/ui-ux/prompts', 'missing interactive cards');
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
      // Each example is the card's own drawing, working in place with no hint or reset strip.
      const press = el => el.dispatchEvent(new MouseEvent('click', {bubbles: true}));
      const key = (el, k) => el.dispatchEvent(new KeyboardEvent('keydown', {key: k, bubbles: true}));
      const byId = id => cards.find(c => c.id === id);
      // A touched card goes back to its drawing once it leaves the screen.
      // Headless Chrome reports visibility changes up to ~150 ms late.
      const frames = (ms = 150) => new Promise(r => setTimeout(r, ms));
      if (location.pathname === '/ui-ux/components') {
        const f = one('#bottom-sheet');
        check(f.querySelector('.copy-name') && f.querySelector('.copy-say'), 'missing inline copy actions');
        check(cards.every(card => !card.querySelector('.stage.ux-live[aria-hidden=true]')), 'hidden interactive example');
        f.scrollIntoView({behavior: 'instant'});
        const start = f.getBoundingClientRect().top;
        for (const view of ['full', 'names']) {
          one('[data-view=' + view + ']').click();
          await frames();
          check(Math.abs(f.getBoundingClientRect().top - start) < 2, 'view toggle moved the current card');
        }
        one('#paletteBtn').click();
        one('[data-scope=page]').click();
        const input = one('#q');
        input.value = '바텀 시트';
        input.dispatchEvent(new Event('input'));
        check(one('#result-0')?.hash === '#bottom-sheet', 'exact alias first');
        key(input, 'Enter');
        check(!one('#palette[open]') && f.classList.contains('flash'), 'page search selection');
        one('#clearSearch').click();
      }
      // Scrolls to both ends of the page, so every card has left the screen once.
      const away = async () => {
        document.activeElement?.blur();
        for (const top of [0, document.documentElement.scrollHeight]) {
          window.scrollTo({top, behavior: 'instant'});
          await frames(400);
        }
      };
      for (const card of cards) {
        const stage = card.querySelector(':scope > .stage');
        check(stage.offsetWidth && stage.querySelector('.ux-act, .ux-field') && !card.querySelector('.ux-try, .ux-reset'), 'missing example ' + card.id);
      }
      if (byId('toast')) {
        const art = byId('toast').querySelector('.art'), row = art.querySelector('.body .col.g0 > .row'), t = art.querySelector('.cpa-inv');
        press(row);
        check(row.classList.contains('ux-gone') && !t.classList.contains('ux-gone') && !one('.zoom[open]'), 'toast example');
        press(t.querySelector('b'));
        check(!row.classList.contains('ux-gone'), 'toast undo');
      }
      if (byId('switch')) {
        const row = byId('switch').querySelector('.art .row.between'), sw = row.querySelector('.sw'), on = sw.classList.contains('on');
        press(row);
        check(sw.classList.contains('on') !== on && row.getAttribute('aria-checked') === String(!on), 'switch example');
      }
      if (byId('slider')) {
        const card = byId('slider'), label = () => card.querySelector('.art .row.between .tx.b').textContent;
        card.scrollIntoView({behavior: 'instant'});
        await frames();
        const before = label();
        key(card.querySelectorAll('.art .ux-knob')[1], 'ArrowRight');
        check(label() !== before, 'slider keys');
        await away();
        check(label() === before && card.querySelector('.art .ux-knob'), 'offscreen restore');
      }
      if (byId('modal')) {
        const card = byId('modal'), panel = () => card.querySelector('.art .m.lift');
        key(panel(), 'Escape');
        check(panel().classList.contains('ux-gone'), 'Esc closes modal');
        await new Promise(r => setTimeout(r, 0));
        press(card.querySelector('.art .scr'));
        check(!panel().classList.contains('ux-gone'), 'modal reopens on click');
      }
      // Every pressable part answers without errors, and leaving the screen brings the drawing back.
      for (const card of cards) {
        document.activeElement?.blur();
        card.scrollIntoView({behavior: 'instant'});
        await frames();
        for (const el of [...card.querySelectorAll('.art .ux-act')]) if (el.isConnected) { el.dispatchEvent(new PointerEvent('pointerdown', {bubbles: true})); press(el); }
      }
      await away();
      for (const card of cards) check(!card.querySelector(':scope > .stage[data-touched]') && !card.querySelector('.ux-atoast, .ux-gone.hl'), 'offscreen restore left changes ' + card.id);
      // Clicking a card does nothing; the corner button opens the same example, larger.
      const first = cards[0];
      if (first) {
        first.querySelector('figcaption').click();
        check(!one('.zoom[open]'), 'card click opened zoom');
        first.querySelector('.fig-open').click();
        check(one('.zoom[open] .zoom-vis .stage .ux-act') && !one('.zoom[open] .zoom-vis .ux-try'), 'missing zoom example');
        check(!one('.zoom[open] .zoom-vis [id]'), 'zoom copied ids');
        one('.zoom').close();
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
      check(one('#table').tabIndex === -1 && open.getAttribute('aria-label') === 'Table 상세 보기', 'card open button');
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
