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
  if (home) {
    home.innerHTML = '<div class="ux-home-body"></div>';
    carousel(one(home, '.ux-home-body'), true);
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
  // What was closed comes back with the next click on the drawing, like opening it again on a real screen.
  const pending = new WeakMap();
  function comeback(art, fn) {
    clearComeback(art);
    const on = e => {
      if (e.target.closest('.ux-act, .ux-field, input, textarea, [contenteditable]')) return;
      clearComeback(art);
      fn();
    };
    // Wait a tick so the click that closed it does not reopen it.
    const t = setTimeout(() => { art.addEventListener('click', on); art.classList.add('ux-again'); });
    pending.set(art, () => { clearTimeout(t); art.removeEventListener('click', on); art.classList.remove('ux-again'); });
  }
  const clearComeback = art => { pending.get(art)?.(); pending.delete(art); };
  // Overlays drawn open: they close the way real ones do (close button, scrim, Esc) and can come back.
  function layer(art, parts, {closers = [], scrim, again = true, onOpen, onClose} = {}) {
    parts = parts.filter(Boolean);
    let open = shown(parts[0]);
    const ctl = {
      get open() { return open; },
      hide() {
        if (!open) return;
        open = false;
        parts.forEach(p => gone(p));
        onClose?.();
        if (again) comeback(art, ctl.show);
      },
      show() {
        if (open) return;
        open = true;
        clearComeback(art);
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
  function demo(ids, setup, page) {
    if (page && page !== PAGE) return;
    ids.split(' ').forEach(id => demos.set(id, {setup}));
  }

  /* ===== Components ===== */
  demo('carousel', art => {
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
  demo('button-variants', art => all(art, '.btn').forEach(b => act(b, () => pop(b))));
  demo('button-sizes', art => {
    const cols = all(art, '.col');
    choose(cols.map(c => one(c, '.btn')), i => cols.forEach((c, n) => {
      const t = one(c, '.tx');
      t.classList.toggle('b', n === i);
      t.classList.toggle('mute', n !== i);
    }), {cls: 'hl'});
  });
  demo('interaction-states', art => {
    const cells = all(art, '.cpb-cell'), b = one(cells[0], '.btn'), label = b.textContent;
    const light = n => cells.forEach((c, i) => c.classList.toggle('hl-s', i === n));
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
  demo('toggle-button', art => {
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
  demo('icon-button', art => {
    const names = ['굵게', '기울임', '링크', '더보기', '새로 만들기'];
    all(art, '.btn').forEach((b, i) => {
      tip(b, names[i], art);
      if (i < 3) toggle(b, on => b.style.background = on ? 'var(--m-fill-2)' : '', {cls: 'ux-on', label: names[i]});
      else act(b, () => atoast(art, i === 3 ? '더보기 메뉴를 열어요' : '새 문서를 만들었어요'), names[i]);
    });
  });
  demo('toolbar', art => {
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
  demo('rich-text-editor', art => {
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
  demo('button-group', art => {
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
  demo('switch', art =>
    all(art, '.row.between').forEach(row => toggle(row, null, {target: one(row, '.sw'), role: 'switch'})));
  demo('checkbox', art => {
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
  demo('radio', art =>
    choose(all(art, '.row'), null, {role: 'radio', look: (r, on) => one(r, '.rd').classList.toggle('on', on), initial: 0}));
  demo('slider', art => {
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
  demo('number-input', art => {
    const [minus, num, plus] = one(art, '.row.hl').children;
    let n = 2;
    num.setAttribute('aria-live', 'polite');
    const paint = () => { num.textContent = n; minus.classList.toggle('dis', n <= 1); plus.classList.toggle('dis', n >= 9); };
    act(minus, () => { n = Math.max(1, n - 1); paint(); }, '수량 줄이기');
    act(plus, () => { n = Math.min(9, n + 1); paint(); }, '수량 늘리기');
  });
  demo('rating', art => {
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
  demo('select', art => {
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
  demo('combobox', art => {
    suggest(art, one(art, '.inp'), one(art, '.m.lift'), '지역 검색',
      {make: (c, q) => `<span class="tx ux-opt" data-v style="padding:4px 6px;border-radius:4px">${bold(c, q)}</span>`});
  });
  demo('search-bar', art => {
    const box = one(art, '.inp'), kbd = one(box, '.kbd');
    const input = field(box, '검색', {from: '.grow', placeholder: true});
    input.addEventListener('focus', () => gone(kbd));
    input.addEventListener('blur', () => gone(kbd, !!input.value));
    input.addEventListener('keydown', e => {
      if (e.key === 'Enter' && !e.isComposing && input.value.trim()) atoast(art, `‘${input.value.trim()}’ 검색 결과 24개`, {icon: 'search'});
    });
  });
  demo('input-error', art => {
    const box = one(art, '.inp'), help = one(art, '.help'), input = field(box, '비밀번호', {type: 'password', value: 'abcd'});
    input.addEventListener('input', () => {
      const ok = input.value.length >= 8;
      box.classList.toggle('e', !ok);
      help.classList.toggle('e', !ok);
      help.style.color = ok ? 'var(--green)' : '';
      help.innerHTML = ok ? ico('check-circle', 'xs') + '사용할 수 있어요' : ico('alert', 'xs') + '8자 이상 입력해 주세요';
    });
  });
  demo('text-field', art => {
    const box = one(art, '.inp'), help = one(art, '.help'), base = help.textContent, input = field(box, '이메일', {type: 'email'});
    input.addEventListener('input', () => {
      const ok = /^\S+@\S+\.\S+$/.test(input.value);
      box.classList.toggle('e', !ok);
      help.classList.toggle('e', !ok);
      help.textContent = ok ? base : '이메일 형식을 확인해 주세요';
    });
  });
  demo('textarea', art => {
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
  demo('input-adornment', art => {
    const [url, search, pw, money] = all(art, '.inp');
    field(url, '사이트 주소');
    field(search, '검색', {from: 'span', placeholder: true});
    const p = field(pw, '비밀번호', {type: 'password', value: 'sunny-day7'});
    toggle(one(pw, '.ico'), on => p.type = on ? 'text' : 'password', {cls: 'ux-on', label: '비밀번호 보기'});
    const m = field(money, '금액', {inputmode: 'numeric'});
    m.addEventListener('input', () => { const d = m.value.replace(/\D/g, '').slice(0, 9); m.value = d ? (+d).toLocaleString('ko-KR') : ''; });
  });
  // Calendar cells for one month, drawn like the picture.
  demo('date-picker', art => {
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
  demo('date-range-picker', art => {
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
  demo('time-picker', art => {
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
  demo('color-picker', art => {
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
  demo('modal', art => {
    const body = one(art, '.scr .body'), ov = one(body, '.ov'), panel = one(body, '.m.lift'), [cancel, send] = all(panel, '.btn');
    const box = one(panel, '.inp'), email = field(box, '이메일', {from: null, placeholder: true});
    const m = layer(art, [ov, panel], {closers: [one(panel, '.ico.x'), cancel], scrim: ov, onOpen: () => email.focus()});
    act(send, () => {
      if (!/^\S+@\S+\.\S+$/.test(email.value)) { box.classList.add('e'); shake(box); email.focus(); return; }
      m.hide();
      atoast(body, '초대 메일을 보냈어요');
    });
    email.addEventListener('input', () => box.classList.remove('e'));
  });
  demo('alert-dialog', art => {
    const body = one(art, '.scr .body'), ov = one(body, '.ov'), panel = one(body, '.m.lift'), [keep, del] = all(panel, '.btn');
    const m = layer(art, [ov, panel], {closers: [keep]});
    ov.addEventListener('click', () => shake(panel));
    act(del, () => { m.hide(); atoast(body, '프로젝트를 삭제했어요', {icon: 'trash'}); });
  });
  demo('side-sheet', art => {
    const body = one(art, '.body'), ov = one(body, '.ov'), sheet = one(body, '.cpa-in'), rows = all(sheet, '.row.g4.tx'), [reset, apply] = all(sheet, '.btn');
    rows.forEach(r => toggle(r, null, {target: one(r, '.cb'), role: 'checkbox'}));
    const m = layer(art, [ov, sheet], {closers: [one(sheet, '.ico.x')], scrim: ov});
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
  demo('bottom-sheet', art => {
    const ph = one(art, '.cpa-ph'), ov = one(ph, '.ov'), sheet = one(ph, '.cpa-in');
    const m = layer(art, [ov, sheet], {scrim: ov});
    dragDown(sheet, m.hide);
    const said = {링크: '링크를 복사했어요', 메시지: '메시지로 보냈어요', 메일: '메일을 열어요', 더보기: '다른 앱을 골라요'};
    all(sheet, '.cpa-share').forEach(s => act(s, () => { m.hide(); atoast(ph, said[s.textContent.trim()]); }));
    act(one(sheet, '.row.g4'), () => { m.hide(); atoast(ph, '링크를 복사했어요'); });
  });
  demo('action-sheet', art => {
    const ph = one(art, '.cpa-ph'), ov = one(ph, '.ov'), sheet = one(ph, '.col.g4.hl'), [, ...opts] = all(sheet, '.cpa-as'), cancel = opts.pop();
    const m = layer(art, [ov, sheet], {closers: [cancel], scrim: ov});
    const said = ['카메라를 열어요', '앨범을 열어요', '프로필 사진을 지웠어요'];
    opts.forEach((o, i) => act(o, () => { m.hide(); atoast(ph, said[i]); }));
  });
  demo('scrim', art => {
    const layerEl = one(art, '.cpa-layer.hl'), note = one(art, '.cpa-call small');
    layerEl.classList.add('ux-on');
    toggle(layerEl, on => {
      layerEl.style.background = on ? 'rgba(14,16,20,.55)' : 'transparent';
      layerEl.style.outlineStyle = on ? '' : 'dashed';
      note.textContent = on ? '검정 40~60%' : '없으면 경계가 흐려져요';
    }, {cls: 'ux-on', label: '스크림'});
  }, 'components');
  demo('hamburger-menu', art => {
    const [left, right] = all(art, '.phone'), body = one(right, '.body'), ov = one(body, '.ov'), drawer = one(body, '.cpa-in');
    const m = layer(art, [ov, drawer], {closers: [one(drawer, '.ico.x')], scrim: ov, again: null});
    act(one(right, '.cpa-hdr .ico.menu'), m.show, '메뉴 열기');
    act(one(left, '.cpa-hdr .ctr'), () => { m.show(); pop(drawer); }, '메뉴 열기');
    choose(all(drawer, '.li'), () => setTimeout(m.hide, 180));
  });
  demo('toast', art => {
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
  demo('alert', art => {
    const alerts = all(art, '.cpa-alert');
    alerts.forEach(a => act(one(a, '.ico.x'), () => {
      gone(a);
      comeback(art, () => alerts.forEach(x => pop(gone(x, false))));
    }, '알림 닫기'));
  });
  demo('banner', art => {
    const body = one(art, '.body'), bn = one(body, '.cpa-in');
    layer(art, [bn], {closers: [one(bn, '.ico.x')]});
    act(all(bn, 'b')[1], () => atoast(body, '프로모션 페이지로 이동해요', {icon: 'external'}));
  });
  demo('tooltip', art => {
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
  demo('popover', art => {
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
  demo('dropdown-menu', art => {
    const row = one(art, '.m.row'), trig = one(row, '.btn'), menu = one(art, '.menu'), title = one(row, '.tx.b');
    menuOf(art, trig, menu, all(menu, '.li'), i => {
      if (i === 3) { gone(row); atoast(art, '파일을 삭제했어요', {icon: 'trash', undo: () => pop(gone(row, false))}); }
      else if (i === 1) { title.textContent = 'Q4 리포트 사본'; pop(row); }
      else atoast(art, i ? '공유 링크를 복사했어요' : '편집 화면을 열어요');
    }, {onOpen: () => trig.style.background = 'var(--m-fill-2)', onClose: () => trig.style.background = ''});
    trig.setAttribute('aria-label', '파일 메뉴');
  });
  demo('split-button', art => {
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
  demo('chip', art => {
    const [filters, inputs] = all(art, '.col.g3');
    all(filters, '.chip').forEach(checkChip);
    chipField(one(inputs, '.inp'), '기술 태그', t => chipOf(t, 'height:16px;padding:0 4px 0 7px;background:var(--m-fill);border-color:transparent'));
  });
  demo('multi-select', art => {
    let n = 0;
    chipField(one(art, '.inp'), '담당자 이름', t => chipOf(t, 'height:16px;padding:0 4px 0 2px;gap:3px',
      `<span class="av sm ${['c3', 'c4', 'c5'][n++ % 3]}" style="width:12px;height:12px"></span>`));
  });
  demo('badge-tag-chip', art => {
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
  demo('badge', art => all(art, '.badge').forEach(cycleBadge));
  demo('notification-badge', art => {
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
  demo('tabs', art => {
    const lines = all(art, '.tabs + .col .ln');
    choose(all(art, '.tab'), i => lines.forEach((l, n) => l.style.setProperty('--w', [[90, 72], [64, 80], [84, 40], [50, 76]][i][n] + '%')), {role: 'tab'});
    choose(all(art, '.cpa-pill'), null, {role: 'tab'});
  });
  const shuffle = (box, i) => {
    all(box, '.av').forEach((a, n) => a.className = 'av sm ' + ['c2', 'c3', '', 'c4', 'c5'][(i + n) % 5]);
    all(box, '.ln').forEach((l, n) => l.style.setProperty('--w', 35 + (i * 17 + n * 23) % 50 + '%'));
    pop(box);
  };
  demo('bottom-tab-bar', art => {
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
  demo('segmented-control', art => {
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
  demo('accordion', art => {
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
  demo('faq', art => {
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
  demo('spinner', art => {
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
  demo('skeleton', art => loads(one(art, '.m'),
    '<div class="row g8"><span class="av" style="width:28px;height:28px">지</span><span class="col g2 grow"><span class="tx b">김지훈</span><span class="tx s mute">2시간 전</span></span></div>' +
    '<span class="img" style="height:46px;border-radius:6px"></span><span class="tx wrap" style="font-size:9px;line-height:1.45">주말에 다녀온 제주 바다 사진이에요. 물빛이 정말 좋았어요.</span>'));
  demo('progress-bar', art => {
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
  demo('loading-button', art => {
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
  demo('pagination', art => {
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
  demo('load-more', art => {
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
  demo('resizable-panels', art => {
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
  demo('sortable-list', art => {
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
  demo('fab', art => {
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
  demo('speed-dial', art => {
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
  demo('inline-edit', art => {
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
  demo('truncation', art => {
    const [a, b] = all(art, '.m'), t1 = one(a, '.tx.b'), t2 = one(b, '.tx.wrap');
    toggle(a, on => { t1.style.whiteSpace = on ? 'normal' : ''; t1.style.overflow = on ? 'visible' : 'hidden'; }, {cls: 'ux-on'});
    toggle(b, on => t2.style.webkitLineClamp = on ? 'unset' : '2', {cls: 'ux-on'});
  });
  demo('scrim', art => {
    const body = one(art, '.body'), dlg = one(body, '.m.lift');
    layer(art, [one(body, '.ov'), dlg, one(art, '.callout')], {closers: all(dlg, '.btn'), scrim: one(body, '.ov')});
  }, 'foundations');
  demo('progressive-disclosure', art => {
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
  demo('padding-vs-gap', art =>
    all(art, '.half').forEach(h => stretch(all(h, '.fd-sp'), {min: 2, max: 30, label: v => v})));
  demo('proximity-spacing', art =>
    all(art, '.half').forEach(h => {
      const gaps = all(h, '.fd-sp'), after = sel => gaps.filter(g => g.previousElementSibling.matches(sel));
      stretch(after('.lbl'), {min: 0, max: 24});
      stretch(after('.inp'), {min: 0, max: 30});
    }));
  demo('whitespace', art => {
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
  demo('gutter', art => stretch(all(art, '.fd-hatch'), {axis: 'x', min: 0, max: 40}));
  demo('nested-radius', art => {
    const half = all(art, '.half')[1], outer = one(half, '.hl').parentElement, inner = one(half, '.hl'), note = one(half, '.fd-k');
    stretch([one(half, '.dim-x')], {axis: 'x', min: 2, max: 20, onChange: p => {
      outer.style.padding = p + 'px';
      inner.style.borderRadius = 22 - p + 'px';
      note.textContent = `${22 - p} = 22 − ${p}`;
    }});
  });
  const cycle = (el, values, fn) => { let i = 0; act(el, () => { i = (i + 1) % values.length; fn(values[i]); pop(el); }); };
  demo('line-height', art => {
    all(art, '.row.start').forEach((row, i) => {
      const pill = one(row, '.fd-pill'), text = one(row, '.fd-rule'), size = i ? 10.5 : 17;
      cycle(pill, i ? [1.7, 2, 1.2, 1.5] : [1.2, 1.5, 1], v => { pill.textContent = v.toFixed(1); text.style.setProperty('--lh', size * v + 'px'); });
    });
  });
  demo('leading', art => {
    const box = one(art, '.art > div'), band = one(box, '.fd-hatch');
    stretch([band], {min: 4, max: 30, onChange: g => {
      const lh = g + 21;
      box.style.lineHeight = lh + 'px';
      band.style.top = (lh + 17) / 2 - 4.5 + 'px';
    }});
  });
  demo('letter-spacing', art => {
    const [h, cap] = all(art, '.fd-pill.sub');
    cycle(h, [-0.03, -0.06, 0, 0.03], v => { h.textContent = (v < 0 ? '−' : '+') + Math.abs(v) + 'em'; h.parentElement.firstElementChild.style.letterSpacing = v - .01 + 'em'; });
    cycle(cap, [0.1, 0.2, 0, 0.05], v => { cap.textContent = '+' + v + 'em'; cap.parentElement.firstElementChild.style.letterSpacing = v + .04 + 'em'; });
  });
  demo('tracking', art => {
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
  demo('hit-area', art => {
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
  demo('hamburger-drawer', art => {
    const [left, right] = all(art, '.phone'), body = one(right, '.body'), ov = one(body, '.ov'), drawer = one(body, '.col.hl-s');
    const m = layer(art, [ov, drawer], {scrim: ov, again: null});
    act(one(right, '.ico.menu'), m.show, '메뉴 열기');
    act(one(left, '.ico.menu'), () => { m.show(); pop(drawer); }, '메뉴 열기');
    choose(all(drawer, '.ly-si'), () => setTimeout(m.hide, 180));
  });
  demo('tabs-nav', art => {
    const rows = all(art, '.ly-row');
    choose(all(art, '.tab'), i => shuffle(rows[0].parentElement, i), {role: 'tab'});
    rows.forEach(r => toggle(r, null, {target: one(r, '.cb'), role: 'checkbox', label: '할 일'}));
  });
  demo('bottom-tab-bar', art => {
    const content = one(art, '.body > .col');
    choose(all(art, '.ly-tabbar > span'), i => shuffle(content, i), {role: 'tab'});
  }, 'layouts');
  demo('touch-target', art =>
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
  demo('auto-fill-grid', art => {
    const labels = all(art, '.row.g8 + .row .tx');
    all(art, '.ly-fr').forEach((fr, i) => resizable(fr, {min: 30, max: 150, onChange: w => {
      const n = Math.max(1, Math.floor((w - 4) / 40));
      fr.style.gridTemplateColumns = `repeat(${n},1fr)`;
      labels[i].textContent = n + '열';
      labels[i].style.width = w + 'px';
    }}));
  });
  demo('card-grid', art => {
    const wf = one(art, '.wf');
    resizable(wf, {min: 60, max: wf.getBoundingClientRect().width / zoomOf(wf), onChange: w => {
      const n = w >= 150 ? 3 : w >= 95 ? 2 : 1;
      wf.style.gridTemplateColumns = `repeat(${n},1fr)`;
      wf.style.gridTemplateRows = `repeat(${6 / n},1fr)`;
    }});
  });
  demo('column-drop', art => {
    all(art, '.ly-fr').forEach(fr => {
      const label = fr.nextElementSibling;
      resizable(fr, {min: 28, max: 110, onChange: w => {
        const n = w >= 80 ? 4 : w >= 46 ? 2 : 1;
        fr.style.gridTemplateColumns = `repeat(${n},1fr)`;
        label.textContent = n + '열';
      }});
    });
  });
  demo('container-query-card', art => {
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
  demo('split-screen', art => {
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
  demo('search-suggest', art => {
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
  demo('search-no-results', art => {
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
  demo('form-validate-blur', art => {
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
  demo('form-password-toggle', art => {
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
  demo('kb-email', art => {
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
  demo('kb-date', art => {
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
  demo('fb-inline', art => {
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
  demo('fb-modal', art => {
    const body = one(art, '.body'), ov = one(body, '.ov'), dlg = one(body, '.pt-dlg'), [keep, del] = all(dlg, '.btn');
    const m = layer(art, [ov, dlg], {closers: [keep]});
    ov.addEventListener('click', () => shake(dlg));
    act(del, () => { const row = one(body, '.rw'); m.hide(); gone(row); atoast(body, '프로젝트를 삭제했어요', {undo: () => pop(gone(row, false))}); });
  });
  demo('filter-sheet', art => {
    const body = one(art, '.phone .body'), ov = one(body, '.ov'), sheet = one(body, '.abs'), chips = all(sheet, '.chip'), go = one(sheet, '.btn');
    const m = layer(art, [ov, sheet], {scrim: ov});
    const count = () => Math.floor(120 / (1 + 1.4 * chips.filter(c => c.classList.contains('on')).length));
    chips.forEach(c => toggle(c, () => { go.textContent = count() + '개 보기'; pop(go); }));
    act(go, () => { m.hide(); atoast(art, `상품 ${count()}개를 보여 줘요`); });
  });
  demo('fb-toast', art => {
    const body = one(art, '.body'), t = one(body, '.pt-toast'), rows = all(body, '.rw');
    let last, wait;
    rows.forEach(r => act(r, () => { last = r; gone(r); pop(gone(t, false)); clearTimeout(wait); wait = later(t, 4000, () => gone(t)); }, '이 메일 보관'));
    act(one(t, 'b'), () => { if (last) pop(gone(last, false)); last = null; gone(t); clearTimeout(wait); });
  });
  demo('fb-banner', art => {
    const bn = one(art, '.pt-bn'), fix = bn.lastElementChild;
    act(fix, () => {
      bn.style.background = 'var(--green)';
      bn.innerHTML = `<span class="row g4">${ico('check-circle', 'xs')}결제 수단을 바꿨어요</span>`;
      later(bn, 1600, () => { gone(bn); comeback(art, () => { bn.style.background = 'var(--red)'; bn.innerHTML = `<span class="row g4">${ico('alert', 'xs')}결제에 실패했어요</span>`; bn.append(fix); pop(gone(bn, false)); }); });
    });
  });
  demo('filter-chips', art => {
    const box = one(art, '.row.hl'), clear = one(box, '.pt-lnk'), head = one(art, '.hd > .tx');
    const paint = () => {
      const n = all(box, '.chip').length;
      head.textContent = `검색 결과 ${[240, 128, 64, 31][n]}개`;
      gone(clear, !n);
      if (!n && !one(box, '.tx')) box.insertAdjacentHTML('beforeend', '<span class="tx s mute">필터 없음</span>');
      if (!n) restore(art);
    };
    all(box, '.chip').forEach(c => act(one(c, '.ico.x'), () => { c.remove(); paint(); }, `${c.textContent.trim()} 필터 빼기`));
    act(clear, () => { all(box, '.chip').forEach(c => c.remove()); paint(); });
  });
  demo('fb-badge', art => {
    const bell = one(art, '.hd .hl'), cnt = one(bell, '.cnt');
    let n = 3;
    act(bell, () => { if (shown(cnt)) gone(cnt); else { cnt.textContent = ++n; pop(gone(cnt, false)); } }, '알림');
    choose(all(art, '.tab'), i => { if (i === 1) one(art, '.pt-dot')?.remove(); }, {role: 'tab'});
  });
  demo('state-loading', art => {
    const rows = [['#1042 원목 의자', '12월 18일', 'g', '배송 중'], ['#1041 스탠드 조명', '12월 16일', '', '배송 완료'], ['#1040 수납 선반', '12월 12일', '', '배송 완료'], ['#1039 러그', '12월 9일', 'r', '취소']];
    loads(one(art, '.col.hl'), rows.map(([a, b, c, d]) => `<div class="rw"><span class="glyph lg" style="width:16px;height:16px;border-radius:5px"></span><span class="col g2 grow"><span class="tx b">${a}</span><span class="tx s mute">${b}</span></span><span class="badge ${c}">${d}</span></div>`).join(''));
  });
  demo('loading-timing', art => {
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
  demo('user-control-freedom', art => {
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
  demo('hierarchy-size', art => emphasis(art, 'font-size:28px'));
  demo('hierarchy-weight', art => emphasis(art, 'font-size:16px;font-weight:850;color:var(--text)'));
  demo('proximity', art => stretch([one(art, '.pr-gap')], {min: 0, max: 34}));
  demo('fitts-law', art => {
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
  demo('ease-linear ease-out ease-in ease-in-out', art => {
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
  demo('ease-spring', art => act(one(art, '.st-ez'), () => restart(all(art, '.st-ez-x,.st-ez-y,.st-ez-blk')), '다시 재생'));
  demo('duration-scale', art => {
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
  demo('duration-feel', art => all(art, '.st-lane').forEach(l => act(l, () => restart(all(art, '.st-lane i')), '다시 출발')));
  demo('motion-status', art => {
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
  demo('transition-sheet', art => {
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
  demo('aria-invalid', art => {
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
  demo('a11y-modal-focus', art => {
    const box = one(art, '.cd-box'), trigger = one(box, ':scope > .btn'), dlg = one(box, '.m.lift'), btns = all(dlg, '.btn');
    const m = layer(art, [one(box, '.ov'), dlg, one(box, '.callout')], {closers: btns, again: null, onClose: () => trigger.focus({preventScroll: true}),
      onOpen: () => btns[0].focus({preventScroll: true})});
    act(trigger, m.show);
    btns.forEach((b, i) => {
      b.addEventListener('focus', () => btns.forEach(x => x.classList.toggle('cd-ring', x === b)));
      b.addEventListener('keydown', e => { if (e.key === 'Tab') { e.preventDefault(); btns[(i + (e.shiftKey ? -1 : 1) + btns.length) % btns.length].focus(); } });
    });
  });
  demo('aria-live', art => {
    const t = one(art, '.row.hl'), sr = one(art, '.cd-sr'), msg = one(t, '.tx'), said = ['저장했어요', '복사했어요', '보관했어요'];
    let i = 0;
    act(t, () => { i = (i + 1) % said.length; msg.textContent = said[i]; sr.textContent = `“${said[i]}”`; pop(t); pop(sr); }, '새 알림');
  });
  demo('aria-current', art => {
    const sr = one(art, '.cd-sr');
    choose(all(art, '.m.row > .tx'), (i, el) => sr.textContent = `“${el.textContent}, 링크, 현재 페이지”`, {look: (el, on) => {
      el.classList.toggle('b', on); el.classList.toggle('mute', !on); el.classList.toggle('hl', on);
      el.style.borderBottom = on ? '2px solid var(--m-ink)' : ''; el.style.paddingBottom = on ? '2px' : '';
    }});
  });
  demo('aria-expanded', art => {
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
  demo('unit-fr', art => {
    const tag = one(art, '.cd-tag'), grid = tag.nextElementSibling;
    cycle(tag, ['60px 1fr 2fr', '60px 1fr 1fr', '60px 2fr 1fr', '60px 1fr 3fr'], v => { tag.textContent = v; grid.style.gridTemplateColumns = v; });
  });

  /* ===== Comparisons on the topic home ===== */
  // Each half of a comparison answers on its own, so the difference can be felt side by side.
  demo('vs-modal-drawer-sheet', art => {
    all(art, '.half').forEach(h => {
      const mini = one(h, '.hm-mini'), parts = [one(mini, '.ov'), one(mini, '.hm-panel')];
      act(mini, () => parts.forEach(p => pop(gone(p, shown(p)))), one(h, '.vlabel').textContent + ' 열고 닫기');
    });
  });
  demo('vs-toast-alert-banner', art => {
    const [toast, alert, banner] = all(art, '.half').map(h => one(h, '.hm-mini'));
    const t = one(toast, '.hm-panel');
    act(toast, () => { pop(gone(t, false)); clearTimeout(t._wait); t._wait = later(t, 1800, () => gone(t)); }, '토스트 띄우기');
    act(alert, () => shake(one(alert, '.hm-panel')), '알림');
    act(banner, () => { const b = one(banner, '.hm-panel'); pop(gone(b, shown(b))); }, '배너 닫고 열기');
  });
  demo('vs-tooltip-popover', art => {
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
  demo('vs-badge-tag-chip', art => {
    const [b, t, c] = all(art, '.half');
    one(b, '.badge').addEventListener('click', e => shake(e.currentTarget));
    all(t, '.row span').forEach(tag => act(tag, () => atoast(art, `${tag.textContent} 글 모음으로 이동해요`, {icon: 'tag'})));
    const rows = all(c, '.row');
    choose(all(rows[0], '.chip'), null, {cls: 'on'});
    all(rows[1], '.chip').forEach(chip => act(one(chip, '.ico.x'), () => { chip.remove(); if (!one(rows[1], '.chip')) restore(art); }, '필터 빼기'));
  });
  demo('vs-select-combobox', art => {
    const [l, r] = all(art, '.half'), trigger = one(l, '.inp'), menu = one(l, '.menu');
    listbox(art, trigger, menu, all(menu, '.li'), one(trigger, '.v'), (it, on) => { it.classList.toggle('on', on); one(it, '.ico')?.remove(); if (on) it.insertAdjacentHTML('beforeend', `<i class="ico check xs" style="margin-left:auto"></i>`); });
    suggest(art, one(r, '.inp'), one(r, '.menu'), '지역 검색', {make: (c, q) => `<span class="li" data-v>${bold(c, q)}</span>`});
  });
  demo('vs-tabs-segmented', art => {
    const [l, r] = all(art, '.half'), lines = all(l, '.ln'), path = one(r, 'svg path');
    choose(all(l, '.tab'), i => lines.forEach((ln, n) => ln.style.setProperty('--w', 40 + (i * 19 + n * 27) % 55 + '%')), {role: 'tab'});
    choose(all(r, '.row.hl > span'), i => path.setAttribute('d', trends[i + 1]), {look: segLook, initial: 1});
  });
  demo('vs-checkbox-switch', art => {
    const [l, r] = all(art, '.half');
    all(l, '.row').forEach(row => toggle(row, null, {target: one(row, '.cb'), role: 'checkbox'}));
    act(one(l, '.btn'), () => atoast(l, '저장했어요', {ms: 1600}));
    all(r, '.row.between').forEach(row => toggle(row, on => atoast(r, `${row.textContent.trim()} ${on ? '켬' : '끔'}`, {ms: 1200}), {target: one(row, '.sw'), role: 'switch'}));
  });
  demo('vs-menu-select', art => {
    const [l, r] = all(art, '.half'), menu = one(l, '.menu');
    menuOf(art, one(l, '.btn'), menu, all(menu, '.li'), (i, it) => atoast(l, `${textOf(it)} 실행`, {ms: 1400}));
    const trigger = one(r, '.inp'), list = one(r, '.menu');
    listbox(art, trigger, list, all(list, '.li'), one(trigger, '.v'), (it, on) => { it.classList.toggle('on', on); one(it, '.ico')?.remove(); if (on) it.insertAdjacentHTML('beforeend', `<i class="ico check xs" style="margin-left:auto"></i>`); });
  });
  demo('vs-loaders', art => {
    const [a, b, c] = all(art, '.half'), btn = one(a, '.btn');
    act(btn, () => { const done = !btn.dataset.done; btn.dataset.done = done ? 1 : ''; btn.innerHTML = done ? ico('check', 'xs') + '저장됨' : '<span class="spin"></span>저장 중'; });
    loads(one(b, '.col.hl'), '<div class="row g4"><span class="av sm c3"></span><span class="tx s b">지훈</span></div><span class="img" style="height:26px"></span>', 900);
    const fill = one(c, '.bar i'), pct = one(c, 'b');
    act(c, () => run(c, 1600, p => { const v = Math.round(p * 100); fill.style.setProperty('--v', v + '%'); pct.textContent = v + '%'; }), '업로드 진행');
  });
  demo('vs-paging', art => {
    const [a, b, c] = all(art, '.half');
    choose(all(a, '.hm-pg').filter(p => /\d/.test(p.textContent)), null);
    const line = () => { const l = document.createElement('span'); l.className = 'ln'; l.style.setProperty('--w', '100%'); return pop(l); };
    const more = one(b, '.btn');
    act(more, () => { more.before(line()); if (all(b, '.ln').length >= 5) gone(more); });
    const spin = one(c, '.spinner');
    act(spin, () => { spin.before(line()); const ls = all(c, '.ln'); if (ls.length > 5) ls[0].remove(); }, '더 불러오기');
  });
  demo('vs-menu-icons', art => {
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
  demo('vs-carousel-slider', art => {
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
  function hydrate(stage) {
    let art = one(stage, ':scope > .art');
    const tpl = templates.get(stage);
    if (tpl && art.dataset.used) {
      const fresh = tpl.cloneNode(true);
      if (stage.dataset.zoom) all(fresh, '[id]').forEach(el => el.removeAttribute('id'));
      art.replaceWith(fresh);
      art = fresh;
    }
    art.dataset.used = 1;
    clearComeback(art);
    demos.get(stage.dataset.demo).setup(art, stage.dataset.demo);
    // Touched drawings quietly go back to how they were drawn once they leave the screen.
    const touched = () => { stage.dataset.touched = 1; };
    ['pointerdown', 'keydown', 'input'].forEach(t => art.addEventListener(t, touched, {capture: true}));
    delete stage.dataset.touched;
  }
  // A drawing emptied by the user (every chip removed, say) is drawn again with the next click on it.
  const restore = art => comeback(art, () => { const stage = art.closest('.stage'); if (stage) hydrate(stage); });
  const offscreen = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting && e.target.dataset.touched && !e.target.contains(document.activeElement)) hydrate(e.target);
  }));
  // The zoom window shows the same example, larger.
  window.renderUIDemo = (visual, figure) => {
    visual.parentElement.classList.toggle('ux-enabled', demos.has(figure.id));
    const stage = visual.firstElementChild, source = one(figure, ':scope > .stage');
    if (!demos.has(figure.id) || !stage?.classList.contains('stage') || !templates.has(source)) return;
    templates.set(stage, templates.get(source));
    one(stage, ':scope > .art').dataset.used = 1;
    stage.dataset.demo = figure.id;
    stage.dataset.zoom = 1;
    hydrate(stage);
  };
  function registerCards() {
    const cards = all(document, 'main .fig').filter(f => demos.has(f.id) && one(f, ':scope > .stage > .art'));
    for (const figure of cards) {
      const stage = one(figure, ':scope > .stage');
      templates.set(stage, one(stage, ':scope > .art').cloneNode(true));
      stage.classList.add('ux-live');
      stage.removeAttribute('aria-hidden');
      stage.setAttribute('role', 'group');
      stage.setAttribute('aria-label', one(figure, 'h3').firstChild.textContent + ' 예시');
      const skip = document.createElement('button');
      skip.type = 'button';
      skip.className = 'skip';
      skip.textContent = '예시 건너뛰기';
      skip.onclick = () => one(figure, '.copy-name, .fig-open').focus();
      stage.before(skip);
      stage.dataset.demo = figure.id;
      figure.classList.add('ux-has-live');
      hydrate(stage);
      offscreen.observe(stage);
    }
  }
  // app.js wraps every drawing in its artboard after this file runs, so cards are wired once the page is parsed.
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', registerCards);
  else registerCards();
})();
