/* Live examples for UI/UX: the topic intro, and each card's own drawing made to work. */
(function () {
  'use strict';
  const one = (root, selector) => root.querySelector(selector);
  const all = (root, selector) => [...root.querySelectorAll(selector)];
  // Overlays, toasts and banners cover the example's own area, in a card or in the zoom window.
  const canvas = root => root.closest('.ux-canvas');
  let uid = 0;
  const unique = name => name + '-' + (++uid);
  const icon = name => `<i class="ico ${name} lg" aria-hidden="true"></i>`;
  const button = (text, cls = '') => `<button type="button" class="${cls}">${text}</button>`;
  const iconButton = (name, label) => `<button type="button" aria-label="${label}" title="${label}">${icon(name)}</button>`;
  const row = html => `<div class="ux-row">${html}</div>`;
  const range = (label, min, max, value, unit = '', step = 1) =>
    `<label class="ux-range">${label}<output>${value}${unit}</output><input type="range" aria-label="${label}" min="${min}" max="${max}" step="${step}" value="${value}" data-unit="${unit}"></label>`;
  function bindRanges(root, update = () => {}) {
    const inputs = all(root, 'input[type=range]');
    function change() {
      inputs.forEach(input => input.previousElementSibling.value = input.value + input.dataset.unit);
      update(...inputs.map(input => input.valueAsNumber));
    }
    inputs.forEach(input => input.oninput = change);
    change();
  }
  function choices(root, labels, select, initial = 0) {
    root.innerHTML = labels.map(label => button(label)).join('');
    const buttons = all(root, 'button');
    function pick(index) {
      buttons.forEach((b, i) => b.setAttribute('aria-pressed', i === index));
      select(index);
    }
    buttons.forEach((b, i) => b.onclick = () => pick(i));
    pick(initial);
  }
  // Live examples follow the drawings: only the named part is orange, and what appears carries its name.
  function mark(el, name) {
    if (!el) return el;
    el.classList.add('ux-subject');
    if (name) {
      const tag = document.createElement('span');
      tag.className = 'ux-tag';
      tag.setAttribute('aria-hidden','true');
      tag.textContent = name;
      el.append(tag);
    }
    return el;
  }
  // Pulses the control to press first. Cards on the page stay still.
  function cue(el) {
    if (!el.closest('.ux-preview')) return;
    el.classList.add('ux-cue');
    el.addEventListener('click', () => el.classList.remove('ux-cue'), {once:true});
  }
  function toast(root, message, undo, name) {
    one(root, '.ux-toast')?.remove();
    const note = document.createElement('div');
    note.className = 'ux-toast';
    note.innerHTML = `${icon('check-circle')}<span role="status"></span>${undo ? button('실행 취소') : ''}`;
    root.append(note);
    one(note, 'span').textContent = message;
    if (name) mark(note, name);
    if (undo) one(note, 'button').onclick = () => { note.remove(); undo(); };
    setTimeout(() => note.remove(), 4000);
    return note;
  }

  function drag(handle, start) {
    handle.onpointerdown = e => {
      if (e.button !== 0 || !e.isPrimary) return;
      const gesture = start(e);
      if (!gesture) return;
      handle.setPointerCapture(e.pointerId);
      handle.onpointermove = event => gesture.move(event.clientX-e.clientX, event.clientY-e.clientY);
      handle.onpointerup = handle.onpointercancel = event => {
        handle.onpointermove = handle.onpointerup = handle.onpointercancel = null;
        if (event.type === 'pointercancel') gesture.end(0,0);
        else gesture.end(event.clientX-e.clientX, event.clientY-e.clientY);
      };
    };
  }

  // A contained overlay keeps the surrounding explanation and reset button usable.
  function overlay(root, type, title, body, trigger, onClose, name) {
    const layer = document.createElement('div');
    layer.className = 'ux-overlay ux-' + type;
    layer.innerHTML = `<div class="ux-panel" role="dialog" aria-label="${title}">
      <div class="ux-row"><strong>${title}</strong>${iconButton('x','닫기')}</div>${body}</div>`;
    const siblings = [...root.children];
    siblings.forEach(el => el.inert = true);
    root.append(layer);
    if (name) mark(name === 'Scrim' ? layer : one(layer,'.ux-panel'), name);
    function dismiss(quiet) {
      layer.remove();
      siblings.forEach(el => el.inert = false);
      if (quiet !== true) trigger?.focus({preventScroll:true});
      onClose?.();
    }
    const close = one(layer, 'button');
    close.onclick = () => dismiss();
    layer.onclick = e => { if (e.target === layer) dismiss(); };
    layer.onkeydown = e => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); dismiss(); }
      if (e.key === 'Tab') {
        const controls = all(layer,'button:not(:disabled),input:not(:disabled)');
        const last = controls.at(-1);
        if (e.shiftKey && e.target === close) { e.preventDefault(); last.focus(); }
        if (!e.shiftKey && e.target === last) { e.preventDefault(); close.focus(); }
      }
    };
    if (type === 'sheet') {
      const panel = one(layer,'.ux-panel');
      drag(panel.firstElementChild, e => {
        if (e.target.closest('button')) return;
        return {
          move(_,dy) { panel.style.transform = `translateY(${Math.max(0,dy)}px)`; },
          end(_,dy) { if (dy > 42) dismiss(); else panel.style.transform = ''; }
        };
      });
    }
    close.focus({preventScroll:true});
    return {layer, dismiss};
  }

  // Original, scalable landscapes. The carousel and the image controls use the same artwork.
  const scenes = [
    ['제주의 노을', '#ffac82', '#ffe5af', `
      <circle cx="406" cy="102" r="60" fill="#fff5c4"/>
      <path fill="#f78d61" d="M0 111Q93 67 172 123Q249 86 316 125T600 103V200H0"/>
      <path fill="#df6251" d="M0 92L47 87 75 96 102 95Q155 111 209 149L0 159M600 95Q516 101 459 145H600"/>
      <path fill="#ff9871" d="M0 143H600V240H0z"/>
      <path stroke="#ffde96" stroke-width="4" stroke-linecap="round" d="M356 147h95m-104 9h64m11 0h14m-69 10h90m-63 12h32m-60 9h47m-25 11h11"/>
      <path fill="#9d4147" d="M0 119Q89 123 151 153L277 173 0 179M600 129L520 145 476 163 600 158"/>
      <path fill="#632e42" d="M0 157Q102 154 218 199T409 230V247H0ZM600 168Q514 198 437 202L370 242H600Z"/>
      <g transform="translate(152 115)"><path fill="#fff4d6" d="M-8 20h16l5 48h-26zM-5 7H5V18H-5z"/><path fill="#632e42" d="M-10 8L0 0 10 8zM-11 18h22v5h-22zM-2 33h4v7h-4zM-3 55h6v12h-6z"/><path fill="#ec6245" d="M-10 43h20v8h-20z"/></g>
      <path fill="#352338" d="M0 166L87 186 136 176 204 184 254 214 335 240H0M600 187L490 211 416 240H600"/>
      <path fill="none" stroke="#813845" stroke-width="3" stroke-linecap="round" d="M237 65q8 0 12 6 3-7 12-7m13-18q6 0 9 5 2-5 9-6m-18 37q5 0 8 4 3-5 8-5"/>`],
    ['강릉의 파도', '#72ccea', '#fff6d9', `
      <circle cx="172" cy="87" r="43" fill="#ffffdf"/>
      <path fill="white" d="M265 71q10-18 30-14 30-50 71-6 25-9 46 20M38 98q22-33 52-10 15-8 32 10"/>
      <path fill="#72bbbc" d="M600 44L488 77 426 76 311 121H600"/>
      <path fill="#227a86" d="M600 68L527 87 468 96 382 129H600"/>
      <path fill="#128da8" d="M0 119H600V240H0z"/>
      <path fill="#38cbc7" d="M0 133Q318 154 600 133V240H0z"/>
      <path fill="#ddffff" d="M0 146Q128 129 210 161T600 158V168Q360 214 208 165T0 146M0 186Q158 147 315 196T600 196V240H0"/>
      <path fill="#f8da9b" d="M0 194Q112 167 283 201T600 210V240H0"/>
      <path fill="#fff" d="M247 134V59L210 134M254 93L281 134H254"/><path fill="#f4643e" d="M201 140H287L272 152H212z"/>`],
    ['설악의 달밤', '#25285a', '#d89ace', `
      <circle cx="323" cy="80" r="46" fill="#ffecd2"/>
      <path stroke="#fff" stroke-width="4" stroke-linecap="round" d="M82 31h0m132 49h0m183-47h0m143 33h0m-90 6h0M262 42h0M118 85h0"/>
      <path fill="#826caf" d="M0 87L85 113 136 80 209 118 244 111 334 144 411 91 476 112 557 62 600 87V240H0"/>
      <path fill="#4c4790" d="M0 79L64 123 140 139 191 115 370 189 476 138 511 145 600 108V240H0"/>
      <path fill="#292d62" d="M0 112Q104 142 212 196L308 217 501 165 600 99V240H0"/>
      <path fill="#161936" d="M0 151L94 193 155 198 297 240H0M600 153L451 202 325 240H600"/>
      <path fill="#161936" d="M109 138l-14 31h7l-18 35h50l-17-35h6zM148 166l-21 44h42zM494 114l-18 39h9l-25 49h68l-24-49h8zM455 165l-19 42h38z"/>`]
  ];
  function landscape(index) {
    const [, sky, horizon, paths] = scenes[index];
    return `<svg aria-hidden="true" viewBox="0 0 600 240" preserveAspectRatio="xMidYMid slice" style="background:linear-gradient(${sky},${horizon} 64%)">${paths}</svg>`;
  }

  // The intro card: using a part shows its name, and choosing a name shows its part.
  const lessons = {
    'carousel': ['Carousel','캐러셀','옆으로 넘겨 보는 묶음이에요. 그림을 밀거나 화살표를 눌러 보세요.'],
    'toggle-button': ['Toggle button','토글 버튼','누를 때마다 켜짐과 꺼짐이 바뀌고 그대로 유지돼요.'],
    'toast': ['Toast','토스트','잠깐 떴다 사라지는 알림이에요. 실행 취소를 담을 수 있어요.'],
    'bottom-sheet': ['Bottom sheet','바텀 시트','화면 아래에서 올라오는 패널이에요. 위쪽을 끌어내려 닫아요.'],
    'slider': ['Slider','슬라이더','손잡이를 끌어 연속된 값을 고르는 입력이에요.']
  };
  const lessonKeys = Object.keys(lessons);

  function carousel(root, home = false) {
    root.innerHTML = `<div class="ux-post">
      <div class="ux-photo"><div class="ux-strip">${scenes.map((_, i) => landscape(i)).join('')}</div>
      ${iconButton('chev-left','이전 풍경')}${iconButton('chev-right','다음 풍경')}
      <div class="ux-dots">${scenes.map(([name]) => button(`<span class="sr-only">${name}</span>`)).join('')}</div></div>
      <div class="ux-row ux-location"><strong aria-live="polite"></strong><span class="ux-count"></span>
      <span class="ux-spot">${iconButton('heart','좋아요')}</span>${iconButton('sliders','그림 조절')}</div></div>
      ${home ? `<div class="ux-lesson" aria-live="polite"></div>
      <div class="ux-names" role="group" aria-label="이 카드에 쓰인 UI 이름"><span></span>${lessonKeys.map(key => button(lessons[key][0])).join('')}</div>` : ''}`;
    const post = one(root, '.ux-post'), photo = one(post, '.ux-photo'), strip = one(post, '.ux-strip');
    const [prev, next] = all(photo, ':scope > button');
    const [heart, edit] = all(post, '.ux-location button');
    const dots = all(photo, '.ux-dots button');
    const chips = all(root, '.ux-names button');
    let index = 0, sheet = null, current = '';
    const liked = new Set(), found = new Set();
    function paintNames() {
      chips.forEach((chip, i) => {
        chip.setAttribute('aria-pressed', lessonKeys[i] === current);
        chip.classList.toggle('ux-found', found.has(lessonKeys[i]));
      });
      one(root, '.ux-names span').innerHTML = found.size < lessonKeys.length ? `이 카드에 쓰인 이름 ${lessonKeys.length}개 · <b>${found.size}개</b> 확인` :
        `<a href="/ui-ux/components">모두 찾았어요 · 사전에서 더 보기 ${icon('arrow-right')}</a>`;
    }
    // One part is named at a time, so the name and its part are never ambiguous.
    function spot(key, part) {
      if (!home) return;
      all(root, '.ux-tag').forEach(tag => tag.remove());
      all(root, '.ux-subject').forEach(el => el.classList.remove('ux-subject'));
      const [name, korean, tip] = lessons[key];
      if (part?.isConnected) mark(part, name);
      current = key;
      found.add(key);
      one(root, '.ux-lesson').innerHTML = `<a href="/ui-ux/components#${key}"><b>${name}</b><small>${korean}</small>${icon('arrow-right')}</a><span>${tip}</span>`;
      paintNames();
    }
    function paintHeart() {
      heart.setAttribute('aria-pressed', liked.has(index));
      heart.innerHTML = icon(liked.has(index) ? 'heart-f' : 'heart');
    }
    function show(i) {
      index = (i + scenes.length) % scenes.length;
      strip.style.transform = `translateX(-${index * 100}%)`;
      dots.forEach((dot, n) => dot.setAttribute('aria-pressed', n === index));
      one(post, 'strong').textContent = scenes[index][0];
      one(post, '.ux-count').textContent = `0${index + 1} / 0${scenes.length}`;
      paintHeart();
      spot('carousel', photo);
    }
    prev.onclick = () => show(index - 1);
    next.onclick = () => show(index + 1);
    dots.forEach((b, i) => b.onclick = () => show(i));
    photo.onkeydown = e => {
      if (['ArrowLeft','ArrowRight'].includes(e.key)) {
        e.preventDefault();
        show(index + (e.key === 'ArrowRight' ? 1 : -1));
      }
    };
    drag(strip, () => {
      strip.style.transition = 'none';
      return {
        move(dx) { strip.style.transform = `translateX(calc(-${index * 100}% + ${dx}px))`; },
        end(dx) {
          strip.style.transition = '';
          show(index + (Math.abs(dx) > 36 ? -Math.sign(dx) : 0));
        }
      };
    });
    function like(key) {
      const i = index, add = !liked.has(i);
      if (add) liked.add(i); else liked.delete(i);
      paintHeart();
      const note = toast(post, add ? '좋아요를 눌렀어요' : '좋아요를 취소했어요', () => {
        if (add) liked.delete(i); else liked.add(i);
        paintHeart();
        heart.focus({preventScroll:true});
        spot('toast');
      });
      spot(key, key === 'toast' ? note : heart.parentElement);
    }
    heart.onclick = () => like('toggle-button');
    let brightness = 100, saturation = 100;
    function adjust(key) {
      if (!sheet) {
        one(post,'.ux-toast')?.remove();
        sheet = overlay(post,'sheet','그림 조절',
          range('밝기',50,150,brightness,'%') + range('채도',0,200,saturation,'%'),edit,() => sheet = null);
        bindRanges(sheet.layer, (b, s) => {
          brightness = b;
          saturation = s;
          strip.style.filter = `brightness(${b}%) saturate(${s}%)`;
        });
        sheet.layer.oninput = e => { if (current !== 'slider') spot('slider', e.target.closest('label')); };
      }
      spot(key, one(sheet.layer, key === 'slider' ? 'label' : '.ux-panel'));
    }
    edit.onclick = () => adjust('bottom-sheet');
    chips.forEach((chip, i) => chip.onclick = () => {
      const key = lessonKeys[i];
      if (key === 'bottom-sheet' || key === 'slider') return adjust(key);
      sheet?.dismiss(true);
      if (key === 'carousel') show(index + 1); else like(key);
    });
    show(0);
    if (!home) mark(photo, 'Carousel');
  }

  const home = document.querySelector('.ux-home');
  const reset = button(icon('refresh') + '초기화','ux-reset');
  if (home) {
    home.innerHTML = row(`<b>${icon('cursor')}직접 해보기</b>` + reset) + '<div class="ux-home-body"></div>';
    const init = () => carousel(one(home, '.ux-home-body'), true);
    one(home, '.ux-reset').onclick = init;
    init();
  }

  /* ---------- Card examples: each card's own drawing, made to work ----------
     A card keeps its drawing. The example wires the drawing's own parts (buttons, fields, menus) so trying it
     looks exactly like the picture. Reset puts the untouched drawing back. */
  const PAGE = (location.pathname.split('/').filter(Boolean).pop() || '').replace(/\.html$/, '');
  const ico = (name, size = 'sm') => `<i class="ico ${name}${size ? ' ' + size : ''}" aria-hidden="true"></i>`;
  const esc = s => s.replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const zoomOf = el => parseFloat(getComputedStyle(el.closest('.art') || el).zoom) || 1;
  const gone = (el, hide = true) => { el?.classList.toggle('ux-gone', hide); return el; };
  const shown = el => el && !el.classList.contains('ux-gone');
  const pop = el => { el?.animate?.([{opacity:0, translate:'0 4px'}, {opacity:1, translate:'0 0'}], {duration:180, easing:'ease-out'}); return el; };
  const shake = el => el?.animate?.([{translate:'0'}, {translate:'-3px'}, {translate:'3px'}, {translate:'-2px'}, {translate:'0'}], {duration:260});
  const later = (el, ms, fn) => setTimeout(() => { if (el.isConnected) fn(); }, ms);
  const textOf = el => [...el.childNodes].filter(n => n.nodeType === 3 || n.matches?.('b,span:not(.kbd)')).map(n => n.textContent).join('').trim();

  // Makes any drawn part pressable by mouse, touch and keyboard. Nested parts answer for themselves.
  function act(el, fn, label) {
    if (!el) return el;
    el.classList.add('ux-act');
    if (!/^(BUTTON|INPUT|TEXTAREA|A)$/.test(el.tagName)) {
      el.tabIndex = 0;
      if (!el.getAttribute('role')) el.setAttribute('role', 'button');
    }
    if (label) el.setAttribute('aria-label', label);
    el.addEventListener('click', e => { if (e.target.closest('.ux-act') === el) fn(e); });
    el.addEventListener('keydown', e => {
      if (e.target === el && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); fn(e); }
    });
    return el;
  }
  // One of several: `look` draws the chosen state when a class is not enough.
  function choose(els, fn, {cls = 'on', look, role, label, initial} = {}) {
    const attr = role === 'tab' ? 'aria-selected' : role === 'radio' ? 'aria-checked' : 'aria-pressed';
    const paint = i => els.forEach((el, n) => {
      if (look) look(el, n === i); else el.classList.toggle(cls, n === i);
      el.setAttribute(attr, n === i);
    });
    els.forEach((el, i) => {
      if (role) el.setAttribute('role', role);
      act(el, () => { paint(i); fn?.(i, el); }, label?.(el, i));
    });
    const first = initial ?? els.findIndex(el => el.classList.contains(cls));
    if (initial != null) paint(first); else els.forEach((el, n) => el.setAttribute(attr, n === first));
    return i => { paint(i); fn?.(i, els[i]); };
  }
  // On and off. `target` carries the class when the drawn switch sits inside a bigger pressable row.
  function toggle(el, fn, {cls = 'on', target = el, role, label} = {}) {
    const attr = role === 'switch' || role === 'checkbox' ? 'aria-checked' : 'aria-pressed';
    if (role) el.setAttribute('role', role);
    const sync = () => el.setAttribute(attr, target.classList.contains(cls));
    act(el, () => { target.classList.toggle(cls); sync(); fn?.(target.classList.contains(cls)); }, label);
    sync();
    return el;
  }
  // Turns a drawn input (.inp, .pt-box) into a real one, in the drawing's own type size.
  function field(box, label, {value, type = 'text', from = '.v', placeholder = false, inputmode} = {}) {
    all(box, '.caretblink').forEach(c => c.remove());
    const old = from ? one(box, from) : null;
    const text = old ? old.textContent.trim() : from === null ? box.textContent.trim() : '';
    const input = document.createElement('input');
    input.className = 'ux-field';
    input.type = type;
    input.autocomplete = 'off';
    input.spellcheck = false;
    input.setAttribute('aria-label', label);
    if (placeholder) input.placeholder = text; else input.value = value ?? text;
    if (inputmode) input.inputMode = inputmode;
    if (old) { input.style.cssText = old.getAttribute('style') || ''; old.replaceWith(input); }
    else { if (from === null) box.textContent = ''; box.append(input); }
    box.classList.add('ux-box');
    box.addEventListener('pointerdown', e => { if (e.target === box) { e.preventDefault(); input.focus(); } });
    input.addEventListener('blur', () => box.classList.remove('f'), {once: true});
    return input;
  }
  // Drags in artboard pixels, whatever the card's zoom.
  function pointer(el, start) {
    el.style.touchAction = 'none';
    el.addEventListener('pointerdown', e => {
      if (e.button !== 0 || !e.isPrimary) return;
      const g = start(e);
      if (!g) return;
      e.preventDefault();
      const k = zoomOf(el), x = e.clientX, y = e.clientY;
      el.setPointerCapture(e.pointerId);
      const d = ev => [(ev.clientX - x) / k, (ev.clientY - y) / k, ev];
      el.onpointermove = ev => g.move?.(...d(ev));
      el.onpointerup = el.onpointercancel = ev => {
        el.onpointermove = el.onpointerup = el.onpointercancel = null;
        g.end?.(...d(ev));
      };
    });
  }
  // A drawn handle on a drawn track: drag it, or use the arrow keys.
  function knob(h, track, set, get, label, {step = 5, max = 100} = {}) {
    h.tabIndex = 0;
    h.classList.add('ux-act', 'ux-knob');
    h.setAttribute('role', 'slider');
    h.setAttribute('aria-label', label);
    const at = ev => { const r = track.getBoundingClientRect(); return Math.round(clamp((ev.clientX - r.left) / r.width, 0, 1) * max); };
    pointer(h, () => ({move: (x, y, ev) => set(at(ev)), end: (x, y, ev) => set(at(ev))}));
    h.addEventListener('keydown', e => {
      const d = {ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1}[e.key];
      if (d) { e.preventDefault(); set(get() + d * step); }
    });
  }
  // Drawn gaps and bands that can be dragged to a new size. Every part in a group moves together.
  function stretch(els, {axis = 'y', min = 0, max = 40, prop, label = v => v, onChange} = {}) {
    prop ??= axis === 'y' ? 'height' : 'width';
    let value = parseFloat(getComputedStyle(els[0])[prop]);
    const set = v => {
      value = Math.round(clamp(v, min, max));
      els.forEach(el => {
        el.style[prop] = value + 'px';
        el.setAttribute('aria-valuenow', value);
        const tag = one(el, ':scope > b');
        if (tag) tag.textContent = label(value);
      });
      onChange?.(value);
    };
    els.forEach(el => {
      el.classList.add('ux-act', 'ux-stretch', 'ux-' + axis);
      el.tabIndex = 0;
      el.setAttribute('role', 'slider');
      el.setAttribute('aria-orientation', axis === 'y' ? 'vertical' : 'horizontal');
      pointer(el, () => { const v0 = value; return {move: (dx, dy) => set(v0 + (axis === 'y' ? dy : dx))}; });
      el.addEventListener('keydown', e => {
        const d = {ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1}[e.key];
        if (d) { e.preventDefault(); set(value + d * 2); }
      });
    });
    return set;
  }
  // The strip under the card offers to bring back what was closed.
  function replay(art, label, fn) {
    const slot = one(art.closest('.stage')?.nextElementSibling || document.createElement('i'), '.ux-again');
    if (!slot) return;
    slot.innerHTML = `<button type="button">${ico('refresh', 'xs')}${label}</button>`;
    one(slot, 'button').onclick = () => { slot.replaceChildren(); fn(); };
  }
  const clearReplay = art => one(art.closest('.stage')?.nextElementSibling || document.createElement('i'), '.ux-again')?.replaceChildren();
  // Overlays drawn open: they close the way real ones do (close button, scrim, Esc) and can come back.
  function layer(art, parts, {closers = [], scrim, again = '다시 열기', onOpen, onClose} = {}) {
    parts = parts.filter(Boolean);
    let open = shown(parts[0]);
    const ctl = {
      get open() { return open; },
      hide() {
        if (!open) return;
        open = false;
        parts.forEach(p => gone(p));
        onClose?.();
        if (again) replay(art, again, ctl.show);
      },
      show() {
        if (open) return;
        open = true;
        clearReplay(art);
        parts.forEach(p => pop(gone(p, false)));
        onOpen?.();
      }
    };
    closers.filter(Boolean).forEach(c => act(c, ctl.hide, c.tagName === 'I' ? '닫기' : undefined));
    if (scrim) { scrim.classList.add('ux-scrim'); scrim.addEventListener('click', () => ctl.hide()); }
    art.addEventListener('keydown', e => {
      if (e.key === 'Escape' && open) { e.preventDefault(); e.stopPropagation(); ctl.hide(); }
    });
    return ctl;
  }
  const outside = (art, keep, fn) => art.addEventListener('click', e => { if (!keep.some(k => k.contains(e.target))) fn(); });
  function arrows(box, items) {
    box.addEventListener('keydown', e => {
      const d = {ArrowDown: 1, ArrowUp: -1, ArrowRight: 0, ArrowLeft: 0}[e.key];
      const i = items.indexOf(document.activeElement);
      if (d && i >= 0) { e.preventDefault(); items[(i + d + items.length) % items.length].focus(); }
    });
  }
  // A drawn menu under a drawn trigger.
  function menuOf(art, trigger, menu, items, pick, {onOpen, onClose} = {}) {
    trigger.setAttribute('aria-haspopup', 'menu');
    menu.setAttribute('role', 'menu');
    const m = layer(art, [menu], {again: null,
      onOpen: () => { trigger.setAttribute('aria-expanded', true); onOpen?.(); },
      onClose: () => { trigger.setAttribute('aria-expanded', false); onClose?.(); }});
    trigger.setAttribute('aria-expanded', m.open);
    act(trigger, () => { if (m.open) m.hide(); else { m.show(); items[0]?.focus({preventScroll: true}); } });
    items.forEach((it, i) => {
      it.setAttribute('role', 'menuitem');
      act(it, () => { m.hide(); trigger.focus({preventScroll: true}); pick(i, it); });
    });
    arrows(menu, items);
    outside(art, [trigger, menu], () => m.hide());
    return m;
  }
  // A drawn select: the trigger opens the list, and an option fills the trigger.
  function listbox(art, trigger, menu, items, value, look, onPick) {
    trigger.setAttribute('role', 'combobox');
    trigger.setAttribute('aria-haspopup', 'listbox');
    menu.setAttribute('role', 'listbox');
    const m = layer(art, [menu], {again: null,
      onOpen: () => trigger.setAttribute('aria-expanded', true), onClose: () => trigger.setAttribute('aria-expanded', false)});
    trigger.setAttribute('aria-expanded', m.open);
    let cur = items.findIndex(it => textOf(it) === value.textContent.trim());
    act(trigger, () => { if (m.open) m.hide(); else { m.show(); items[cur]?.focus({preventScroll: true}); } });
    items.forEach((it, i) => {
      it.setAttribute('role', 'option');
      it.setAttribute('aria-selected', i === cur);
      act(it, () => {
        cur = i;
        items.forEach((x, n) => { look(x, n === i); x.setAttribute('aria-selected', n === i); });
        value.textContent = textOf(it);
        m.hide();
        trigger.focus({preventScroll: true});
        onPick?.(i);
      });
    });
    arrows(menu, items);
    outside(art, [trigger, menu], () => m.hide());
    return m;
  }
  // A short message in the drawing's own toast style.
  function atoast(host, text, {undo, ms = 3200, icon: name = 'check-circle'} = {}) {
    all(host, ':scope > .ux-atoast').forEach(t => t.remove());
    const t = document.createElement('div');
    t.className = 'ux-atoast';
    t.innerHTML = `${ico(name)}<span role="status"></span>` + (undo ? '<b>실행 취소</b>' : '');
    one(t, 'span').textContent = text;
    host.append(t);
    pop(t);
    if (undo) act(one(t, 'b'), () => { t.remove(); undo(); });
    if (ms) setTimeout(() => t.remove(), ms);
    return t;
  }
  // A drawn tooltip that follows the pointer or the keyboard focus.
  function tip(el, text, host) {
    const show = () => {
      all(host, ':scope > .ux-tip').forEach(t => t.remove());
      const t = document.createElement('span');
      t.className = 'ux-tip';
      t.setAttribute('role', 'tooltip');
      t.textContent = text;
      host.append(t);
      const k = zoomOf(host), h = host.getBoundingClientRect(), r = el.getBoundingClientRect();
      t.style.left = (r.left + r.width / 2 - h.left) / k + 'px';
      t.style.top = (r.top - h.top) / k + 'px';
    };
    const hide = () => all(host, ':scope > .ux-tip').forEach(t => t.remove());
    el.addEventListener('pointerenter', show);
    el.addEventListener('focus', show);
    el.addEventListener('pointerleave', hide);
    el.addEventListener('blur', hide);
  }
  function whenSeen(el, fn) {
    if (!('IntersectionObserver' in window)) return fn();
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); fn(); } }, {threshold: .6});
    io.observe(el);
  }
  // Runs fn on each animation frame for ms, with progress 0..1.
  function run(el, ms, fn) {
    const t0 = performance.now();
    const step = t => {
      if (!el.isConnected) return;
      const p = clamp((t - t0) / ms, 0, 1);
      fn(p);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  const restart = els => els.forEach(el => { el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; });
  const palettes = [['', ''], ['#d4e6fb', '#e5e0fb', '#9ab8e8', '#f3f7ff'], ['#d3f1e4', '#f4f1c8', '#8ccfb0', '#fffbe0'], ['#f9d8e6', '#fbe7d4', '#e7a3be', '#fff4f8']];
  const paintImage = (img, n) => ['--img-a', '--img-b', '--img-m', '--img-sun'].forEach((v, i) => img.style.setProperty(v, palettes[n % 4][i] || ''));

  const demos = new Map();
  function demo(ids, hint, setup, page) {
    if (page && page !== PAGE) return;
    ids.split(' ').forEach(id => demos.set(id, {hint, setup}));
  }

  /* ===== Components ===== */
  demo('carousel', '화살표나 점을 누르거나, 배너를 옆으로 밀어 넘겨 보세요.', art => {
    const box = one(art, '.row.g8'), [main, peek] = all(box, '.img'), [prev, next] = all(box, '.btn');
    const dots = [...art.querySelector(':scope > .col > .row.g3').children];
    const [title, sub] = all(main, '.abs.col .tx');
    const slides = [['겨울 세일', '최대 50%'], ['새해 기획전', '1월 2일까지'], ['무료 배송', '3만 원 이상'], ['신상품', '이번 주 입고']];
    let i = 0;
    function show(n) {
      i = (n + slides.length) % slides.length;
      paintImage(main, i);
      paintImage(peek, i + 1);
      [title.textContent, sub.textContent] = slides[i];
      dots.forEach((d, k) => d.style.cssText = `height:5px;border-radius:9px;width:${k === i ? 14 : 5}px;background:var(${k === i ? '--m-ink' : '--m-fill-3'})`);
      main.animate([{opacity: .4}, {opacity: 1}], {duration: 260});
    }
    act(prev, () => show(i - 1), '이전 배너');
    act(next, () => show(i + 1), '다음 배너');
    dots.forEach((d, k) => act(d, () => show(k), `${k + 1}번째 배너`));
    main.style.cursor = 'grab';
    pointer(main, () => ({end: dx => { if (Math.abs(dx) > 16) show(i + (dx < 0 ? 1 : -1)); }}));
  });
  demo('button-variants', '버튼을 눌러 보세요. 누른 버튼으로 주황 테두리가 옮겨 가요.', art => choose(all(art, '.btn'), null, {cls: 'hl'}));
  demo('button-sizes', '세 버튼을 눌러 높이를 비교해 보세요.', art => {
    const cols = all(art, '.col');
    choose(cols.map(c => one(c, '.btn')), i => cols.forEach((c, n) => {
      const t = one(c, '.tx');
      t.classList.toggle('b', n === i);
      t.classList.toggle('mute', n !== i);
    }), {cls: 'hl'});
  });
  demo('interaction-states', '첫 버튼에 마우스를 올리고, 누르고, Tab으로 옮겨 보세요. 지금 상태의 칸이 표시돼요.', art => {
    const cells = all(art, '.cpb-cell'), b = one(cells[0], '.btn'), label = b.textContent;
    const light = n => cells.forEach((c, i) => c.classList.toggle('hl', i === n));
    b.classList.add('ux-states');
    act(b, () => {
      if (b.dataset.busy) return;
      b.dataset.busy = 1;
      light(5);
      b.innerHTML = '<span class="spin"></span>저장 중…';
      later(b, 1400, () => { b.textContent = label; delete b.dataset.busy; light(b.matches(':hover') ? 1 : -1); });
    });
    b.addEventListener('pointerenter', () => b.dataset.busy || light(1));
    b.addEventListener('pointerleave', () => b.dataset.busy || light(-1));
    b.addEventListener('pointerdown', () => b.dataset.busy || light(3));
    b.addEventListener('focus', () => b.matches(':focus-visible') && !b.dataset.busy && light(2));
    b.addEventListener('blur', () => b.dataset.busy || light(-1));
    tip(one(cells[4], '.btn'), '이유를 알려 주세요', art);
  });
  demo('toggle-button', '서식 버튼과 좋아요를 눌러 보세요. 누를 때마다 켜짐과 꺼짐이 바뀌고 그대로 남아요.', art => {
    all(art, '.m .btn').forEach((b, i) => {
      b.style.border = '1px solid';
      const paint = () => b.style.borderColor = b.classList.contains('hl-s') ? '' : 'transparent';
      paint();
      toggle(b, paint, {cls: 'hl-s', label: ['굵게', '기울임', '왼쪽 정렬'][i]});
    });
    const like = one(art, '.btn.o');
    like.classList.add('ux-on');
    toggle(like, on => like.innerHTML = `<i class="ico ${on ? 'heart-f' : 'heart'} sm" style="color:var(${on ? '--red' : '--muted'})"></i> 좋아요 ${on ? 128 : 127}`, {cls: 'ux-on'});
  });
  demo('icon-button', '아이콘 버튼에 마우스를 올리면 이름이 떠요. 서식 버튼은 눌러서 켜 보세요.', art => {
    const names = ['굵게', '기울임', '링크', '더보기', '새로 만들기'];
    all(art, '.btn').forEach((b, i) => {
      tip(b, names[i], art);
      if (i < 3) toggle(b, on => b.style.background = on ? 'var(--m-fill-2)' : '', {cls: 'ux-on', label: names[i]});
      else act(b, () => atoast(art, i === 3 ? '더보기 메뉴를 열어요' : '새 문서를 만들었어요'), names[i]);
    });
  });
  demo('toolbar', '격자·목록 보기를 바꾸고 새로 만들기를 눌러 보세요.', art => {
    const bar = one(art, '.row.hl'), grid = bar.nextElementSibling;
    choose(all(bar, '.row.g0 .btn'), i => grid.classList.toggle('ux-listview', i === 1),
      {look: (b, on) => b.style.background = on ? 'var(--m-fill)' : '', label: (b, i) => ['격자 보기', '목록 보기'][i], initial: 0});
    all(bar, ':scope > .btn.ic').forEach((b, i) =>
      toggle(b, on => b.style.background = on ? 'var(--m-fill-2)' : '', {cls: 'ux-on', label: ['필터', '정렬', '업로드'][i]}));
    act(one(bar, ':scope > .btn:not(.ic)'), () => {
      const tile = document.createElement('div');
      tile.className = 'col g3';
      tile.innerHTML = '<span class="ctr" style="height:34px;border-radius:6px;background:var(--sub-soft);color:var(--sub)"><i class="ico file"></i></span><span class="ln sub" style="--w:55%"></span>';
      grid.prepend(tile);
      grid.lastElementChild.remove();
      pop(tile);
    });
  });
  demo('rich-text-editor', '글을 고치거나 일부를 골라 굵게·기울임·밑줄을 눌러 보세요.', art => {
    const tools = one(art, '.row.hl'), body = tools.nextElementSibling;
    body.contentEditable = 'true';
    body.spellcheck = false;
    body.classList.add('ux-edit');
    body.setAttribute('role', 'textbox');
    body.setAttribute('aria-multiline', 'true');
    body.setAttribute('aria-label', '본문');
    const btns = all(tools, '.btn');
    const fmt = [[btns[1], 'bold', '굵게'], [btns[2], 'italic', '기울임'], [btns[3], 'underline', '밑줄']];
    const paint = () => fmt.forEach(([b, cmd]) => b.style.background = document.queryCommandState(cmd) ? 'var(--m-fill-2)' : '');
    fmt.forEach(([b, cmd, name]) => {
      b.addEventListener('mousedown', e => e.preventDefault());
      act(b, () => { if (!body.contains(document.activeElement)) body.focus(); document.execCommand(cmd); paint(); }, name);
    });
    body.addEventListener('keyup', paint);
    body.addEventListener('mouseup', paint);
    ['본문 스타일', , , , '목록', '링크', '이미지', '코드'].forEach((name, i) => name && tip(btns[i], name, art));
  });
  demo('button-group', '이전·오늘·다음을 눌러 날짜를 바꿔 보세요.', art => {
    const group = one(art, '.row.hl');
    let day = new Date(2026, 11, 18), label;
    all(group, '.btn').forEach((b, i) => act(b, () => {
      if (i === 1) day = new Date(2026, 11, 18); else day.setDate(day.getDate() + i - 1);
      if (!label) {
        const wrap = document.createElement('div');
        wrap.className = 'col g8';
        wrap.style.alignItems = 'center';
        label = document.createElement('span');
        label.className = 'tx b';
        label.setAttribute('aria-live', 'polite');
        group.before(wrap);
        wrap.append(label, group);
      }
      label.textContent = `${day.getMonth() + 1}월 ${day.getDate()}일 (${'일월화수목금토'[day.getDay()]})`;
      pop(label);
    }));
  });
  demo('switch', '줄을 누르면 스위치가 바로 켜지고 꺼져요.', art =>
    all(art, '.row.between').forEach(row => toggle(row, null, {target: one(row, '.sw'), role: 'switch'})));
  demo('checkbox', '아래 항목을 일부만 고르면 전체 동의가 − 표시로 바뀌어요.', art => {
    const rows = all(art, '.row'), [parent, ...items] = rows.map(r => one(r, '.cb'));
    const on = b => b.classList.contains('on');
    const sync = () => {
      const n = items.filter(on).length;
      parent.classList.toggle('on', n === items.length);
      parent.classList.toggle('mix', n > 0 && n < items.length);
      rows[0].setAttribute('aria-checked', n === items.length ? 'true' : n ? 'mixed' : 'false');
      rows.slice(1).forEach((r, i) => r.setAttribute('aria-checked', on(items[i])));
    };
    rows.forEach((r, i) => {
      r.setAttribute('role', 'checkbox');
      act(r, () => {
        if (i) items[i - 1].classList.toggle('on');
        else { const every = !items.every(on); items.forEach(b => b.classList.toggle('on', every)); }
        sync();
      });
    });
    sync();
  });
  demo('radio', '다른 결제 주기를 고르면 먼저 고른 것이 해제돼요.', art =>
    choose(all(art, '.row'), null, {role: 'radio', look: (r, on) => one(r, '.rd').classList.toggle('on', on), initial: 0}));
  demo('slider', '두 손잡이를 끌거나 방향키로 가격대를 좁혀 보세요.', art => {
    const track = one(art, '.col > div'), [, fill, lo, hi] = track.children, out = one(art, '.row.between .tx.b');
    const v = [20, 80], won = n => '₩' + (n * 1000).toLocaleString('ko-KR');
    const paint = () => {
      lo.style.left = `calc(${v[0]}% - 7px)`;
      hi.style.left = `calc(${v[1]}% - 7px)`;
      fill.style.left = v[0] + '%';
      fill.style.width = v[1] - v[0] + '%';
      out.textContent = won(v[0]) + ' – ' + won(v[1]);
      [lo, hi].forEach((h, i) => { h.setAttribute('aria-valuenow', v[i]); h.setAttribute('aria-valuetext', won(v[i])); });
    };
    [lo, hi].forEach((h, i) => knob(h, track, x => { v[i] = i ? clamp(x, v[0] + 5, 100) : clamp(x, 0, v[1] - 5); paint(); }, () => v[i], ['최저가', '최고가'][i]));
    paint();
  });
  demo('number-input', '− 와 + 를 눌러 수량을 바꿔 보세요. 1 아래로는 내려가지 않아요.', art => {
    const [minus, num, plus] = one(art, '.row.hl').children;
    let n = 2;
    num.setAttribute('aria-live', 'polite');
    const paint = () => { num.textContent = n; minus.classList.toggle('dis', n <= 1); plus.classList.toggle('dis', n >= 9); };
    act(minus, () => { n = Math.max(1, n - 1); paint(); }, '수량 줄이기');
    act(plus, () => { n = Math.min(9, n + 1); paint(); }, '수량 늘리기');
  });
  demo('rating', '별을 눌러 평점을 매겨 보세요. 올려만 두면 미리 보여요.', art => {
    const stars = all(art, '.row.hl > i'), score = one(art, 'b.tx');
    let n = 4;
    const paint = m => stars.forEach((s, i) => s.style.color = i < m ? '' : 'var(--m-fill-2)');
    stars.forEach((s, i) => {
      act(s, () => { n = i + 1; paint(n); score.textContent = n.toFixed(1); }, `${i + 1}점`);
      s.addEventListener('pointerenter', () => paint(i + 1));
      s.addEventListener('pointerleave', () => paint(n));
    });
  });
  const checkLook = (it, on) => {
    it.classList.add('row', 'between');
    it.style.background = on ? 'var(--surface-2)' : '';
    it.style.borderRadius = '4px';
    one(it, '.ico')?.remove();
    if (on) it.insertAdjacentHTML('beforeend', ico('check'));
  };
  demo('select', '칸을 눌러 목록을 열고 다른 나라를 골라 보세요.', art => {
    const trigger = one(art, '.inp'), menu = one(art, '.m.lift');
    listbox(art, trigger, menu, all(menu, '.tx'), one(trigger, '.v'), checkLook);
  });
  const cities = ['서울 강남구', '서울 마포구', '서울 송파구', '서울 종로구', '부산 해운대구', '부산 수영구', '제주 제주시', '강원 강릉시'];
  // A typed field narrowing a drawn list of suggestions.
  function suggest(art, box, menu, label, {make, empty = '일치하는 지역이 없어요', list = cities, limit = 3, onPick} = {}) {
    const input = field(box, label);
    input.setAttribute('role', 'combobox');
    input.setAttribute('aria-autocomplete', 'list');
    let hits = [], active = 0;
    const m = layer(art, [menu], {again: null});
    function render() {
      const q = input.value.trim();
      hits = list.filter(c => c.includes(q)).slice(0, limit);
      active = 0;
      menu.innerHTML = hits.length ? hits.map(c => make(c, q)).join('') : `<span class="tx mute" style="padding:4px 6px">${empty}</span>`;
      all(menu, '[data-v]').forEach((it, i) => act(it, () => pick(i)));
      paint();
      m.show();
    }
    function paint() { all(menu, '[data-v]').forEach((it, i) => it.classList.toggle('ux-active', i === active)); }
    function pick(i) { input.value = hits[i]; m.hide(); input.focus(); onPick?.(hits[i]); }
    input.addEventListener('input', render);
    input.addEventListener('focus', () => { if (!m.open) render(); });
    input.addEventListener('keydown', e => {
      if (e.isComposing) return;
      const d = {ArrowDown: 1, ArrowUp: -1}[e.key];
      if (d && hits.length) { e.preventDefault(); if (!m.open) render(); active = (active + d + hits.length) % hits.length; paint(); }
      if (e.key === 'Enter' && m.open && hits.length) { e.preventDefault(); pick(active); }
    });
    outside(art, [box, menu], () => m.hide());
    return input;
  }
  const bold = (c, q) => q ? esc(c).replace(esc(q), `<b>${esc(q)}</b>`) : esc(c);
  demo('combobox', '지역 이름을 바꿔 입력하면 후보가 좁혀져요. 방향키와 Enter로 골라 보세요.', art => {
    suggest(art, one(art, '.inp'), one(art, '.m.lift'), '지역 검색',
      {make: (c, q) => `<span class="tx ux-opt" data-v style="padding:4px 6px;border-radius:4px">${bold(c, q)}</span>`});
  });
  demo('search-bar', '검색어를 입력하고 Enter를 눌러 보세요.', art => {
    const box = one(art, '.inp'), kbd = one(box, '.kbd');
    const input = field(box, '검색', {from: '.grow', placeholder: true});
    input.addEventListener('focus', () => gone(kbd));
    input.addEventListener('blur', () => gone(kbd, !!input.value));
    input.addEventListener('keydown', e => {
      if (e.key === 'Enter' && !e.isComposing && input.value.trim()) atoast(art, `‘${input.value.trim()}’ 검색 결과 24개`, {icon: 'search'});
    });
  });
  demo('input-error', '비밀번호를 8자 이상으로 늘리면 빨간 메시지가 사라져요.', art => {
    const box = one(art, '.inp'), help = one(art, '.help'), input = field(box, '비밀번호', {type: 'password', value: 'abcd'});
    input.addEventListener('input', () => {
      const ok = input.value.length >= 8;
      box.classList.toggle('e', !ok);
      help.classList.toggle('e', !ok);
      help.style.color = ok ? 'var(--green)' : '';
      help.innerHTML = ok ? ico('check-circle', 'xs') + '사용할 수 있어요' : ico('alert', 'xs') + '8자 이상 입력해 주세요';
    });
  });
  demo('text-field', '이메일을 고쳐 보세요. 형식이 틀리면 도움말이 오류로 바뀌어요.', art => {
    const box = one(art, '.inp'), help = one(art, '.help'), base = help.textContent, input = field(box, '이메일', {type: 'email'});
    input.addEventListener('input', () => {
      const ok = /^\S+@\S+\.\S+$/.test(input.value);
      box.classList.toggle('e', !ok);
      help.classList.toggle('e', !ok);
      help.textContent = ok ? base : '이메일 형식을 확인해 주세요';
    });
  });
  demo('textarea', '칸에 문의 내용을 써 보세요. 아래 글자 수가 함께 바뀌어요.', art => {
    const box = one(art, '.inp.ta'), count = one(art, '.help');
    const ta = document.createElement('textarea');
    ta.className = 'ux-field ux-ta';
    ta.maxLength = 500;
    ta.setAttribute('aria-label', '문의 내용');
    ta.value = '주문한 의자의 배송 날짜를 바꾸고 싶어요. 다음 주 화요일 오후에 받을 수 있을까요? 주문 번호는 1042예요.';
    box.classList.add('ux-box');
    box.replaceChildren(ta);
    const paint = () => count.textContent = ta.value.length + ' / 500';
    ta.addEventListener('input', paint);
    paint();
  });
  demo('input-adornment', '눈 아이콘으로 비밀번호를 보고, 금액을 바꾸면 쉼표가 붙어요.', art => {
    const [url, search, pw, money] = all(art, '.inp');
    field(url, '사이트 주소');
    field(search, '검색', {from: 'span', placeholder: true});
    const p = field(pw, '비밀번호', {type: 'password', value: 'sunny-day7'});
    toggle(one(pw, '.ico'), on => p.type = on ? 'text' : 'password', {cls: 'ux-on', label: '비밀번호 보기'});
    const m = field(money, '금액', {inputmode: 'numeric'});
    m.addEventListener('input', () => { const d = m.value.replace(/\D/g, '').slice(0, 9); m.value = d ? (+d).toLocaleString('ko-KR') : ''; });
  });
  // Calendar cells for one month, drawn like the picture.
  demo('date-picker', '달력에서 날짜를 누르거나 화살표로 달을 바꿔 보세요.', art => {
    const cal = one(art, '.m.lift'), head = one(cal, '.row'), [prev, next] = all(head, '.ico'), grid = one(cal, ':scope > div:last-child');
    const out = one(art, '.inp .v'), title = [...head.childNodes].find(n => n.nodeType === 3);
    let y = 2026, m = 11, picked = new Date(2026, 11, 18);
    const fmt = d => `${d.getFullYear()}. ${d.getMonth() + 1}. ${d.getDate()}`;
    function pickable(s, d) {
      if (+d === +picked) { s.className = 'hl hl-f'; s.style.borderRadius = '50%'; }
      act(s, () => {
        const back = grid.contains(document.activeElement);
        picked = d;
        out.textContent = fmt(d);
        render();
        if (back) one(grid, '.hl')?.focus();
      }, `${d.getMonth() + 1}월 ${d.getDate()}일`);
    }
    function render() {
      title.textContent = `${y}년 ${m + 1}월`;
      const first = new Date(y, m, 1).getDay(), days = new Date(y, m + 1, 0).getDate();
      grid.innerHTML = [...'일월화수목금토'].map(d => `<span>${d}</span>`).join('') + '<span></span>'.repeat(first) +
        Array.from({length: days}, (_, i) => `<span>${i + 1}</span>`).join('');
      all(grid, 'span').slice(7 + first).forEach((s, i) => pickable(s, new Date(y, m, i + 1)));
    }
    all(grid, 'span').slice(7).forEach(s => { if (+s.textContent) pickable(s, new Date(y, m, +s.textContent)); });
    act(prev, () => { if (--m < 0) { m = 11; y--; } render(); }, '이전 달');
    act(next, () => { if (++m > 11) { m = 0; y++; } render(); }, '다음 달');
  });
  demo('date-range-picker', '체크인 날짜를 누르고 이어서 체크아웃 날짜를 눌러 보세요.', art => {
    const cells = all(art, 'div[style*="grid"] > span'), [ci, co] = all(art, '.row.between b');
    let start = 18, end = 22;
    function paint() {
      cells.forEach((c, i) => {
        const d = 14 + i, col = i % 7, s = c.style;
        c.classList.remove('hl-s');
        s.background = s.color = s.borderRadius = '';
        if (d === start || d === end) {
          s.background = 'var(--m-ink)';
          s.color = 'var(--bg)';
          s.borderRadius = !end ? '50%' : d === start ? '50% 0 0 50%' : '0 50% 50% 0';
        } else if (end && d > start && d < end) {
          s.background = 'var(--sub-soft)';
          s.borderRadius = col === 0 ? '50% 0 0 50%' : col === 6 ? '0 50% 50% 0' : '';
        }
      });
      ci.textContent = '12.' + start;
      co.textContent = end ? '12.' + end : '—';
    }
    cells.forEach((c, i) => act(c, () => { const d = 14 + i; if (!end && d > start) end = d; else { start = d; end = null; } paint(); }, `12월 ${14 + i}일`));
  });
  demo('time-picker', '숫자를 누르거나 칸 위에서 휠을 굴려 시간을 바꿔 보세요.', art => {
    const [hc, mc, ac] = all(art, '.m > .col');
    const hours = Array.from({length: 12}, (_, i) => String(i + 1).padStart(2, '0'));
    const mins = Array.from({length: 12}, (_, i) => String(i * 5).padStart(2, '0'));
    const wheel = (col, list, value, label, subject) => {
      const pick = v => {
        value = v;
        const i = list.indexOf(v);
        col.innerHTML = [-2, -1, 0, 1, 2].map(d => list[(i + d + list.length) % list.length]).map((x, n) => n === 2 ?
          `<span class="tx b${subject ? ' hl' : ''}" style="font-size:13px;background:var(--surface-2);border-radius:4px;padding:1px 4px">${x}</span>` : `<span>${x}</span>`).join('');
        bind();
        col.setAttribute('aria-valuetext', v);
      };
      const step = d => pick(list[(list.indexOf(value) + d + list.length) % list.length]);
      const bind = () => all(col, 'span').forEach(s => s.textContent !== value && act(s, () => pick(s.textContent)));
      col.tabIndex = 0;
      col.classList.add('ux-act');
      col.setAttribute('role', 'spinbutton');
      col.setAttribute('aria-label', label);
      let acc = 0;
      col.addEventListener('wheel', e => { e.preventDefault(); acc += e.deltaY; if (Math.abs(acc) > 30) { step(Math.sign(acc)); acc = 0; } }, {passive: false});
      col.addEventListener('keydown', e => { const d = {ArrowDown: 1, ArrowUp: -1}[e.key]; if (d) { e.preventDefault(); step(d); } });
      bind();
    };
    wheel(hc, hours, '10', '시', true);
    wheel(mc, mins, '30', '분');
    choose([...ac.children], null, {role: 'radio', look: (s, on) => { s.classList.toggle('b', on); s.classList.toggle('tx', on); }, initial: 0});
  });
  const toHex = (h, s, v) => '#' + [5, 3, 1].map(n => { const k = (n + h / 60) % 6; return Math.round((v - v * s * Math.max(0, Math.min(k, 4 - k, 1))) * 255).toString(16).padStart(2, '0'); }).join('').toUpperCase();
  function toHsv(hex) {
    const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255), M = Math.max(r, g, b), d = M - Math.min(r, g, b);
    let h = !d ? 0 : M === r ? ((g - b) / d) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h *= 60;
    return [h < 0 ? h + 360 : h, M ? d / M : 0, M];
  }
  demo('color-picker', '판을 끌어 밝기와 채도를, 무지개 막대로 색상을 골라 보세요. HEX를 직접 써도 돼요.', art => {
    const pad = one(art, '.hl'), dot = one(pad, 'span'), hue = pad.nextElementSibling, swatch = one(art, '.row.g4 > span'), box = one(art, '.inp');
    const hex = field(box, 'HEX 색상');
    let [h, s, v] = toHsv('#E8573A');
    function paint(fromField) {
      pad.style.background = `linear-gradient(to top,#000,transparent),linear-gradient(to right,#fff,hsl(${h},100%,50%))`;
      dot.style.left = `calc(${s * 100}% - 4.5px)`;
      dot.style.top = `calc(${(1 - v) * 100}% - 4.5px)`;
      const c = toHex(h, s, v);
      swatch.style.background = c;
      if (!fromField) hex.value = c;
    }
    const at = (el, e) => { const r = el.getBoundingClientRect(); return [clamp((e.clientX - r.left) / r.width, 0, 1), clamp((e.clientY - r.top) / r.height, 0, 1)]; };
    const onPad = e => { [s, v] = at(pad, e); v = 1 - v; paint(); };
    const onHue = e => { h = at(hue, e)[0] * 359; paint(); };
    pointer(pad, e => { onPad(e); return {move: (x, y, ev) => onPad(ev)}; });
    pointer(hue, e => { onHue(e); return {move: (x, y, ev) => onHue(ev)}; });
    [pad, hue].forEach(el => el.classList.add('ux-act'));
    pad.setAttribute('aria-label', '채도와 밝기');
    hue.setAttribute('aria-label', '색상');
    hex.addEventListener('input', () => { const c = hex.value.trim().replace(/^#?/, '#'); if (/^#[0-9a-f]{6}$/i.test(c)) { [h, s, v] = toHsv(c); paint(true); } });
  });

  // Overlays: the drawing shows them open; they close the real way and come back from the strip.
  demo('modal', '바깥 어두운 곳이나 Esc, 취소로 닫아 보세요. 이메일을 쓰고 초대하기도 눌러져요.', art => {
    const body = one(art, '.scr .body'), ov = one(body, '.ov'), panel = one(body, '.m.lift'), [cancel, send] = all(panel, '.btn');
    const box = one(panel, '.inp'), email = field(box, '이메일', {from: null, placeholder: true});
    const m = layer(art, [ov, panel], {closers: [one(panel, '.ico.x'), cancel], scrim: ov, again: '모달 다시 열기', onOpen: () => email.focus()});
    act(send, () => {
      if (!/^\S+@\S+\.\S+$/.test(email.value)) { box.classList.add('e'); shake(box); email.focus(); return; }
      m.hide();
      atoast(body, '초대 메일을 보냈어요');
    });
    email.addEventListener('input', () => box.classList.remove('e'));
  });
  demo('alert-dialog', '바깥을 눌러도 닫히지 않아요. 두 버튼 중 하나로 결정해 보세요.', art => {
    const body = one(art, '.scr .body'), ov = one(body, '.ov'), panel = one(body, '.m.lift'), [keep, del] = all(panel, '.btn');
    const m = layer(art, [ov, panel], {closers: [keep], again: '다시 열기'});
    ov.addEventListener('click', () => shake(panel));
    act(del, () => { m.hide(); atoast(body, '프로젝트를 삭제했어요', {icon: 'trash'}); });
  });
  demo('side-sheet', '조건을 바꿔 적용하거나, 바깥을 눌러 시트를 닫아 보세요.', art => {
    const body = one(art, '.body'), ov = one(body, '.ov'), sheet = one(body, '.cpa-in'), rows = all(sheet, '.row.g4.tx'), [reset, apply] = all(sheet, '.btn');
    rows.forEach(r => toggle(r, null, {target: one(r, '.cb'), role: 'checkbox'}));
    const m = layer(art, [ov, sheet], {closers: [one(sheet, '.ico.x')], scrim: ov, again: '시트 다시 열기'});
    act(reset, () => rows.forEach(r => { one(r, '.cb').classList.remove('on'); r.setAttribute('aria-checked', false); }));
    act(apply, () => { const n = rows.filter(r => one(r, '.cb.on')).length; m.hide(); atoast(body, n ? `필터 ${n}개를 적용했어요` : '필터를 모두 껐어요'); });
  });
  // A sheet that can be dragged down by its top edge.
  function dragDown(sheet, close) {
    pointer(sheet, e => {
      if (e.target.closest('.ux-act')) return;
      sheet.style.transition = 'none';
      return {
        move: (x, y) => sheet.style.translate = `0 ${Math.max(0, y)}px`,
        end: (x, y) => { sheet.style.transition = ''; sheet.style.translate = ''; if (y > 24) close(); }
      };
    });
    sheet.classList.add('ux-drag');
  }
  demo('bottom-sheet', '시트를 아래로 끌어내리거나 바깥을 눌러 닫아 보세요. 공유 방법도 눌러져요.', art => {
    const ph = one(art, '.cpa-ph'), ov = one(ph, '.ov'), sheet = one(ph, '.cpa-in');
    const m = layer(art, [ov, sheet], {scrim: ov, again: '시트 다시 열기'});
    dragDown(sheet, m.hide);
    const said = {링크: '링크를 복사했어요', 메시지: '메시지로 보냈어요', 메일: '메일을 열어요', 더보기: '다른 앱을 골라요'};
    all(sheet, '.cpa-share').forEach(s => act(s, () => { m.hide(); atoast(ph, said[s.textContent.trim()]); }));
    act(one(sheet, '.row.g4'), () => { m.hide(); atoast(ph, '링크를 복사했어요'); });
  });
  demo('action-sheet', '할 일을 고르거나 취소를 눌러 시트를 닫아 보세요.', art => {
    const ph = one(art, '.cpa-ph'), ov = one(ph, '.ov'), sheet = one(ph, '.col.g4.hl'), [, ...opts] = all(sheet, '.cpa-as'), cancel = opts.pop();
    const m = layer(art, [ov, sheet], {closers: [cancel], scrim: ov, again: '시트 다시 열기'});
    const said = ['카메라를 열어요', '앨범을 열어요', '프로필 사진을 지웠어요'];
    opts.forEach((o, i) => act(o, () => { m.hide(); atoast(ph, said[i]); }));
  });
  demo('scrim', '어두운 스크림 층을 눌러 껐다 켜 보세요. 없으면 모달이 페이지와 섞여 보여요.', art => {
    const layerEl = one(art, '.cpa-layer.hl'), note = one(art, '.cpa-call small');
    layerEl.classList.add('ux-on');
    toggle(layerEl, on => {
      layerEl.style.background = on ? 'rgba(14,16,20,.55)' : 'transparent';
      layerEl.style.outlineStyle = on ? '' : 'dashed';
      note.textContent = on ? '검정 40~60%' : '없으면 경계가 흐려져요';
    }, {cls: 'ux-on', label: '스크림'});
  }, 'components');
  demo('hamburger-menu', '☰ 아이콘으로 메뉴를 열고, 항목을 고르거나 바깥을 눌러 닫아 보세요.', art => {
    const [left, right] = all(art, '.phone'), body = one(right, '.body'), ov = one(body, '.ov'), drawer = one(body, '.cpa-in');
    const m = layer(art, [ov, drawer], {closers: [one(drawer, '.ico.x')], scrim: ov, again: null});
    act(one(right, '.cpa-hdr .ico.menu'), m.show, '메뉴 열기');
    act(one(left, '.cpa-hdr .ctr'), () => { m.show(); pop(drawer); }, '메뉴 열기');
    choose(all(drawer, '.li'), () => setTimeout(m.hide, 180));
  });
  demo('toast', '목록 줄을 눌러 보관하면 토스트가 떠요. 사라지기 전에 실행 취소를 눌러 보세요.', art => {
    const body = one(art, '.scr .body'), rows = all(body, '.col.g0 > .row'), t = one(body, '.cpa-inv'), timer = one(t, '.cpa-timer');
    let last, wait;
    rows.forEach(r => act(r, () => {
      last = r;
      gone(r);
      pop(gone(t, false));
      restart([timer]);
      clearTimeout(wait);
      wait = later(t, 5000, () => gone(t));
    }, '이 메일 보관'));
    act(one(t, 'b'), () => { if (last) pop(gone(last, false)); last = null; gone(t); clearTimeout(wait); });
  });
  demo('alert', '× 를 눌러 알림을 닫아 보세요. 토스트와 달리 닫기 전까지 그 자리에 남아요.', art => {
    const alerts = all(art, '.cpa-alert');
    alerts.forEach(a => act(one(a, '.ico.x'), () => {
      gone(a);
      replay(art, '알림 되돌리기', () => alerts.forEach(x => pop(gone(x, false))));
    }, '알림 닫기'));
  });
  demo('banner', '× 로 배너를 닫거나 자세히를 눌러 보세요.', art => {
    const body = one(art, '.body'), bn = one(body, '.cpa-in');
    layer(art, [bn], {closers: [one(bn, '.ico.x')], again: '배너 다시 보기'});
    act(all(bn, 'b')[1], () => atoast(body, '프로모션 페이지로 이동해요', {icon: 'external'}));
  });
  demo('tooltip', '도구 버튼에 마우스를 올리거나 Tab으로 옮겨 보세요. 이름과 단축키가 떠요.', art => {
    const wrap = one(art, '.art > div'), tipEl = one(wrap, '.cpa-tip'), names = [['굵게', '⌘B'], ['기울임', '⌘I'], ['링크 넣기', '⌘K'], ['이미지', ''], ['더보기', '']];
    const btns = all(wrap, '.btn');
    btns.forEach((b, i) => {
      act(b, () => {}, names[i][0]);
      const show = () => {
        one(wrap, '.cur')?.remove();
        tipEl.innerHTML = esc(names[i][0]) + (names[i][1] ? `<span style="opacity:.6;margin-left:3px">${names[i][1]}</span>` : '');
        gone(tipEl, false);
        tipEl.style.left = b.offsetLeft + b.offsetWidth / 2 - tipEl.offsetWidth / 2 + 'px';
        btns.forEach(x => x.style.background = x === b ? 'var(--m-fill)' : '');
      };
      const hide = () => { gone(tipEl); b.style.background = ''; };
      b.addEventListener('pointerenter', show);
      b.addEventListener('focus', show);
      b.addEventListener('pointerleave', hide);
      b.addEventListener('blur', hide);
    });
  });
  demo('popover', '공유 버튼으로 팝오버를 열고 닫아 보세요. 안의 버튼과 스위치도 눌러져요.', art => {
    const trig = one(art, '.btn.o'), nub = one(art, '.cpa-nub'), panel = one(art, '.m.lift'), copy = one(panel, '.btn');
    const m = layer(art, [nub, panel], {again: null,
      onOpen: () => { trig.style.background = 'var(--surface-2)'; trig.setAttribute('aria-expanded', true); },
      onClose: () => { trig.style.background = ''; trig.setAttribute('aria-expanded', false); }});
    trig.setAttribute('aria-expanded', true);
    act(trig, () => m.open ? m.hide() : m.show());
    act(copy, () => { copy.textContent = '복사됨'; later(copy, 1400, () => copy.textContent = '복사'); });
    toggle(one(panel, '.sw'), null, {role: 'switch', label: '링크가 있으면 누구나 보기'});
    outside(art, [trig, panel], m.hide);
  });
  demo('dropdown-menu', '⋮ 버튼으로 메뉴를 열고 할 일을 골라 보세요. 방향키로도 움직여요.', art => {
    const row = one(art, '.m.row'), trig = one(row, '.btn'), menu = one(art, '.menu'), title = one(row, '.tx.b');
    menuOf(art, trig, menu, all(menu, '.li'), i => {
      if (i === 3) { gone(row); atoast(art, '파일을 삭제했어요', {icon: 'trash', undo: () => pop(gone(row, false))}); }
      else if (i === 1) { title.textContent = 'Q4 리포트 사본'; pop(row); }
      else atoast(art, i ? '공유 링크를 복사했어요' : '편집 화면을 열어요');
    }, {onOpen: () => trig.style.background = 'var(--m-fill-2)', onClose: () => trig.style.background = ''});
    trig.setAttribute('aria-label', '파일 메뉴');
  });
  demo('split-button', '왼쪽은 바로 실행하고, 오른쪽 화살표는 다른 방식을 고르는 메뉴를 열어요.', art => {
    const [main, arrow] = all(one(art, '.row.hl'), '.btn'), menu = one(art, '.m.lift'), items = all(menu, '.tx');
    act(main, () => atoast(art, `${main.textContent} 완료`));
    menuOf(art, arrow, menu, items, (i, it) => {
      main.textContent = it.textContent;
      items.forEach(x => { x.style.background = x === it ? 'var(--surface-2)' : ''; x.style.borderRadius = '4px'; });
      pop(main);
    });
    arrow.setAttribute('aria-label', '병합 방식 고르기');
  });
  // Chips typed into a drawn field: Enter adds one, × or Backspace removes one.
  function chipField(box, label, make) {
    const input = field(box, label);
    const bind = chip => act(one(chip, '.ico.x'), () => { chip.remove(); input.focus(); }, `${chip.textContent.trim()} 빼기`);
    all(box, '.chip').forEach(bind);
    input.addEventListener('keydown', e => {
      if (e.isComposing) return;
      if (e.key === 'Enter' && input.value.trim()) {
        e.preventDefault();
        const chip = make(input.value.trim());
        input.before(chip);
        bind(chip);
        pop(chip);
        input.value = '';
      }
      if (e.key === 'Backspace' && !input.value && input.previousElementSibling?.classList.contains('chip')) input.previousElementSibling.remove();
    });
  }
  function chipOf(text, style, before = '') {
    const chip = document.createElement('span');
    chip.className = 'chip';
    chip.style.cssText = style;
    chip.innerHTML = before;
    chip.append(text + ' ');
    chip.insertAdjacentHTML('beforeend', ico('x', 'xs'));
    return chip;
  }
  const checkChip = c => toggle(c, on => { one(c, '.ico.check')?.remove(); if (on) c.insertAdjacentHTML('afterbegin', ico('check', 'xs')); });
  demo('chip', '필터 칩을 켜고 꺼 보세요. 입력 칸에 글자를 쓰고 Enter를 누르면 칩이 생겨요.', art => {
    const [filters, inputs] = all(art, '.col.g3');
    all(filters, '.chip').forEach(checkChip);
    chipField(one(inputs, '.inp'), '기술 태그', t => chipOf(t, 'height:16px;padding:0 4px 0 7px;background:var(--m-fill);border-color:transparent'));
  });
  demo('multi-select', '이름을 쓰고 Enter로 담당자를 더하거나 × 로 빼 보세요.', art => {
    let n = 0;
    chipField(one(art, '.inp'), '담당자 이름', t => chipOf(t, 'height:16px;padding:0 4px 0 2px;gap:3px',
      `<span class="av sm ${['c3', 'c4', 'c5'][n++ % 3]}" style="width:12px;height:12px"></span>`));
  });
  demo('badge-tag-chip', '셋 다 눌러 보세요. 배지는 읽기만, 태그는 이동, 칩은 켜고 꺼져요.', art => {
    const [b, t, c] = all(art, '.half');
    checkChip(one(c, '.chip'));
    act(one(t, '.cpa-tag'), () => atoast(art, '#디자인 글 모음으로 이동해요', {icon: 'tag'}));
    one(b, '.badge').addEventListener('click', e => shake(e.currentTarget));
  });
  const states = [['g', '완료'], ['a', '대기'], ['r', '실패'], ['', '초안']];
  function cycleBadge(bd) {
    let i = states.findIndex(([, t]) => bd.textContent.trim() === t);
    act(bd, () => {
      i = (i + 1) % states.length;
      bd.classList.remove('g', 'a', 'r');
      if (states[i][0]) bd.classList.add(states[i][0]);
      bd.innerHTML = `<i class="d"></i>${states[i][1]}`;
      pop(bd);
    }, '상태 바꾸기');
  }
  demo('badge', '상태 배지를 누르면 다음 상태로 바뀌어요. 색과 글자가 함께 바뀌어요.', art => all(art, '.badge').forEach(cycleBadge));
  demo('notification-badge', '아이콘을 눌러 알림을 확인하면 배지가 사라지고, 다시 누르면 새 알림이 와요.', art => {
    all(art, '.col.g8 > span:first-child').forEach((h, i) => {
      const dot = one(h, '.cnt, .abs');
      let n = [3, 1, 120][i];
      act(h, () => {
        if (shown(dot)) return gone(dot);
        n++;
        if (i !== 1) dot.textContent = n > 99 ? '99+' : n;
        pop(gone(dot, false));
      }, ['알림', '메시지', '메일'][i]);
    });
  });
  demo('tabs', '탭을 눌러 보세요. 밑줄형과 알약형 모두 하나만 골라져요.', art => {
    const lines = all(art, '.tabs + .col .ln');
    choose(all(art, '.tab'), i => lines.forEach((l, n) => l.style.setProperty('--w', [[90, 72], [64, 80], [84, 40], [50, 76]][i][n] + '%')), {role: 'tab'});
    choose(all(art, '.cpa-pill'), null, {role: 'tab'});
  });
  const shuffle = (box, i) => {
    all(box, '.av').forEach((a, n) => a.className = 'av sm ' + ['c2', 'c3', '', 'c4', 'c5'][(i + n) % 5]);
    all(box, '.ln').forEach((l, n) => l.style.setProperty('--w', 35 + (i * 17 + n * 23) % 50 + '%'));
    pop(box);
  };
  demo('bottom-tab-bar', '아래 탭을 눌러 화면을 바꿔 보세요. 지금 화면의 탭이 진하게 표시돼요.', art => {
    const feed = one(art, '.cpa-ph > .col');
    choose(all(art, '.cpa-tbar > span'), i => shuffle(feed, i), {role: 'tab'});
  }, 'components');
  const trends = ['M2 20 L20 26 L38 14 L56 22 L74 8 L92 18 L118 12', 'M2 28 L20 22 L38 25 L56 12 L74 16 L92 6 L118 10',
    'M2 30 L20 24 L38 18 L56 20 L74 12 L92 10 L118 4', 'M2 24 L20 28 L38 20 L56 16 L74 18 L92 12 L118 6'];
  const segLook = (s, on) => {
    s.classList.toggle('b', on);
    s.style.background = on ? 'var(--surface)' : '';
    s.style.boxShadow = on ? 'var(--m-sh)' : '';
    s.style.borderRadius = on ? s.style.borderRadius || '6px' : s.style.borderRadius;
  };
  demo('segmented-control', '일·주·월·년을 눌러 같은 그래프를 다른 기간으로 보세요.', art => {
    const path = one(art, 'svg path');
    choose(all(art, '.row.hl > span'), i => path.setAttribute('d', trends[i]), {look: segLook, initial: 1});
  });
  // Single-open disclosure: opening one section closes the others, so the card never overflows.
  function sections(list, icon) {
    list.forEach(([head, body]) => {
      head.setAttribute('aria-expanded', shown(body));
      act(head, () => {
        const open = !shown(body);
        list.forEach(([h, b]) => { gone(b, !(open && h === head)); h.setAttribute('aria-expanded', open && h === head); icon(h, open && h === head); });
        if (open) pop(body);
      });
    });
  }
  demo('accordion', '제목 줄을 눌러 펼치고 접어 보세요. 안의 체크박스도 눌러져요.', art => {
    const box = one(art, '.m'), [price, cat, brand] = box.children;
    const body = opts => `<div class="col g4 ux-gone" style="padding:2px 9px 8px">${opts.map(o => `<span class="row g4 tx"><span class="cb"></span>${o}</span>`).join('')}</div>`;
    price.insertAdjacentHTML('afterend', body(['5만 원 이하', '5~10만 원']));
    brand.insertAdjacentHTML('afterend', body(['무인양품', '이케아']));
    sections([[price, price.nextElementSibling], [cat.firstElementChild, cat.lastElementChild], [brand, brand.nextElementSibling]], (h, open) => {
      const i = one(h, '.ico');
      i.className = 'ico sm ' + (open ? 'chev-up' : 'chev-down');
      i.style.transform = open ? '' : 'rotate(-90deg)';
      i.style.color = open ? '' : 'var(--muted)';
    });
    all(box, '.row.g4.tx').forEach(r => toggle(r, null, {target: one(r, '.cb'), role: 'checkbox'}));
  });
  demo('faq', '질문을 누르면 답이 펼쳐지고, 다른 질문을 열면 앞의 답은 접혀요.', art => {
    const list = one(art, '.col.g0.hl');
    const answers = ['', '네. 설정에서 바로 해지하고, 남은 기간은 그대로 써요.', '네. 녹음은 모두 암호화해서 보관해요.', '한국어, 영어, 일본어를 지원해요.'];
    const items = [...list.children].map((it, i) => {
      if (!i) return [it.firstElementChild, it.lastElementChild];
      const q = one(it, '.tx').textContent, col = document.createElement('div');
      col.className = 'col g4';
      col.style.cssText = it.style.cssText;
      col.innerHTML = `<span class="row between tx b">${esc(q)}${ico('plus')}</span><span class="tx wrap mute ux-gone" style="font-size:9px;line-height:1.45">${answers[i]}</span>`;
      it.replaceWith(col);
      return [col.firstElementChild, col.lastElementChild];
    });
    sections(items, (h, open) => one(h, '.ico').className = 'ico sm ' + (open ? 'minus' : 'plus'));
  });
  demo('spinner', '가운데 원형 진행과 오른쪽 버튼을 눌러 보세요.', art => {
    const [, circ, inBtn] = all(art, '.row > .col'), ring = all(circ, 'circle')[1], pct = one(circ, 'b'), btn = one(inBtn, '.btn');
    act(circ.firstElementChild, () => run(ring, 1800, p => { ring.setAttribute('stroke-dasharray', `${(94.3 * p).toFixed(1)} 94.3`); pct.textContent = Math.round(p * 100) + '%'; }), '진행률 다시 보기');
    act(btn, () => {
      const done = !btn.dataset.done;
      btn.dataset.done = done ? 1 : '';
      btn.innerHTML = done ? ico('check', 'xs') + '저장됨' : '<span class="spin"></span>저장 중…';
      btn.style.opacity = done ? '1' : '.75';
    });
  });
  // Loading → loaded. Pressing again shows the wait once more, then the content.
  function loads(el, loaded, ms = 1000) {
    const waiting = el.innerHTML;
    let full = false;
    el.setAttribute('aria-busy', true);
    const fill = () => { full = true; el.innerHTML = loaded; el.setAttribute('aria-busy', false); pop(el); };
    act(el, () => {
      if (!full) return fill();
      full = false;
      el.innerHTML = waiting;
      el.setAttribute('aria-busy', true);
      later(el, ms, () => full || fill());
    }, '불러오기');
  }
  demo('skeleton', '카드를 누르면 내용이 채워지고, 다시 누르면 불러오는 모습부터 반복해요.', art => loads(one(art, '.m'),
    '<div class="row g8"><span class="av" style="width:28px;height:28px">지</span><span class="col g2 grow"><span class="tx b">김지훈</span><span class="tx s mute">2시간 전</span></span></div>' +
    '<span class="img" style="height:46px;border-radius:6px"></span><span class="tx wrap" style="font-size:9px;line-height:1.45">주말에 다녀온 제주 바다 사진이에요. 물빛이 정말 좋았어요.</span>'));
  demo('progress-bar', '위쪽 막대를 누르면 업로드가 끝까지 진행돼요.', art => {
    const half = one(art, '.half'), fill = one(half, '.bar i'), [label, pct] = all(half, '.row .tx'), note = one(half, '.col > .tx.s');
    let p = 62;
    act(half, () => {
      const from = p >= 100 ? 0 : p;
      run(half, (100 - from) * 40, t => {
        p = Math.round(from + (100 - from) * t);
        fill.style.setProperty('--v', p + '%');
        pct.textContent = p + '%';
        label.textContent = p < 100 ? '업로드 중…' : '업로드 완료';
        note.textContent = p < 100 ? `3개 중 ${p < 34 ? 1 : p < 67 ? 2 : 3}번째 · 약 ${Math.ceil((100 - p) / 4)}초 남음` : '파일 3개를 올렸어요';
      });
    }, '업로드 진행');
  });
  demo('loading-button', '저장을 눌러 보세요. 저장하는 동안에는 다시 눌러도 반응하지 않아요.', art => {
    const [b, off] = all(art, '.btn');
    let busy = true;
    const save = () => {
      busy = true;
      b.innerHTML = '<span class="spin"></span>저장 중…';
      later(b, 1500, () => { busy = false; b.innerHTML = ico('check', 'xs') + '저장됨'; later(b, 1400, () => busy || (b.textContent = '저장')); });
    };
    act(b, () => busy ? shake(b) : save());
    whenSeen(b, () => later(b, 900, () => { busy = false; b.textContent = '저장'; }));
    tip(off, '필수 항목을 채우면 눌러져요', art);
  });
  demo('pagination', '페이지 번호나 화살표를 눌러 이동해 보세요.', art => {
    const [prev, a, b, c, dots, last, next] = all(art, '.cpa-pg'), range = one(art, '.row.between > .tx'), lines = all(art, '.m > .row .ln');
    let p = 2;
    function paint() {
      const s = clamp(p - 1, 1, 9);
      [a, b, c].forEach((x, i) => x.textContent = s + i);
      [a, b, c, last].forEach(x => { x.classList.toggle('on', +x.textContent === p); x.setAttribute('aria-current', +x.textContent === p ? 'page' : 'false'); });
      gone(dots, s + 2 >= 11);
      range.textContent = `${(p - 1) * 20 + 1}–${p * 20} / 240`;
      lines.forEach((l, i) => l.style.setProperty('--w', 14 + (p * 13 + i * 29) % 30 + '%'));
    }
    [a, b, c, last].forEach(x => act(x, () => { p = +x.textContent; paint(); }));
    act(prev, () => { p = Math.max(1, p - 1); paint(); }, '이전 페이지');
    act(next, () => { p = Math.min(12, p + 1); paint(); }, '다음 페이지');
  });
  demo('load-more', '왼쪽은 더 보기를 누르고, 오른쪽은 목록 위에서 아래로 스크롤해 보세요.', art => {
    const [left, right] = all(art, '.half'), grid = one(left, 'div[style*="grid"]'), more = one(left, '.btn');
    act(more, () => {
      if (more.classList.contains('dis')) return;
      more.innerHTML = '<span class="spin"></span>';
      later(more, 600, () => {
        for (let i = 0; i < 2; i++) pop(grid.appendChild(grid.children[i].cloneNode(true)));
        more.textContent = '모두 봤어요';
        more.classList.add('dis');
      });
    });
    const feed = one(right, '.col'), spin = feed.lastElementChild;
    let busy = false, n = 0;
    const more2 = () => {
      if (busy) return;
      busy = true;
      later(feed, 650, () => {
        const row = feed.children[n++ % 2 ? 2 : 0].cloneNode(true);
        spin.before(row);
        pop(row);
        feed.firstElementChild.remove();
        busy = false;
      });
    };
    right.addEventListener('wheel', e => { if (e.deltaY > 0) { e.preventDefault(); more2(); } }, {passive: false});
    pointer(right, () => ({end: (x, y) => y < -10 && more2()}));
    act(spin.parentElement === feed ? spin : feed, more2, '더 불러오기');
  });
  demo('resizable-panels', '가운데 손잡이를 좌우로 끌거나 방향키로 패널 너비를 바꿔 보세요.', art => {
    const body = one(art, '.body'), side = body.children[0], grip = one(body.children[1], '.hl'), hint = one(art, '.scr > .abs');
    let w = 78;
    grip.tabIndex = 0;
    grip.classList.add('ux-act', 'ux-knob', 'ux-col');
    grip.setAttribute('role', 'separator');
    grip.setAttribute('aria-orientation', 'vertical');
    grip.setAttribute('aria-label', '왼쪽 패널 너비');
    const set = v => { w = Math.round(clamp(v, 40, 150)); side.style.width = w + 'px'; grip.setAttribute('aria-valuenow', w); gone(hint); };
    pointer(grip, () => { const w0 = w; return {move: dx => set(w0 + dx)}; });
    grip.addEventListener('keydown', e => { const d = {ArrowRight: 8, ArrowLeft: -8}[e.key]; if (d) { e.preventDefault(); set(w + d); } });
  });
  demo('sortable-list', '왼쪽 손잡이를 끌어 순서를 바꿔 보세요. 손잡이에서 위아래 방향키로도 옮겨져요.', art => {
    const list = one(art, '.col'), line = one(list, ':scope > div:not(.m)'), floating = one(list, '.abs');
    let settled = false;
    // The drawing shows a row mid-drag; the first touch drops it where the line is.
    function settle() {
      if (settled) return;
      settled = true;
      floating.className = 'm flat row g4';
      floating.style.cssText = 'padding:5px 6px';
      one(floating, '.ico').classList.remove('hl-t');
      one(floating, '.tx').classList.replace('b', 'tx');
      line.replaceWith(floating);
      line.style.margin = '1px 0';
      gone(line);
      list.append(line);
    }
    const rows = () => all(list, ':scope > .m');
    function lift(row, on) {
      row.classList.toggle('hl', on);
      row.classList.toggle('ux-lifted', on);
    }
    for (const row of [...all(list, ':scope > .m')]) {
      const grip = one(row, '.ico.grip');
      grip.tabIndex = 0;
      grip.classList.add('ux-act', 'ux-grip');
      grip.setAttribute('role', 'button');
      grip.setAttribute('aria-label', one(row, '.tx').textContent + ' 옮기기');
      pointer(grip, () => {
        settle();
        lift(row, true);
        let target = null;
        return {
          move(dx, dy, ev) {
            row.style.translate = `0 ${dy}px`;
            const others = rows().filter(r => r !== row);
            target = others.find(r => { const b = r.getBoundingClientRect(); return ev.clientY < b.top + b.height / 2; }) || null;
            if (target) target.before(line); else others.at(-1).after(line);
            gone(line, false);
          },
          end() { row.style.translate = ''; lift(row, false); if (shown(line)) line.replaceWith(row); gone(line); list.append(line); pop(row); }
        };
      });
      grip.addEventListener('keydown', e => {
        const d = {ArrowUp: -1, ArrowDown: 1}[e.key];
        if (!d) return;
        e.preventDefault();
        settle();
        const r = rows(), i = r.indexOf(row), to = r[i + d];
        if (to) { if (d < 0) to.before(row); else to.after(row); grip.focus(); pop(row); }
      });
      act(one(row, '.cb'), e => { e.stopPropagation(); one(row, '.cb').classList.toggle('on'); }, '완료');
    }
  });
  demo('fab', '오른쪽 아래 + 버튼을 누르면 새 글이 맨 위에 생겨요.', art => {
    const body = one(art, '.phone .body'), fab = one(body, '.btn.round');
    act(fab, () => {
      const post = document.createElement('div');
      post.className = 'row g4';
      post.innerHTML = '<span class="av sm c4"></span><span class="lines"><span class="ln t sub" style="--w:55%"></span><span class="ln s" style="--w:35%"></span></span>';
      body.prepend(post);
      pop(post);
      const rest = [...body.children].filter(k => k !== fab);
      if (rest.length > 7) rest.at(-1).remove();
    }, '새 글 쓰기');
  });
  demo('speed-dial', '× 로 접고 + 로 펼쳐서 사진이나 파일을 골라 보세요.', art => {
    const body = one(art, '.phone .body'), ov = one(body, '.ov'), dial = one(body, '.col.abs'), rows = all(dial, ':scope > .row'), main = one(dial, ':scope > .btn');
    const set = open => {
      rows.forEach(r => gone(r, !open));
      gone(ov, !open);
      main.innerHTML = ico(open ? 'x' : 'plus', '');
      main.setAttribute('aria-expanded', open);
      if (open) rows.forEach(pop);
    };
    act(main, () => set(!shown(ov)), '빠른 추가');
    rows.forEach(r => act(r, () => { set(false); atoast(art, `${r.textContent.trim()}을 추가해요`); }));
    ov.addEventListener('click', () => set(false));
    art.addEventListener('keydown', e => { if (e.key === 'Escape' && shown(ov)) { e.stopPropagation(); set(false); } });
    main.setAttribute('aria-expanded', true);
  });
  demo('inline-edit', '위 제목을 누르면 아래 칸에서 바로 고쳐요. ✓ 나 Enter로 저장, × 나 Esc로 취소해요.', art => {
    const [, view, , , edit] = art.querySelector(':scope > .col').children, title = one(view, '.tx'), [ok, no] = all(edit, '.btn');
    const input = field(one(edit, '.inp'), '캠페인 이름');
    const save = () => { const v = input.value.trim(); if (!v) return shake(input.parentElement); title.textContent = v; pop(view); };
    const cancel = () => { input.value = title.textContent; input.select(); };
    act(view, () => { one(view, '.ico.cursor')?.remove(); input.focus(); input.select(); }, '제목 고치기');
    act(ok, save, '저장');
    act(no, cancel, '취소');
    input.addEventListener('keydown', e => {
      if (e.isComposing) return;
      if (e.key === 'Enter') save();
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cancel(); }
    });
  });

  /* ===== Foundations ===== */
  demo('truncation', '잘린 글을 누르면 전체가 펼쳐지고, 다시 누르면 접혀요.', art => {
    const [a, b] = all(art, '.m'), t1 = one(a, '.tx.b'), t2 = one(b, '.tx.wrap');
    toggle(a, on => { t1.style.whiteSpace = on ? 'normal' : ''; t1.style.overflow = on ? 'visible' : 'hidden'; }, {cls: 'ux-on'});
    toggle(b, on => t2.style.webkitLineClamp = on ? 'unset' : '2', {cls: 'ux-on'});
  });
  demo('scrim', '어두운 스크림을 누르면 대화상자가 닫혀요. 취소와 삭제도 눌러 보세요.', art => {
    const body = one(art, '.body'), dlg = one(body, '.m.lift');
    layer(art, [one(body, '.ov'), dlg, one(art, '.callout')], {closers: all(dlg, '.btn'), scrim: one(body, '.ov'), again: '다시 열기'});
  }, 'foundations');
  demo('progressive-disclosure', '고급 설정을 눌러 접고 펼쳐 보세요. 안의 스위치도 켜고 꺼져요.', art => {
    const head = one(art, '.row.hl-t'), adv = one(art, '.col.hl-s'), chev = one(head, '.ico');
    head.setAttribute('aria-expanded', true);
    act(head, () => {
      const open = !shown(adv);
      pop(gone(adv, !open));
      chev.style.transform = open ? '' : 'rotate(-90deg)';
      head.setAttribute('aria-expanded', open);
    });
    all(adv, '.row.between').forEach(r => toggle(r, null, {target: one(r, '.sw'), role: 'switch'}));
    field(one(art, '.inp'), '파일 이름', {from: null});
  });
  demo('padding-vs-gap', '빗금 간격을 위아래로 끌어 카드 사이를 넓혀 보세요. 오른쪽처럼 사이가 안쪽보다 넓어야 묶음이 나뉘어 보여요.', art =>
    all(art, '.half').forEach(h => stretch(all(h, '.fd-sp'), {min: 2, max: 30, label: v => v})));
  demo('proximity-spacing', '라벨 아래 간격과 묶음 사이 간격을 끌어 바꿔 보세요. 묶음 사이가 넓어야 짝이 분명해요.', art =>
    all(art, '.half').forEach(h => {
      const gaps = all(h, '.fd-sp'), after = sel => gaps.filter(g => g.previousElementSibling.matches(sel));
      stretch(after('.lbl'), {min: 0, max: 24});
      stretch(after('.inp'), {min: 0, max: 30});
    }));
  demo('whitespace', '빗금 여백을 끌어 줄여 보세요. 여백이 줄면 같은 내용도 답답해 보여요.', art => {
    const area = one(art, '.fd-hatch'), box = area.firstElementChild;
    let pad = 6;
    const set = v => { pad = clamp(v, 6, 60); box.style.padding = `${pad}px ${pad * 1.6}px`; };
    area.classList.add('ux-act', 'ux-stretch', 'ux-xy');
    area.tabIndex = 0;
    area.setAttribute('role', 'slider');
    area.setAttribute('aria-label', '여백');
    pointer(area, () => { const p0 = pad; return {move: (dx, dy) => set(p0 + Math.max(Math.abs(dx), Math.abs(dy)) * Math.sign(dx + dy) * .6)}; });
    area.addEventListener('keydown', e => { const d = {ArrowUp: 4, ArrowRight: 4, ArrowDown: -4, ArrowLeft: -4}[e.key]; if (d) { e.preventDefault(); set(pad + d); } });
  });
  demo('gutter', '카드 사이 빗금을 좌우로 끌어 거터를 넓히고 좁혀 보세요.', art => stretch(all(art, '.fd-hatch'), {axis: 'x', min: 0, max: 40}));
  demo('nested-radius', '오른쪽 안쪽 여백(10)을 좌우로 끌어 보세요. 안쪽 모서리가 22 − 여백으로 따라 바뀌어요.', art => {
    const half = all(art, '.half')[1], outer = one(half, '.hl').parentElement, inner = one(half, '.hl'), note = one(half, '.fd-k');
    stretch([one(half, '.dim-x')], {axis: 'x', min: 2, max: 20, onChange: p => {
      outer.style.padding = p + 'px';
      inner.style.borderRadius = 22 - p + 'px';
      note.textContent = `${22 - p} = 22 − ${p}`;
    }});
  });
  const cycle = (el, values, fn) => { let i = 0; act(el, () => { i = (i + 1) % values.length; fn(values[i]); pop(el); }); };
  demo('line-height', '주황 숫자를 눌러 행간을 바꿔 보세요. 제목은 좁게, 본문은 넉넉하게가 읽기 편해요.', art => {
    all(art, '.row.start').forEach((row, i) => {
      const pill = one(row, '.fd-pill'), text = one(row, '.fd-rule'), size = i ? 10.5 : 17;
      cycle(pill, i ? [1.7, 2, 1.2, 1.5] : [1.2, 1.5, 1], v => { pill.textContent = v.toFixed(1); text.style.setProperty('--lh', size * v + 'px'); });
    });
  });
  demo('leading', '빗금 띠를 위아래로 끌어 줄 사이 간격을 바꿔 보세요.', art => {
    const box = one(art, '.art > div'), band = one(box, '.fd-hatch');
    stretch([band], {min: 4, max: 30, onChange: g => {
      const lh = g + 21;
      box.style.lineHeight = lh + 'px';
      band.style.top = (lh + 17) / 2 - 4.5 + 'px';
    }});
  });
  demo('letter-spacing', '오른쪽 주황 값을 눌러 자간을 바꿔 보세요. 큰 제목은 좁게, 작은 대문자는 넓게가 좋아요.', art => {
    const [h, cap] = all(art, '.fd-pill.sub');
    cycle(h, [-0.03, -0.06, 0, 0.03], v => { h.textContent = (v < 0 ? '−' : '+') + Math.abs(v) + 'em'; h.parentElement.firstElementChild.style.letterSpacing = v - .01 + 'em'; });
    cycle(cap, [0.1, 0.2, 0, 0.05], v => { cap.textContent = '+' + v + 'em'; cap.parentElement.firstElementChild.style.letterSpacing = v + .04 + 'em'; });
  });
  demo('tracking', '주황 글자를 좌우로 끌어 자간을 넓히고 좁혀 보세요.', art => {
    const word = one(art, '.hl-t'), note = one(art, '.fd-k.sub');
    let ls = .3;
    const set = v => { ls = Math.round(clamp(v, -.08, .5) * 100) / 100; word.style.letterSpacing = ls + 'em'; note.textContent = (ls < 0 ? '−' : '+') + Math.abs(ls) + 'em'; };
    word.classList.add('ux-act', 'ux-stretch', 'ux-x');
    word.tabIndex = 0;
    word.setAttribute('role', 'slider');
    word.setAttribute('aria-label', '자간');
    pointer(word, () => { const l0 = ls; return {move: dx => set(l0 + dx / 200)}; });
    word.addEventListener('keydown', e => { const d = {ArrowRight: .02, ArrowLeft: -.02}[e.key]; if (d) { e.preventDefault(); set(ls + d); } });
  });
  demo('hit-area', '글자 바깥 빗금 영역을 눌러 보세요. 보이는 글자보다 넓게 눌려요.', art => {
    const area = one(art, '.fd-hatch'), link = one(area, '.btn'), finger = one(area, '.finger');
    act(area, e => {
      const k = zoomOf(area), r = area.getBoundingClientRect();
      if (e.clientX) { finger.style.left = (e.clientX - r.left) / k - 11 + 'px'; finger.style.top = (e.clientY - r.top) / k - 11 + 'px'; finger.style.right = finger.style.bottom = 'auto'; }
      pop(finger);
      link.style.background = 'var(--blue-soft)';
      later(link, 260, () => link.style.background = 'var(--surface)');
      atoast(art, '자세히 보기를 눌렀어요', {ms: 1400});
    }, '자세히 보기');
  });

  /* ===== Layouts ===== */
  demo('hamburger-drawer', '☰ 를 눌러 메뉴를 열고, 항목을 고르거나 바깥을 눌러 닫아 보세요.', art => {
    const [left, right] = all(art, '.phone'), body = one(right, '.body'), ov = one(body, '.ov'), drawer = one(body, '.col.hl-s');
    const m = layer(art, [ov, drawer], {scrim: ov, again: null});
    act(one(right, '.ico.menu'), m.show, '메뉴 열기');
    act(one(left, '.ico.menu'), () => { m.show(); pop(drawer); }, '메뉴 열기');
    choose(all(drawer, '.ly-si'), () => setTimeout(m.hide, 180));
  });
  demo('tabs-nav', '탭을 눌러 화면을 바꾸고, 할 일 체크박스도 눌러 보세요.', art => {
    const rows = all(art, '.ly-row');
    choose(all(art, '.tab'), i => shuffle(rows[0].parentElement, i), {role: 'tab'});
    rows.forEach(r => toggle(r, null, {target: one(r, '.cb'), role: 'checkbox', label: '할 일'}));
  });
  demo('bottom-tab-bar', '아래 탭을 눌러 화면을 바꿔 보세요.', art => {
    const content = one(art, '.body > .col');
    choose(all(art, '.ly-tabbar > span'), i => shuffle(content, i), {role: 'tab'});
  }, 'layouts');
  demo('touch-target', '하트를 눌러 보세요. 점선이 누를 수 있는 범위예요.', art =>
    all(art, '.ly-tt').forEach((t, i) => toggle(t, on => { const h = one(t, '.ico'); h.classList.toggle('heart', !on); h.classList.toggle('heart-f', on); h.style.color = on ? 'var(--red)' : ''; pop(h); },
      {cls: 'ux-on', label: ['44pt 좋아요', '48dp 좋아요', '24px 좋아요'][i]})));
  // A drawn frame whose width can be dragged; the frame lays itself out again at each width.
  function resizable(el, {min, max, onChange, label = '너비'}) {
    let w = el.getBoundingClientRect().width / zoomOf(el);
    const set = v => { w = Math.round(clamp(v, min, max)); el.style.width = w + 'px'; el.setAttribute('aria-valuenow', w); onChange(w); };
    el.classList.add('ux-act', 'ux-stretch', 'ux-x');
    el.tabIndex = 0;
    el.setAttribute('role', 'slider');
    el.setAttribute('aria-label', label);
    pointer(el, () => { const w0 = w; return {move: dx => set(w0 + dx)}; });
    el.addEventListener('keydown', e => { const d = {ArrowRight: 6, ArrowLeft: -6}[e.key]; if (d) { e.preventDefault(); set(w + d); } });
    return set;
  }
  demo('auto-fill-grid', '틀을 좌우로 끌어 폭을 바꿔 보세요. 카드 최소 폭에 맞춰 열 수가 저절로 바뀌어요.', art => {
    const labels = all(art, '.row.g8 + .row .tx');
    all(art, '.ly-fr').forEach((fr, i) => resizable(fr, {min: 30, max: 150, onChange: w => {
      const n = Math.max(1, Math.floor((w - 4) / 40));
      fr.style.gridTemplateColumns = `repeat(${n},1fr)`;
      labels[i].textContent = n + '열';
      labels[i].style.width = w + 'px';
    }}));
  });
  demo('card-grid', '격자를 좌우로 끌어 폭을 줄여 보세요. 폭에 따라 3열, 2열, 1열이 돼요.', art => {
    const wf = one(art, '.wf');
    resizable(wf, {min: 60, max: wf.getBoundingClientRect().width / zoomOf(wf), onChange: w => {
      const n = w >= 150 ? 3 : w >= 95 ? 2 : 1;
      wf.style.gridTemplateColumns = `repeat(${n},1fr)`;
      wf.style.gridTemplateRows = `repeat(${6 / n},1fr)`;
    }});
  });
  demo('column-drop', '틀을 좌우로 끌어 보세요. 좁아질수록 열이 하나씩 아래로 떨어져요.', art => {
    all(art, '.ly-fr').forEach(fr => {
      const label = fr.nextElementSibling;
      resizable(fr, {min: 28, max: 110, onChange: w => {
        const n = w >= 80 ? 4 : w >= 46 ? 2 : 1;
        fr.style.gridTemplateColumns = `repeat(${n},1fr)`;
        label.textContent = n + '열';
      }});
    });
  });
  demo('container-query-card', '왼쪽 틀을 좌우로 끌어 보세요. 카드가 자기 틀이 넓으면 가로로, 좁으면 세로로 바뀌어요.', art => {
    const [narrow, wide] = all(art, '.ly-cq');
    const tall = '<div class="img" style="height:26px"></div><span class="ln t"></span><span class="ln s" style="--w:70%"></span>';
    const flat = '<div class="img" style="width:46px;height:40px;flex:none"></div><div class="col g3 grow" style="justify-content:center"><span class="ln t" style="--w:70%"></span><span class="ln s"></span><span class="ln s" style="--w:60%"></span></div>';
    const lay = (cq, w) => {
      const card = one(cq, '.m'), row = w >= 110, was = card.classList.contains('row');
      if (row === was) return;
      card.className = `m flat hl-s ${row ? 'row g4' : 'col g3'}`;
      card.style.alignItems = row ? 'stretch' : '';
      card.innerHTML = row ? flat : tall;
      one(cq, '.callout').textContent = row ? '넓음 → 가로' : '좁음 → 세로';
      pop(card);
    };
    const total = narrow.getBoundingClientRect().width / zoomOf(narrow) + wide.getBoundingClientRect().width / zoomOf(wide);
    wide.style.flex = '1';
    resizable(narrow, {min: 50, max: total - 50, onChange: w => { lay(narrow, w); lay(wide, total - w); }});
  });
  demo('split-screen', '가운데 주황 선을 좌우로 끌어 두 영역의 비율을 바꿔 보세요.', art => {
    const scr = one(art, '.scr'), [text, img] = one(scr, '.body').children, line = one(scr, '.ly-split'), note = one(scr, '.callout');
    let r = .5;
    const set = v => {
      r = clamp(v, .25, .75);
      text.style.flex = r;
      img.style.flex = 1 - r;
      line.style.left = r * 100 + '%';
      const a = Math.round(r * 10), b = 10 - a;
      note.textContent = `${a} : ${b}`;
    };
    line.classList.add('ux-act', 'ux-stretch', 'ux-x', 'ux-wide');
    line.tabIndex = 0;
    line.setAttribute('role', 'slider');
    line.setAttribute('aria-label', '왼쪽 비율');
    pointer(line, () => { const r0 = r, w = scr.offsetWidth; return {move: dx => set(r0 + dx / w)}; });
    line.addEventListener('keydown', e => { const d = {ArrowRight: .05, ArrowLeft: -.05}[e.key]; if (d) { e.preventDefault(); set(r + d); } });
  });

  /* ===== Patterns ===== */
  const words = ['키보드 무선', '키보드 손목 받침', '키보드 커버', '무선 마우스', '마우스 패드', '모니터암'];
  demo('search-suggest', '검색어를 바꿔 입력해 보세요. 추천어가 좁혀지고, 최근 검색은 × 로 지워요.', art => {
    const box = one(art, '.inp'), menu = one(art, '.menu'), recent = all(menu, '.li').slice(0, 2), split = one(menu, '.divider');
    const input = field(box, '검색');
    recent.forEach(li => {
      act(one(li, '.ico.x'), () => { li.remove(); if (!one(menu, '.li .ico.clock')) { one(menu, '.tx.s')?.remove(); split?.remove(); } }, '최근 검색 지우기');
      act(li, () => { input.value = li.textContent.trim(); input.dispatchEvent(new Event('input')); });
    });
    const list = () => all(menu, '.li[data-v]');
    let active = 0;
    function render() {
      const q = input.value.trim();
      list().forEach(li => li.remove());
      all(menu, '.li:not(:has(.ico.clock))').forEach(li => li.remove());
      const hits = words.filter(w => q && w.startsWith(q)).slice(0, 3);
      menu.insertAdjacentHTML('beforeend', hits.map(w => `<span class="li" data-v>${ico('search')}<span>${esc(q)}<b>${esc(w.slice(q.length))}</b></span></span>`).join(''));
      active = 0;
      list().forEach((li, i) => act(li, () => { input.value = words.filter(w => w.startsWith(q))[i]; render(); }));
      paint();
      gone(split, !hits.length || !one(menu, '.ico.clock'));
    }
    const paint = () => list().forEach((li, i) => li.classList.toggle('on', i === active));
    input.addEventListener('input', render);
    input.addEventListener('keydown', e => {
      const d = {ArrowDown: 1, ArrowUp: -1}[e.key], n = list().length;
      if (d && n) { e.preventDefault(); active = (active + d + n) % n; paint(); }
      if (e.key === 'Enter' && !e.isComposing && n) list()[active].click();
    });
  });
  demo('search-no-results', '‘블루투스 키보드’ 제안이나 아래 칩을 눌러 결과를 되살려 보세요.', art => {
    const head = one(art, '.hd'), q = one(head, '.v'), count = one(head, ':scope > .tx'), cc = one(art, '.cc');
    const results = n => {
      count.textContent = n + '개';
      cc.className = 'bd';
      cc.innerHTML = Array.from({length: 3}, (_, i) => `<div class="rw"><span class="img" style="width:22px;height:22px;flex:none"></span><span class="lines grow"><span class="ln t" style="--w:${60 - i * 8}%"></span><span class="ln s" style="--w:${40 - i * 4}%"></span></span></div>`).join('');
      pop(cc);
    };
    act(one(cc, '.pt-lnk'), () => { q.textContent = '블루투스 키보드'; results(12); });
    all(cc, '.chip').forEach((c, i) => act(c, () => results(i ? 5 : 3)));
  });
  demo('form-validate-blur', '첫 칸의 주소를 고치고 칸 밖을 눌러 보세요. 그때 검사하고, 맞게 고치면 바로 오류가 사라져요.', art => {
    const steps = all(art, '.col.g4[style*="110px"]'), [b1] = steps.map(s => one(s, '.m'));
    const box = one(b1, '.pt-box'), input = field(box, '이메일', {from: null});
    const err = one(steps[1], '.pt-err').cloneNode(true), ok = one(steps[2], '.pt-ok').cloneNode(true);
    err.classList.remove('hl');
    gone(err);
    gone(ok);
    b1.append(err, ok);
    let checked = false;
    const valid = () => /^\S+@\S+\.\S+$/.test(input.value);
    const light = n => steps.forEach((s, i) => one(s, '.m').classList.toggle('ux-now', i === n));
    const paint = () => { const good = valid(); box.classList.toggle('e', checked && !good); gone(err, !(checked && !good)); gone(ok, !(checked && good)); };
    input.addEventListener('focus', () => { if (!checked) light(0); });
    input.addEventListener('input', () => { if (checked && valid()) { light(2); } else if (!checked) light(0); paint(); });
    input.addEventListener('blur', () => { checked = true; light(valid() ? 2 : 1); paint(); });
  });
  demo('form-password-toggle', '눈 버튼을 눌러 비밀번호를 가리고 보여 보세요.', art => {
    const boxes = all(art, '.pt-box'), secret = 'sunny-day7!';
    boxes.forEach(box => {
      let text = box.firstElementChild?.matches('span:not(.btn)') ? box.firstElementChild : null;
      if (!text) { text = document.createElement('span'); text.textContent = box.firstChild.textContent; box.firstChild.replaceWith(text); }
      const eye = one(box, '.btn');
      let open = !text.textContent.includes('•');
      toggle(eye, () => {
        open = !open;
        text.textContent = open ? secret : '•'.repeat(secret.length);
        text.style.letterSpacing = open ? '' : '1.5px';
        eye.classList.toggle('s', open);
        eye.classList.toggle('g', !open);
      }, {cls: 'ux-on', label: '비밀번호 보기'});
      if (open) eye.classList.add('ux-on');
      eye.setAttribute('aria-pressed', open);
    });
  });
  demo('kb-email', '아래 키보드를 눌러 주소를 써 보세요. 이메일 칸에서는 @와 . 이 바로 나와요.', art => {
    const box = one(art, '.pt-box'), caret = one(box, '.caretblink'), text = document.createElement('span');
    text.textContent = box.firstChild.textContent;
    box.firstChild.replaceWith(text);
    text.setAttribute('aria-live', 'polite');
    let upper = false;
    all(art, '.pt-k').forEach(k => {
      const key = k.textContent;
      act(k, () => {
        if (key === '⌫') text.textContent = text.textContent.slice(0, -1);
        else if (key === '⇧') { upper = !upper; k.style.background = upper ? 'var(--surface)' : ''; }
        else if (key === '다음') return atoast(art, /^\S+@\S+\.\S+$/.test(text.textContent) ? '다음 칸으로 넘어가요' : '주소를 끝까지 입력해 주세요', {ms: 1600});
        else if (key === '123' || k.classList.contains('sp')) return shake(k);
        else text.textContent += upper ? key.toUpperCase() : key;
        caret.before(text);
      }, key === '⌫' ? '지우기' : key === '⇧' ? '대문자' : k.classList.contains('sp') ? '띄어쓰기' : undefined);
    });
  });
  demo('kb-date', '년·월·일 숫자를 누르거나 휠을 굴려 날짜를 골라 보세요.', art => {
    const out = one(art, '.pt-box'), cols = all(art, '.wc'), v = [1995, 12, 18];
    const ranges = [[1960, 2010], [1, 12], [1, 31]], unit = ['년', '월', '일'];
    const paint = i => {
      const [lo, hi] = ranges[i], span = hi - lo + 1, at = d => (v[i] + d - lo + span) % span + lo;
      cols[i].innerHTML = [-2, -1, 0, 1, 2].map(d => d ? `<span>${at(d)}</span>` : `<b>${v[i]}${unit[i]}</b>`).join('');
      all(cols[i], 'span').forEach(s => act(s, () => { v[i] = +s.textContent; paint(i); }));
      cols[i].setAttribute('aria-valuetext', v[i] + unit[i]);
      out.textContent = `${v[0]}. ${v[1]}. ${v[2]}.`;
    };
    cols.forEach((c, i) => {
      all(c, 'span').forEach(s => act(s, () => { v[i] = +s.textContent; paint(i); }));
      c.tabIndex = 0;
      c.classList.add('ux-act');
      c.setAttribute('role', 'spinbutton');
      c.setAttribute('aria-label', unit[i]);
      let acc = 0;
      const step = d => { const [lo, hi] = ranges[i]; v[i] = (v[i] + d - lo + hi - lo + 1) % (hi - lo + 1) + lo; paint(i); };
      c.addEventListener('wheel', e => { e.preventDefault(); acc += e.deltaY; if (Math.abs(acc) > 30) { step(Math.sign(acc)); acc = 0; } }, {passive: false});
      c.addEventListener('keydown', e => { const d = {ArrowDown: 1, ArrowUp: -1}[e.key]; if (d) { e.preventDefault(); step(d); } });
    });
  });
  demo('fb-inline', 'WELCOME10을 입력하고 적용을 눌러 보세요. 메시지가 칸 바로 아래에서 바뀌어요.', art => {
    const box = one(art, '.inp'), btn = one(box.parentElement, '.btn'), help = one(art, '.help'), price = one(art, '.row.between .tx.b');
    const input = field(box, '쿠폰 코드');
    const say = (good, text) => {
      box.classList.toggle('e', !good);
      help.classList.toggle('e', !good);
      help.style.color = good ? 'var(--green)' : '';
      help.innerHTML = ico(good ? 'check-circle' : 'alert', 'xs') + text;
      pop(help);
    };
    act(btn, () => {
      const code = input.value.trim().toUpperCase();
      if (code === 'WELCOME10') { say(true, '10% 할인을 적용했어요'); price.textContent = '₩43,200'; }
      else { say(false, code === 'WELCOME25' ? '기간이 끝난 쿠폰이에요' : '없는 쿠폰 코드예요'); price.textContent = '₩48,000'; }
    });
    input.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) btn.click(); });
  });
  demo('fb-modal', '바깥을 눌러도 닫히지 않아요. 유지하기나 삭제로 결정해 보세요.', art => {
    const body = one(art, '.body'), ov = one(body, '.ov'), dlg = one(body, '.pt-dlg'), [keep, del] = all(dlg, '.btn');
    const m = layer(art, [ov, dlg], {closers: [keep], again: '다시 열기'});
    ov.addEventListener('click', () => shake(dlg));
    act(del, () => { const row = one(body, '.rw'); m.hide(); gone(row); atoast(body, '프로젝트를 삭제했어요', {undo: () => pop(gone(row, false))}); });
  });
  demo('filter-sheet', '칩을 켜고 꺼 보세요. 결과 개수가 바로 바뀌고, 버튼으로 시트를 닫아요.', art => {
    const body = one(art, '.phone .body'), ov = one(body, '.ov'), sheet = one(body, '.abs'), chips = all(sheet, '.chip'), go = one(sheet, '.btn');
    const m = layer(art, [ov, sheet], {scrim: ov, again: '시트 다시 열기'});
    const count = () => Math.floor(120 / (1 + 1.4 * chips.filter(c => c.classList.contains('on')).length));
    chips.forEach(c => toggle(c, () => { go.textContent = count() + '개 보기'; pop(go); }));
    act(go, () => { m.hide(); atoast(art, `상품 ${count()}개를 보여 줘요`); });
  });
  demo('fb-toast', '메일 줄을 눌러 보관해 보세요. 토스트의 실행 취소로 되돌릴 수 있어요.', art => {
    const body = one(art, '.body'), t = one(body, '.pt-toast'), rows = all(body, '.rw');
    let last, wait;
    rows.forEach(r => act(r, () => { last = r; gone(r); pop(gone(t, false)); clearTimeout(wait); wait = later(t, 4000, () => gone(t)); }, '이 메일 보관'));
    act(one(t, 'b'), () => { if (last) pop(gone(last, false)); last = null; gone(t); clearTimeout(wait); });
  });
  demo('fb-banner', '카드 확인을 눌러 보세요. 문제가 풀리면 배너가 스스로 물러나요.', art => {
    const bn = one(art, '.pt-bn'), fix = bn.lastElementChild;
    act(fix, () => {
      bn.style.background = 'var(--green)';
      bn.innerHTML = `<span class="row g4">${ico('check-circle', 'xs')}결제 수단을 바꿨어요</span>`;
      later(bn, 1600, () => { gone(bn); replay(art, '배너 다시 보기', () => { bn.style.background = 'var(--red)'; bn.innerHTML = `<span class="row g4">${ico('alert', 'xs')}결제에 실패했어요</span>`; bn.append(fix); pop(gone(bn, false)); }); });
    });
  });
  demo('filter-chips', '칩의 × 나 모두 지우기를 눌러 보세요. 필터가 줄면 결과가 늘어나요.', art => {
    const box = one(art, '.row.hl'), clear = one(box, '.pt-lnk'), head = one(art, '.hd > .tx');
    const paint = () => {
      const n = all(box, '.chip').length;
      head.textContent = `검색 결과 ${[240, 128, 64, 31][n]}개`;
      gone(clear, !n);
      if (!n && !one(box, '.tx')) box.insertAdjacentHTML('beforeend', '<span class="tx s mute">필터 없음</span>');
    };
    all(box, '.chip').forEach(c => act(one(c, '.ico.x'), () => { c.remove(); paint(); }, `${c.textContent.trim()} 필터 빼기`));
    act(clear, () => { all(box, '.chip').forEach(c => c.remove()); paint(); });
  });
  demo('fb-badge', '종을 눌러 알림을 확인하면 숫자가 사라지고, 멘션 탭을 열면 점이 사라져요.', art => {
    const bell = one(art, '.hd .hl'), cnt = one(bell, '.cnt');
    let n = 3;
    act(bell, () => { if (shown(cnt)) gone(cnt); else { cnt.textContent = ++n; pop(gone(cnt, false)); } }, '알림');
    choose(all(art, '.tab'), i => { if (i === 1) one(art, '.pt-dot')?.remove(); }, {role: 'tab'});
  });
  demo('state-loading', '목록을 누르면 내용이 채워지고, 다시 누르면 불러오는 모습부터 반복해요.', art => {
    const rows = [['#1042 원목 의자', '12월 18일', 'g', '배송 중'], ['#1041 스탠드 조명', '12월 16일', '', '배송 완료'], ['#1040 수납 선반', '12월 12일', '', '배송 완료'], ['#1039 러그', '12월 9일', 'r', '취소']];
    loads(one(art, '.col.hl'), rows.map(([a, b, c, d]) => `<div class="rw"><span class="glyph lg" style="width:16px;height:16px;border-radius:5px"></span><span class="col g2 grow"><span class="tx b">${a}</span><span class="tx s mute">${b}</span></span><span class="badge ${c}">${d}</span></div>`).join(''));
  });
  demo('loading-timing', '단계를 하나씩 눌러 보세요. 기다리는 시간에 맞는 표시가 다르게 움직여요.', art => {
    const [c1, c2, c3, c4] = all(art, '.pt-c').map(c => one(c, '.pt-vis'));
    const save = one(c1, '.btn');
    act(c1, () => { save.textContent = '저장됨'; later(save, 1200, () => save.textContent = '저장'); }, '저장');
    loads(one(c2, ':scope > span'), '<span class="col g8" style="width:100%"><span class="row g4"><span class="glyph lg"></span><span class="tx b">원목 의자</span></span><span class="row g4"><span class="glyph lg"></span><span class="tx b">스탠드 조명</span></span></span>', 800);
    const msg = one(c3, '.tx'), spin = one(c3, '.spinner');
    act(c3, () => {
      spin.classList.remove('ux-gone');
      msg.textContent = '불러오는 중…';
      later(c3, 2500, () => { gone(spin); msg.innerHTML = ico('check-circle', 'xs') + ' 불러왔어요'; });
    }, '불러오기');
    const [pct, left] = all(c4, '.row.between .tx'), bar = one(c4, '.bar'), cancel = one(c4, '.btn');
    let p = 62, timer;
    act(c4, () => {
      clearInterval(timer);
      if (p >= 100 || cancel.dataset.stop) { p = 0; delete cancel.dataset.stop; }
      timer = setInterval(() => {
        if (!c4.isConnected) return clearInterval(timer);
        p = Math.min(100, p + 1);
        bar.style.setProperty('--v', p + '%');
        pct.textContent = p < 100 ? `업로드 ${p}%` : '업로드 완료';
        left.textContent = p < 100 ? `약 ${Math.ceil((100 - p) / 5)}초` : '';
        if (p >= 100) clearInterval(timer);
      }, 50);
    }, '업로드');
    act(cancel, () => { clearInterval(timer); cancel.dataset.stop = 1; pct.textContent = '취소했어요'; left.textContent = ''; }, '업로드 취소');
  });

  /* ===== Principles ===== */
  demo('user-control-freedom', '메일을 눌러 지우고, 실행 취소로 되살려 보세요.', art => {
    const box = one(art, '.m'), t = one(box, '.pr-toast'), undo = one(t, 'b'), [, ...mails] = all(box, ':scope > .row'), msg = one(t, '.grow');
    let last = null, wait;
    mails.forEach(r => act(r, () => { last = r; gone(r); msg.textContent = '메일 1개를 삭제했어요'; pop(gone(t, false)); clearTimeout(wait); wait = later(t, 4000, () => gone(t)); }, '메일 삭제'));
    act(undo, () => {
      if (!last) {
        last = mails[0].cloneNode(true);
        one(last, '.av').className = 'av sm c2';
        mails[0].before(last);
      }
      pop(gone(last, false));
      last = null;
      gone(t);
      clearTimeout(wait);
    });
  });
  function emphasis(art, style) {
    const ws = all(art, '.pr-w'), pin = one(art, '.pin');
    const base = ws.map(w => w.getAttribute('style') || '');
    const quiet = ws.find(w => !w.querySelector('.pin')).getAttribute('style') || '';
    choose(ws, i => { ws.forEach((w, n) => w.setAttribute('style', n === i ? style : quiet)); ws[i].append(pin); pop(pin); }, {cls: 'ux-pick'});
    return base;
  }
  demo('hierarchy-size', '다른 단어를 눌러 보세요. 크게 만든 단어가 먼저 눈에 들어와요.', art => emphasis(art, 'font-size:28px'));
  demo('hierarchy-weight', '다른 단어를 눌러 보세요. 크기가 같아도 굵고 진하면 먼저 보여요.', art => emphasis(art, 'font-size:16px;font-weight:850;color:var(--text)'));
  demo('proximity', '오른쪽 빗금 간격을 위아래로 끌어 보세요. 가까우면 한 묶음, 멀면 다른 묶음으로 보여요.', art => stretch([one(art, '.pr-gap')], {min: 0, max: 34}));
  demo('fitts-law', '구매하기와 오른쪽 위 작은 × 를 번갈아 눌러 보세요. 걸린 시간이 나와요.', art => {
    const svg = one(art, 'svg'), big = one(svg, 'rect.sub'), small = one(svg, 'circle'), caption = one(svg, 'text.ts'), far = all(svg, 'text').filter(t => t.getAttribute('x') === '189');
    let last = null, t0 = 0;
    const hit = (el, name) => {
      el.classList.add('ux-act');
      el.setAttribute('tabindex', 0);
      el.setAttribute('role', 'button');
      el.setAttribute('aria-label', name);
      const go = () => {
        const now = performance.now(), ms = last && last !== el ? Math.round(now - t0) : null;
        last = el;
        t0 = now;
        el.animate([{opacity: .5}, {opacity: 1}], {duration: 200});
        if (ms == null) return;
        if (el === big) caption.textContent = `크고 가까움 → ${ms}ms`;
        else { far[0].textContent = '작고 멂'; far[1].textContent = `→ ${ms}ms`; }
      };
      el.addEventListener('click', go);
      el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    };
    hit(big, '구매하기');
    hit(small, '닫기');
  });

  /* ===== Styles ===== */
  // Easing curves: drag the two handles and watch the dot and the block move with the new curve.
  demo('ease-linear ease-out ease-in ease-in-out', '곡선의 두 손잡이를 끌어 보세요. 점과 막대가 새 곡선대로 움직여요.', art => {
    const box = one(art, '.st-ez'), svg = one(box, 'svg'), label = one(art, '.vlabel'), curve = all(svg, 'path').at(-1);
    let [x1, y1, x2, y2] = (box.style.getPropertyValue('--ez').match(/\(([^)]*)\)/)?.[1].split(',').map(Number)) || [0, 0, 1, 1];
    all(svg, 'line, circle').filter(el => el.style.stroke === 'var(--dim)' || el.style.fill === 'var(--dim)').forEach(el => el.remove());
    const ns = 'http://www.w3.org/2000/svg', make = (tag, attrs) => { const el = document.createElementNS(ns, tag); Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v)); svg.append(el); return el; };
    const arms = [make('line', {style: 'stroke:var(--dim);stroke-width:1'}), make('line', {style: 'stroke:var(--dim);stroke-width:1'})];
    const dots = [make('circle', {r: 5, class: 'ux-act ux-handle', tabindex: 0, role: 'slider', 'aria-label': '첫째 손잡이'}), make('circle', {r: 5, class: 'ux-act ux-handle', tabindex: 0, role: 'slider', 'aria-label': '둘째 손잡이'})];
    const fx = n => Math.round(n * 100) / 100;
    function paint() {
      const p1 = [x1 * 120, 100 - y1 * 100], p2 = [x2 * 120, 100 - y2 * 100];
      curve.setAttribute('d', `M0 100 C${p1} ${p2} 120 0`);
      [[arms[0], 0, 100, p1], [arms[1], 120, 0, p2]].forEach(([l, ax, ay, p]) => { l.setAttribute('x1', ax); l.setAttribute('y1', ay); l.setAttribute('x2', p[0]); l.setAttribute('y2', p[1]); });
      dots[0].setAttribute('cx', p1[0]); dots[0].setAttribute('cy', p1[1]);
      dots[1].setAttribute('cx', p2[0]); dots[1].setAttribute('cy', p2[1]);
      const ez = `cubic-bezier(${fx(x1)},${fx(y1)},${fx(x2)},${fx(y2)})`;
      box.style.setProperty('--ez', ez);
      label.textContent = ez;
    }
    const svgPoint = ev => { const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(svg.getScreenCTM().inverse()); return [clamp(p.x / 120, 0, 1), clamp((100 - p.y) / 100, -.25, 1.25)]; };
    dots.forEach((d, i) => {
      pointer(d, () => ({move: (dx, dy, ev) => { const [x, y] = svgPoint(ev); if (i) [x2, y2] = [x, y]; else [x1, y1] = [x, y]; paint(); }, end: () => restart(all(box, '.st-ez-x,.st-ez-y,.st-ez-blk'))}));
      d.addEventListener('keydown', e => {
        const k = {ArrowLeft: [-.05, 0], ArrowRight: [.05, 0], ArrowUp: [0, .05], ArrowDown: [0, -.05]}[e.key];
        if (!k) return;
        e.preventDefault();
        if (i) { x2 = clamp(x2 + k[0], 0, 1); y2 = clamp(y2 + k[1], -.25, 1.25); } else { x1 = clamp(x1 + k[0], 0, 1); y1 = clamp(y1 + k[1], -.25, 1.25); }
        paint();
      });
    });
    paint();
  });
  demo('ease-spring', '그림을 누르면 처음부터 다시 튕겨요.', art => act(one(art, '.st-ez'), () => restart(all(art, '.st-ez-x,.st-ez-y,.st-ez-blk')), '다시 재생'));
  demo('duration-scale', '줄을 눌러 그 시간 동안 움직여 보세요. 길수록 느리게 느껴져요.', art => {
    all(art, '.st-dur-r').forEach(r => {
      const track = one(r, '.st-dur-t'), [a, b] = one(track, 'em').textContent.split('–').map(Number), ms = (a + b) / 2;
      act(r, () => {
        all(track, '.ux-runner').forEach(x => x.remove());
        const dot = document.createElement('i');
        dot.className = 'ux-runner';
        track.append(dot);
        dot.animate([{left: '2px'}, {left: 'calc(100% - 16px)'}], {duration: ms, easing: 'cubic-bezier(0,0,.2,1)', fill: 'forwards'});
      }, `${a}~${b}ms 움직임`);
    });
  });
  demo('duration-feel', '아무 줄이나 누르면 다섯 공이 한꺼번에 다시 출발해요.', art => all(art, '.st-lane').forEach(l => act(l, () => restart(all(art, '.st-lane i')), '다시 출발')));
  demo('motion-status', '카드를 누르면 실제 진행률만큼 막대가 차올라요.', art => {
    const card = one(art, '.m'), bar = one(card, '.st-upl'), [t1, t2] = [one(card, '.st-upl-t1'), one(card, '.st-upl-t2')];
    act(card, () => {
      [bar, t1, t2].forEach(el => el.style.animation = 'none');
      t2.style.opacity = 0;
      t1.style.opacity = 1;
      run(card, 2600, p => {
        bar.style.width = p * 100 + '%';
        t1.textContent = p < 1 ? `업로드 ${Math.round(p * 100)}%` : '';
        t2.style.opacity = p < 1 ? 0 : 1;
      });
    }, '업로드 시작');
  });
  demo('transition-sheet', '화면을 누를 때마다 시트가 300ms 동안 올라오고 내려가요.', art => {
    const fr = one(art, '.st-fr'), scrim = one(fr, '.st-scrim'), sheet = one(fr, '.st-sheet');
    let open = true;
    act(fr, () => {
      scrim.classList.remove('st-scrimin');
      sheet.classList.remove('st-sheetup');
      open = !open;
      scrim.style.transition = 'opacity .3s';
      sheet.style.transition = 'translate .3s cubic-bezier(0,0,.2,1)';
      scrim.style.opacity = open ? 1 : 0;
      sheet.style.translate = open ? '0 0' : '0 100%';
    }, '시트 열고 닫기');
  });

  /* ===== Code ===== */
  demo('aria-invalid', '이메일을 고쳐 보세요. 화면 읽기 프로그램이 읽어 주는 말도 함께 바뀌어요.', art => {
    const box = one(art, '.inp'), help = one(art, '.help'), sr = one(art, '.cd-sr'), tag = one(art, '.cd-tag.sub');
    const input = field(box, '이메일');
    input.addEventListener('input', () => {
      const ok = /^\S+@\S+\.\S+$/.test(input.value);
      box.classList.toggle('e', !ok);
      gone(help, ok);
      sr.textContent = ok ? '“이메일, 편집 가능”' : '“이메일, 잘못된 입력, 이메일에 @가 빠졌어요”';
      tag.textContent = ok ? 'aria-invalid="false"' : 'aria-invalid';
      tag.classList.toggle('sub', !ok);
    });
  });
  demo('a11y-modal-focus', '취소나 삭제에 둔 채 Tab을 눌러 보세요. 포커스가 모달 밖으로 나가지 않아요. Esc로 닫아요.', art => {
    const box = one(art, '.cd-box'), trigger = one(box, ':scope > .btn'), dlg = one(box, '.m.lift'), btns = all(dlg, '.btn');
    const m = layer(art, [one(box, '.ov'), dlg, one(box, '.callout')], {closers: btns, again: null, onClose: () => trigger.focus({preventScroll: true}),
      onOpen: () => btns[0].focus({preventScroll: true})});
    act(trigger, m.show);
    btns.forEach((b, i) => {
      b.addEventListener('focus', () => btns.forEach(x => x.classList.toggle('cd-ring', x === b)));
      b.addEventListener('keydown', e => { if (e.key === 'Tab') { e.preventDefault(); btns[(i + (e.shiftKey ? -1 : 1) + btns.length) % btns.length].focus(); } });
    });
  });
  demo('aria-live', '알림을 누를 때마다 새 알림이 뜨고, 화면 읽기 프로그램도 바로 읽어 줘요.', art => {
    const t = one(art, '.row.hl'), sr = one(art, '.cd-sr'), msg = one(t, '.tx'), said = ['저장했어요', '복사했어요', '보관했어요'];
    let i = 0;
    act(t, () => { i = (i + 1) % said.length; msg.textContent = said[i]; sr.textContent = `“${said[i]}”`; pop(t); pop(sr); }, '새 알림');
  });
  demo('aria-current', '메뉴를 눌러 현재 페이지를 바꿔 보세요. 읽어 주는 말도 따라 바뀌어요.', art => {
    const sr = one(art, '.cd-sr');
    choose(all(art, '.m.row > .tx'), (i, el) => sr.textContent = `“${el.textContent}, 링크, 현재 페이지”`, {look: (el, on) => {
      el.classList.toggle('b', on); el.classList.toggle('mute', !on); el.classList.toggle('hl', on);
      el.style.borderBottom = on ? '2px solid var(--m-ink)' : ''; el.style.paddingBottom = on ? '2px' : '';
    }});
  });
  demo('aria-expanded', '제목 줄을 눌러 접고 펼쳐 보세요. 속성 값과 읽어 주는 말이 함께 바뀌어요.', art => {
    const head = one(art, '.row.hl'), body = head.nextElementSibling, sr = one(art, '.cd-sr'), tag = one(art, '.cd-tag.sub'), chev = one(head, '.ico');
    act(head, () => {
      const open = !shown(body);
      pop(gone(body, !open));
      chev.className = 'ico sm ' + (open ? 'chev-up' : 'chev-down');
      head.setAttribute('aria-expanded', open);
      tag.textContent = `aria-expanded="${open}"`;
      sr.textContent = `“배송 안내, 버튼, ${open ? '펼쳐짐' : '접힘'}”`;
      pop(sr);
    });
    head.setAttribute('aria-expanded', true);
  });
  demo('unit-fr', '맨 위 값을 눌러 열 비율을 바꿔 보세요. fr은 고정 폭을 뺀 나머지를 나눠요.', art => {
    const tag = one(art, '.cd-tag'), grid = tag.nextElementSibling;
    cycle(tag, ['60px 1fr 2fr', '60px 1fr 1fr', '60px 2fr 1fr', '60px 1fr 3fr'], v => { tag.textContent = v; grid.style.gridTemplateColumns = v; });
  });

  /* ===== Comparisons on the topic home ===== */
  // Each half of a comparison answers on its own, so the difference can be felt side by side.
  demo('vs-modal-drawer-sheet', '각 화면을 눌러 패널을 닫고 다시 열어 보세요. 나오는 방향이 달라요.', art => {
    all(art, '.half').forEach(h => {
      const mini = one(h, '.hm-mini'), parts = [one(mini, '.ov'), one(mini, '.hm-panel')];
      act(mini, () => parts.forEach(p => pop(gone(p, shown(p)))), one(h, '.vlabel').textContent + ' 열고 닫기');
    });
  });
  demo('vs-toast-alert-banner', '셋을 눌러 보세요. 토스트는 잠깐 떴다 사라지고, 알림과 배너는 남아 있어요.', art => {
    const [toast, alert, banner] = all(art, '.half').map(h => one(h, '.hm-mini'));
    const t = one(toast, '.hm-panel');
    act(toast, () => { pop(gone(t, false)); clearTimeout(t._wait); t._wait = later(t, 1800, () => gone(t)); }, '토스트 띄우기');
    act(alert, () => shake(one(alert, '.hm-panel')), '알림');
    act(banner, () => { const b = one(banner, '.hm-panel'); pop(gone(b, shown(b))); }, '배너 닫고 열기');
  });
  demo('vs-tooltip-popover', '툴팁은 버튼에 올리면 떠요. 팝오버는 공유를 눌러 열고, 안의 스위치도 눌러져요.', art => {
    const [l, r] = all(art, '.half'), tipEl = one(l, '.hm-panel'), btn = one(l, '.btn');
    act(btn, () => {}, '링크 복사');
    const show = v => () => { gone(tipEl, !v); one(l, '.cur')?.remove(); };
    btn.addEventListener('pointerenter', show(true)); btn.addEventListener('focus', show(true));
    btn.addEventListener('pointerleave', show(false)); btn.addEventListener('blur', show(false));
    const panel = one(r, '.hm-panel'), share = one(r, '.btn');
    const m = layer(art, [panel], {again: null});
    act(share, () => m.open ? m.hide() : m.show());
    toggle(one(panel, '.sw'), null, {role: 'switch', label: '링크 공개'});
  });
  demo('vs-badge-tag-chip', '칩은 눌러서 고르고 × 로 지워요. 배지는 눌러도 그대로예요.', art => {
    const [b, t, c] = all(art, '.half');
    one(b, '.badge').addEventListener('click', e => shake(e.currentTarget));
    all(t, '.row span').forEach(tag => act(tag, () => atoast(art, `${tag.textContent} 글 모음으로 이동해요`, {icon: 'tag'})));
    const rows = all(c, '.row');
    choose(all(rows[0], '.chip'), null, {cls: 'on'});
    all(rows[1], '.chip').forEach(chip => act(one(chip, '.ico.x'), () => chip.remove(), '필터 빼기'));
  });
  demo('vs-select-combobox', '왼쪽은 눌러서 고르기만, 오른쪽은 글자를 써서 좁혀요.', art => {
    const [l, r] = all(art, '.half'), trigger = one(l, '.inp'), menu = one(l, '.menu');
    listbox(art, trigger, menu, all(menu, '.li'), one(trigger, '.v'), (it, on) => { it.classList.toggle('on', on); one(it, '.ico')?.remove(); if (on) it.insertAdjacentHTML('beforeend', `<i class="ico check xs" style="margin-left:auto"></i>`); });
    suggest(art, one(r, '.inp'), one(r, '.menu'), '지역 검색', {make: (c, q) => `<span class="li" data-v>${bold(c, q)}</span>`});
  });
  demo('vs-tabs-segmented', '탭은 다른 내용으로, 세그먼트는 같은 그래프의 다른 기간으로 바뀌어요.', art => {
    const [l, r] = all(art, '.half'), lines = all(l, '.ln'), path = one(r, 'svg path');
    choose(all(l, '.tab'), i => lines.forEach((ln, n) => ln.style.setProperty('--w', 40 + (i * 19 + n * 27) % 55 + '%')), {role: 'tab'});
    choose(all(r, '.row.hl > span'), i => path.setAttribute('d', trends[i + 1]), {look: segLook, initial: 1});
  });
  demo('vs-checkbox-switch', '체크박스는 고른 뒤 저장해야 적용되고, 스위치는 누르는 즉시 적용돼요.', art => {
    const [l, r] = all(art, '.half');
    all(l, '.row').forEach(row => toggle(row, null, {target: one(row, '.cb'), role: 'checkbox'}));
    act(one(l, '.btn'), () => atoast(l, '저장했어요', {ms: 1600}));
    all(r, '.row.between').forEach(row => toggle(row, on => atoast(r, `${row.textContent.trim()} ${on ? '켬' : '끔'}`, {ms: 1200}), {target: one(row, '.sw'), role: 'switch'}));
  });
  demo('vs-menu-select', '왼쪽은 할 일을 실행하는 메뉴, 오른쪽은 값 하나를 고르는 선택이에요.', art => {
    const [l, r] = all(art, '.half'), menu = one(l, '.menu');
    menuOf(art, one(l, '.btn'), menu, all(menu, '.li'), (i, it) => atoast(l, `${textOf(it)} 실행`, {ms: 1400}));
    const trigger = one(r, '.inp'), list = one(r, '.menu');
    listbox(art, trigger, list, all(list, '.li'), one(trigger, '.v'), (it, on) => { it.classList.toggle('on', on); one(it, '.ico')?.remove(); if (on) it.insertAdjacentHTML('beforeend', `<i class="ico check xs" style="margin-left:auto"></i>`); });
  });
  demo('vs-loaders', '셋을 하나씩 눌러 보세요. 기다리는 모습이 서로 달라요.', art => {
    const [a, b, c] = all(art, '.half'), btn = one(a, '.btn');
    act(btn, () => { const done = !btn.dataset.done; btn.dataset.done = done ? 1 : ''; btn.innerHTML = done ? ico('check', 'xs') + '저장됨' : '<span class="spin"></span>저장 중'; });
    loads(one(b, '.col.hl'), '<div class="row g4"><span class="av sm c3"></span><span class="tx s b">지훈</span></div><span class="img" style="height:26px"></span>', 900);
    const fill = one(c, '.bar i'), pct = one(c, 'b');
    act(c, () => run(c, 1600, p => { const v = Math.round(p * 100); fill.style.setProperty('--v', v + '%'); pct.textContent = v + '%'; }), '업로드 진행');
  });
  demo('vs-paging', '번호를 누르고, 더 보기를 누르고, 스피너를 눌러 차이를 느껴 보세요.', art => {
    const [a, b, c] = all(art, '.half');
    choose(all(a, '.hm-pg').filter(p => /\d/.test(p.textContent)), null);
    const line = () => { const l = document.createElement('span'); l.className = 'ln'; l.style.setProperty('--w', '100%'); return pop(l); };
    const more = one(b, '.btn');
    act(more, () => { more.before(line()); if (all(b, '.ln').length >= 5) gone(more); });
    const spin = one(c, '.spinner');
    act(spin, () => { spin.before(line()); const ls = all(c, '.ln'); if (ls.length > 5) ls[0].remove(); }, '더 불러오기');
  });
  demo('vs-menu-icons', '세 아이콘을 눌러 보세요. ☰ 는 메뉴 전체를, ⋮ ⋯ 는 그 항목의 할 일을 열어요.', art => {
    const icons = all(art, '.hm-ico.hl');
    const items = [['홈', '상품', '고객센터'], ['편집', '공유', '삭제'], ['저장', '신고', '숨기기']];
    icons.forEach((ic, i) => {
      const card = ic.closest('.m');
      card.style.position = 'relative';
      const menu = document.createElement('div');
      menu.className = 'menu ux-gone ux-mini-menu' + (i ? '' : ' ux-mini-drawer');
      menu.innerHTML = items[i].map(t => `<span class="li">${t}</span>`).join('');
      card.append(menu);
      menuOf(art, ic, menu, all(menu, '.li'), (n, it) => atoast(art, `${it.textContent} 선택`, {ms: 1400}));
    });
  });
  demo('vs-carousel-slider', '캐러셀은 눌러서 넘기고, 슬라이더는 손잡이를 끌어 값을 골라요.', art => {
    const [l, r] = all(art, '.half'), [prevImg, main, nextImg] = all(l, '.img'), dots = all(l, '.hm-dot');
    let i = 0;
    act(one(l, '.row.hl'), () => { i = (i + 1) % 4; paintImage(main, i); paintImage(prevImg, i + 3); paintImage(nextImg, i + 1); dots.forEach((d, n) => d.classList.toggle('on', n === i)); pop(main); }, '다음 그림');
    const range = one(r, '.hm-range'), fill = one(range, 'i'), [lo, hi] = all(range, 'b'), out = one(r, '.row.between b');
    const v = [18, 66];
    const paint = () => { lo.style.left = v[0] + '%'; hi.style.left = v[1] + '%'; fill.style.left = v[0] + '%'; fill.style.right = 100 - v[1] + '%'; out.textContent = `${Math.round(v[0] / 10)}만 ~ ${Math.round(v[1] / 10)}만원`; };
    [lo, hi].forEach((h, k) => knob(h, range, x => { v[k] = k ? clamp(x, v[0] + 6, 100) : clamp(x, 0, v[1] - 6); paint(); }, () => v[k], ['최저가', '최고가'][k]));
  });

  /* ---------- Mounting ---------- */
  const templates = new WeakMap();
  function hydrate(stage, id, strip) {
    let art = one(stage, ':scope > .art');
    const tpl = templates.get(stage);
    if (tpl && art.dataset.used) {
      const fresh = tpl.cloneNode(true);
      if (strip) all(fresh, '[id]').forEach(el => el.removeAttribute('id'));
      art.replaceWith(fresh);
      art = fresh;
    }
    art.dataset.used = 1;
    clearReplay(art);
    demos.get(id).setup(art, id);
  }
  function tryBar(stage, id, strip) {
    const bar = document.createElement('div');
    bar.className = 'ux-demo ux-try';
    bar.innerHTML = `<b>${icon('cursor')}해보기</b><span></span><span class="ux-again"></span>` +
      `<button type="button" class="ux-reset" aria-label="처음 상태로" title="처음 상태로">${icon('refresh')}</button>`;
    one(bar, 'span').textContent = demos.get(id).hint;
    one(bar, '.ux-reset').onclick = () => hydrate(stage, id, strip);
    stage.after(bar);
    return bar;
  }
  // The zoom window shows the same example, larger.
  window.renderUIDemo = (visual, figure) => {
    visual.parentElement.classList.toggle('ux-enabled', demos.has(figure.id));
    const stage = visual.firstElementChild, source = one(figure, ':scope > .stage');
    if (!demos.has(figure.id) || !stage?.classList.contains('stage') || !templates.has(source)) return;
    templates.set(stage, templates.get(source));
    one(stage, ':scope > .art').dataset.used = 1;
    tryBar(stage, figure.id, true);
    hydrate(stage, figure.id, true);
  };
  function registerCards() {
    const cards = all(document, 'main .fig').filter(f => demos.has(f.id) && one(f, ':scope > .stage > .art'));
    for (const figure of cards) {
      const stage = one(figure, ':scope > .stage');
      templates.set(stage, one(stage, ':scope > .art').cloneNode(true));
      stage.classList.add('ux-live');
      tryBar(stage, figure.id);
      figure.classList.add('ux-has-live');
      figure.dataset.k = (figure.dataset.k || '') + ' 직접 해보기 체험';
      hydrate(stage, figure.id);
    }
    const stats = document.querySelector('#pageStats');
    if (stats && cards.length) {
      const filter = document.createElement('button');
      filter.className = 'ux-filter';
      filter.type = 'button';
      filter.innerHTML = icon('cursor') + `체험 카드만 보기 · ${cards.length}개`;
      filter.onclick = () => {
        const q = document.querySelector('#q');
        q.value = '직접 해보기';
        q.dispatchEvent(new Event('input'));
      };
      stats.after(filter);
    }
  }
  // app.js wraps every drawing in its artboard after this file runs, so cards are wired once the page is parsed.
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', registerCards);
  else registerCards();
})();
