/* Live examples for UI/UX. Each example owns only the DOM inside its preview. */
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

  // Register by figure ID. The comparison cards use the same examples as the dictionary.
  const demos = new Map();
  function demo(ids, hint, render) {
    ids.split(' ').forEach(id => demos.set(id, {hint, render}));
  }
  demo('carousel', '그림을 끌어 넘기고 하트와 조절 버튼을 눌러 보세요.', root => carousel(root));

  function mount(area, id) {
    const {hint, render} = demos.get(id);
    area.innerHTML = '<div class="ux-example"></div>';
    render(area.firstChild, id);
    return hint;
  }

  window.renderUIDemo = (visual, figure, fitZoom) => {
    visual.classList.remove('ux-live');
    visual.parentElement.classList.toggle('ux-enabled', demos.has(figure.id));
    if (!demos.has(figure.id)) return;
    const toolbar = document.createElement('div');
    toolbar.className = 'ux-demo ux-tools';
    toolbar.innerHTML = `<div class="ux-segments" role="group" aria-label="예시 보기 방식"></div>${reset}`;
    const preview = document.createElement('div');
    preview.className = 'ux-demo ux-preview ux-canvas';
    preview.dataset.demo = figure.id;
    const help = document.createElement('div');
    help.className = 'ux-help';
    help.innerHTML = '<b>해보기</b><span></span>';
    visual.append(toolbar, help, preview);
    const restart = one(toolbar, '.ux-reset');
    const init = () => { help.lastChild.textContent = mount(preview, figure.id); };
    restart.onclick = init;
    init();
    choices(toolbar.firstChild, [icon('cursor')+'직접 해보기','그림'], index => {
      visual.classList.toggle('ux-live', index === 0);
      preview.hidden = help.hidden = restart.hidden = index !== 0;
      fitZoom();
    });
  };

  // Every card with an example runs it in place, where the drawing was: nothing has to be opened to try it.
  // The drawing stays in the page for print and for the zoom window's 그림 view.
  function registerCards() {
    const cards = all(document, 'main .fig').filter(f => demos.has(f.id));
    for (const figure of cards) {
      const stage = one(figure,'.stage');
      const live = document.createElement('div');
      live.className = 'ux-demo ux-inline ux-canvas';
      live.dataset.demo = figure.id;
      live.innerHTML = `<div class="ux-cardbar"><b>${icon('cursor')}해보기</b><span></span>`+
        `<button type="button" class="ux-reset" aria-label="예시 초기화" title="초기화">${icon('refresh')}</button></div><div class="ux-body"></div>`;
      if (stage) live.style.setProperty('--ar', getComputedStyle(stage).getPropertyValue('--ar') || 1.3333);
      const area = one(live,'.ux-body');
      const init = () => { one(live,'.ux-cardbar span').textContent = mount(area, figure.id); };
      one(live,'.ux-reset').onclick = init;
      if (stage) stage.before(live); else one(figure,'figcaption').before(live);
      figure.classList.add('ux-has-live');
      figure.dataset.k = (figure.dataset.k || '') + ' 직접 해보기 체험';
      init();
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

  const box = html => `<div class="ux-box">${html}</div>`;
  const output = '<div class="ux-note" role="status"></div>';
  const mainButton = text => button(text,'ux-main');
  const segments = '<div class="ux-segments"></div>';
  const list = (labels, type = 'checkbox', group = '') => labels.map((label, i) =>
    `<label class="ux-check"><input type="${type}" ${type === 'radio' ? `name="${group}"` : ''} ${i === 0 ? 'checked' : ''}>${label}</label>`).join('');
  const select = (label, values) => `<label>${label}<select>${values.map(v => `<option>${v}</option>`).join('')}</select></label>`;

  demo('button-variants button-sizes interaction-states', '버튼을 눌러 크기와 강조 방식에 따른 차이를 느껴 보세요.', (root,id) => {
    const size = id === 'button-sizes';
    const labels = size ? ['32px','40px','48px'] : ['Primary','Secondary','Outline','Ghost','Destructive','Link'];
    const desc = ['가장 중요한 행동','보조 행동','테두리로 구분하는 행동','배경 없이 가벼운 행동','삭제처럼 주의할 행동','다른 곳으로 이동'];
    root.innerHTML = box('<div class="ux-center">' + labels.map(x => button(x)).join('') + '</div>' + output);
    one(root,'.ux-note').textContent = '버튼을 하나 골라 보세요.';
    all(root,'button').forEach((b, i) => {
      b.style.cssText = size ? 'background:var(--text);color:var(--bg);min-height:0;height:'+labels[i] :
        ['background:var(--text);color:var(--bg)','background:var(--surface-2);border-color:transparent','','border-color:transparent','background:#c72c27;color:white','border-color:transparent;text-decoration:underline;color:var(--blue)'][i];
      b.onclick = () => one(root,'.ux-note').textContent = b.textContent+' · '+(size ? ['작은 보조 버튼','기본 버튼','넓은 터치 영역'][i] : desc[i]);
    });
    mark(one(root, size ? '.ux-center' : 'button'));
  });
  demo('toggle-button icon-button toolbar rich-text-editor','굵게와 기울임을 함께 켜거나 하나씩 꺼 보세요.', (root,id) => {
    root.innerHTML = box(row(iconButton('bold','굵게') + iconButton('italic','기울임')) + '<div class="ux-note" contenteditable="true" role="textbox" aria-label="편집할 글">직접 문장을 바꿔 보세요.</div>');
    all(root,'button').forEach((b,i) => {
      b.setAttribute('aria-pressed',false);
      b.onclick = () => {
        const on = b.getAttribute('aria-pressed') === 'false';
        b.setAttribute('aria-pressed',on);
        one(root,'.ux-note').style[i ? 'fontStyle':'fontWeight'] = on ? (i ? 'italic':'800') : '';
      };
    });
    mark(one(root, id === 'toolbar' || id === 'rich-text-editor' ? '.ux-row' : 'button'));
  });
  demo('button-group', '이전과 다음으로 날짜를 바꾸고 오늘로 돌아오세요.', root => {
    root.innerHTML = box('<strong></strong>'+row(button('이전')+mainButton('오늘')+button('다음')));
    let date = new Date();
    const update = () => one(root,'strong').textContent = date.toLocaleDateString('ko-KR',{dateStyle:'full'});
    all(root,'button').forEach((b,i) => b.onclick = () => {
      if (i === 1) date = new Date(); else date.setDate(date.getDate()+i-1);
      update();
    });
    mark(one(root,'.ux-row'));
    update();
  });
  demo('switch', '스위치를 누르면 각 설정이 바로 바뀌어요.', root => {
    root.innerHTML = box(['푸시 알림','이메일 알림','야간 방해 금지'].map((label,i) =>
      `<button type="button" role="switch" aria-checked="${i !== 1}" class="ux-switch">${label}</button>`).join(''));
    all(root,'button').forEach(b => b.onclick = () => b.setAttribute('aria-checked', b.getAttribute('aria-checked') !== 'true'));
    mark(one(root,'button'));
  });
  demo('checkbox','일부만 선택한 뒤 전체 동의의 표시를 살펴보세요.', root => {
    root.innerHTML = box(list(['전체 동의','이용약관 (필수)','개인정보 처리 (필수)','마케팅 수신 (선택)']) + mainButton('선택 저장'));
    const [parent,...items] = all(root,'input');
    items[0].checked = items[1].checked = true;
    const update = () => {
      parent.checked = items.every(el => el.checked);
      parent.indeterminate = !parent.checked && items.some(el => el.checked);
    };
    parent.onchange = () => items.forEach(el => el.checked = parent.checked);
    items.forEach(el => el.onchange = update);
    one(root,'button').onclick = () => toast(root, items.filter(el => el.checked).length+'개 선택을 저장했어요');
    mark(parent);
    update();
  });
  demo('radio','한 옵션을 선택하면 나머지 선택이 해제돼요.', root => {
    root.innerHTML = box('<strong>결제 주기</strong>'+list(['월간 · 9,900원','연간 · 99,000원'],'radio',unique('ux-period')) + output);
    const update = () => one(root,'.ux-note').textContent = all(root,'input')[0].checked ? '1년 합계 118,800원' : '1년 합계 99,000원 · 19,800원 절약';
    root.onchange = update;
    all(root,'input').forEach(el => mark(el));
    update();
  });
  demo('slider','손잡이를 끌거나 방향키로 가격 범위를 조절해 보세요.', root => {
    root.innerHTML = box(range('최저가',0,100,20,'천 원') + range('최고가',0,100,80,'천 원') + '<div class="bar sub"><i></i></div>');
    const [low, high] = all(root,'input');
    mark(low);
    mark(high);
    low.addEventListener('input', () => low.value = Math.min(+low.value,+high.value));
    high.addEventListener('input', () => high.value = Math.max(+low.value,+high.value));
    bindRanges(root, (l,h) => one(root,'i').style.cssText = `margin-left:${l}%;width:${h-l}%`);
  });
  demo('number-input','수량을 변경하면 합계도 바뀌어요.', root => {
    root.innerHTML = box(row('<strong>수량</strong><span class="ux-row">'+iconButton('minus','수량 줄이기')+'<output></output>'+iconButton('plus','수량 늘리기')+'</span>') + output);
    mark(one(root,'span'));
    let n = 2;
    const [minus,plus] = all(root,'button');
    function update() {
      one(root,'output').value = n;
      one(root,'.ux-note').textContent = '합계 '+(n*12000).toLocaleString('ko-KR')+'원';
      minus.disabled = n === 1;
      plus.disabled = n === 99;
    }
    minus.onclick = () => { n--; update(); };
    plus.onclick = () => { n++; update(); };
    update();
  });
  demo('rating','별을 눌러 평점을 바꿔 보세요.', root => {
    root.innerHTML = box('<div class="ux-center">'+[1,2,3,4,5].map(n => iconButton('star',n+'점')).join('')+'</div>'+output);
    const stars = all(root,'button');
    function rate(n) {
      stars.forEach((b,i) => { b.innerHTML = icon(i<n ? 'star-f':'star'); b.style.color = i<n ? 'var(--accent)':'var(--muted)'; b.setAttribute('aria-pressed',i+1 === n); });
      one(root,'.ux-note').textContent = n+' / 5점';
    }
    stars.forEach((b,i) => b.onclick = () => rate(i+1));
    mark(one(root,'.ux-center'));
    rate(3);
  });
  demo('select','목록에서 한 나라를 선택해 보세요.', root => {
    root.innerHTML = box(select('국가',['대한민국','일본','미국','캐나다','독일'])+output);
    const update = () => one(root,'.ux-note').textContent = '국가 번호 '+['+82','+81','+1','+1','+49'][one(root,'select').selectedIndex];
    mark(one(root,'select'));
    root.onchange = update;
    update();
  });
  demo('combobox search-bar search-suggest search-no-results','서울이나 부산을 입력하고 후보를 선택하세요.', (root,id) => {
    const cities = ['서울 강남구','서울 마포구','서울 송파구','부산 해운대구','부산 수영구','제주 제주시','강원 강릉시'];
    root.innerHTML = box('<label>지역 검색<input type="search" value="서울" autocomplete="off"></label><div class="ux-menu"></div>');
    const input = one(root,'input'), menu = one(root,'.ux-menu');
    if (id === 'combobox' || id === 'search-bar') mark(input);
    if (id !== 'search-bar') mark(menu);
    function update() {
      const results = cities.filter(x => x.includes(input.value.trim())).slice(0,3);
      menu.hidden = false;
      menu.innerHTML = results.map(x => button(x)).join('') || '<small>일치하는 지역이 없어요.</small>';
      all(menu,'button').forEach(b => b.onclick = () => { input.value = b.textContent; input.focus(); menu.hidden = true; });
    }
    input.oninput = input.onfocus = update;
    input.onkeydown = e => {
      if (!e.isComposing && !menu.hidden && e.key === 'Enter') one(menu,'button')?.click();
      if (e.key === 'ArrowDown') { update(); one(menu,'button')?.focus(); }
    };
    menu.onkeydown = e => {
      if (e.key === 'ArrowUp') (e.target.previousElementSibling || input).focus();
      if (e.key === 'ArrowDown') e.target.nextElementSibling?.focus();
    };
    update();
  });
  demo('input-error form-validate-blur text-field aria-invalid kb-email fb-inline','예시 이메일을 수정하고 확인해 보세요.', (root,id) => {
    const helpId = unique('ux-validation');
    root.innerHTML = box('<label>이메일<input type="email" required autocomplete="off" value="hello@" aria-describedby="'+helpId+'"></label><small id="'+helpId+'" role="status"></small>'+mainButton('확인'));
    const input = one(root,'input'), help = one(root,'small');
    const field = id === 'text-field' || id === 'kb-email';
    if (field) mark(input);
    const validate = () => {
      const valid = input.validity.valid;
      input.setAttribute('aria-invalid',!valid);
      help.className = (valid ? 'ux-success':'ux-error')+(field ? '':' ux-subject');
      help.textContent = valid ? '사용할 수 있는 형식이에요.' : 'hello@example.com 형식으로 입력해 주세요.';
    };
    one(root,'button').onclick = validate;
    if (id === 'form-validate-blur') input.onblur = validate;
    else { input.oninput = validate; validate(); }
  });
  demo('textarea truncation','문장을 입력하고 글자 수와 줄임 표시를 확인하세요.', (root,id) => {
    root.innerHTML = box('<label>한 줄 소개<textarea rows="3" maxlength="100">처음 만나는 사람도 쉽게 쓸 수 있는 화면을 만들어요.</textarea></label><small></small>'+output);
    const field = one(root,'textarea'), note = one(root,'.ux-note');
    note.style.cssText = 'white-space:nowrap;overflow:hidden;text-overflow:ellipsis';
    mark(id === 'truncation' ? note : field);
    field.oninput = () => { one(root,'small').textContent = field.value.length+' / 100'; note.textContent = field.value; };
    field.oninput();
  });
  demo('form-password-toggle input-adornment','눈 아이콘으로 예시 비밀번호를 확인해 보세요.', root => {
    root.innerHTML = box('<div class="ux-row" style="flex-wrap:nowrap"><input aria-label="예시 비밀번호" type="password" autocomplete="new-password" readonly value="Example123">'+iconButton('eye','비밀번호 표시')+'</div>');
    const toggle = one(root,'button'), input = one(root,'input');
    toggle.setAttribute('aria-pressed',false);
    mark(toggle);
    toggle.onclick = () => {
      input.type = input.type === 'text' ? 'password':'text';
      toggle.setAttribute('aria-pressed',input.type === 'text');
    };
  });
  demo('date-picker date-range-picker time-picker color-picker kb-date tok-color','입력칸을 눌러 값을 바꿔 보세요.', (root,id) => {
    const type = id.startsWith('time') ? 'time' : id.includes('color') ? 'color':'date';
    const fields = id.includes('range') ? ['체크인','체크아웃'] : [{date:'날짜',time:'시간',color:'강조색'}[type]];
    root.innerHTML = box(fields.map((label,i) => `<label>${label}<input type="${type}" value="${{date:i?'2026-12-22':'2026-12-18',time:'14:30',color:'#ff5a36'}[type]}" style="height:46px"></label>`).join('')+output);
    const [first,last] = all(root,'input'), note = one(root,'.ux-note');
    mark(first);
    mark(last);
    root.oninput = () => {
      if (last) {
        last.min = first.value;
        const nights = (last.valueAsNumber-first.valueAsNumber)/86400000;
        note.textContent = nights > 0 ? nights+'박' : '체크아웃 날짜를 체크인 이후로 골라 주세요.';
      } else {
        note.textContent = first.value;
        if (type === 'color') note.style.borderLeft = '24px solid '+first.value;
      }
    };
    root.oninput();
  });


  demo('modal alert-dialog side-sheet bottom-sheet scrim fb-modal filter-sheet hamburger-drawer hamburger-menu transition-sheet a11y-modal-focus','패널을 열고 바깥쪽을 누르거나 Esc로 닫아 보세요.', (root,id) => {
    const type = ['bottom-sheet','filter-sheet','transition-sheet'].includes(id) ? 'sheet' : ['side-sheet','hamburger-drawer','hamburger-menu'].includes(id) ? 'drawer':'modal';
    const menu = id.startsWith('hamburger');
    const confirm = id === 'alert-dialog';
    root.innerHTML = box(row('<strong>여행지 목록</strong>' + (menu ? iconButton('menu','메뉴 열기') : mainButton(confirm ? '목록 삭제' : icon('sliders')+'필터 열기'))) + output);
    const trigger = one(root,'button'), status = one(root,'.ux-note');
    const name = id === 'scrim' ? 'Scrim' : confirm ? 'Alert dialog' : type === 'modal' ? 'Modal' : menu ? 'Drawer' :
      id === 'side-sheet' ? 'Drawer · Side sheet' : id === 'transition-sheet' ? 'Sheet' : 'Bottom sheet';
    if (menu) mark(trigger);
    cue(trigger);
    const places = ['제주','강릉','설악'];
    let active = [true,true,true];
    const update = () => status.textContent = places.filter((_,i) => active[i]).join(' · ') || '여행지가 없어요.';
    update();
    trigger.onclick = () => {
      const title = menu ? '메뉴' : confirm ? '목록을 삭제할까요?' : '여행지 필터';
      const html = menu ? ['홈','내 여행','설정'].map(x => button(x)).join('') : confirm ? row(button('취소')+mainButton('삭제')) : list(places)+mainButton('적용');
      const {layer,dismiss} = overlay(canvas(root), type, title, html, trigger, null, name);
      const fields = all(layer,'input');
      fields.forEach((el,i) => el.checked = active[i]);
      if (menu) {
        all(layer,'button').slice(1).forEach(b => b.onclick = () => { status.textContent = b.textContent; dismiss(); });
        return;
      }
      if (confirm) all(layer,'button')[1].onclick = () => dismiss();
      one(layer,'.ux-main').onclick = () => {
        active = fields.map(el => el.checked);
        update();
        dismiss();
        if (confirm) { trigger.disabled = true; toast(root,'삭제했어요',() => { trigger.disabled = false; active = [true,true,true]; update(); }); }
      };
    };
  });
  demo('toast fb-toast copy-success user-control-freedom aria-live','저장한 뒤 알림이 사라지기 전에 실행 취소를 눌러 보세요.', root => {
    root.innerHTML = box(row('<strong>여행 계획</strong>'+mainButton('저장')) + output);
    const save = one(root,'button');
    let saved = false;
    function paint() {
      save.textContent = saved ? '저장 취소':'저장';
      one(root,'.ux-note').textContent = saved ? '저장 목록에 있어요.' : '아직 저장하지 않았어요.';
    }
    save.onclick = () => {
      saved = !saved;
      paint();
      toast(canvas(root),saved ? '저장했어요':'저장을 취소했어요', () => { saved = !saved; paint(); save.focus(); }, 'Toast');
    };
    cue(save);
    paint();
  });
  demo('alert fb-alert banner fb-banner','공지를 띄우고 닫아 보세요. 닫기 전까지 계속 보여요.', (root,id) => {
    const banner = id.includes('banner');
    root.innerHTML = box('<strong>팀 작업 공간</strong>'+mainButton('공지 표시'));
    const trigger = one(root,'button');
    cue(trigger);
    trigger.onclick = () => {
      const notice = document.createElement('div');
      notice.className = 'ux-row ux-notice'+(banner ? ' ux-banner':'');
      notice.innerHTML = '<strong role="status">'+(banner ? '오늘 밤 11시 서비스 점검' : '무료 체험이 3일 남았어요.')+'</strong>'+iconButton('x','공지 닫기');
      mark(notice, banner ? 'Banner':'Alert');
      if (banner) canvas(root).append(notice); else trigger.before(notice);
      trigger.disabled = true;
      const close = one(notice,'button');
      close.onclick = () => { notice.remove(); trigger.disabled = false; trigger.focus(); };
      close.focus();
    };
  });
  demo('tooltip popover','도움말에 마우스를 올리거나 눌러 보세요.', (root,id) => {
    const tip = id === 'tooltip';
    root.innerHTML = box(row('<strong>공개 범위</strong>'+iconButton('help','공개 범위 설명'))+'<div class="ux-note" hidden>링크가 있는 사람만 볼 수 있어요.'+(tip ? '' : button('확인'))+'</div>');
    const b = one(root,'button'), panel = one(root,'.ux-note');
    mark(panel, tip ? 'Tooltip':'Popover');
    cue(b);
    function show(open) {
      panel.hidden = !open;
      b.setAttribute('aria-expanded',open);
    }
    if (tip) {
      panel.setAttribute('role','tooltip');
      panel.id = unique('ux-tip');
      b.setAttribute('aria-describedby',panel.id);
      b.onmouseenter = b.onfocus = () => show(true);
      b.onmouseleave = b.onblur = () => show(false);
    } else one(panel,'button').onclick = () => { show(false); b.focus(); };
    b.onclick = () => show(tip || panel.hidden);
    root.onkeydown = e => {
      if (e.key === 'Escape' && !panel.hidden) { e.preventDefault(); show(false); }
    };
  });
  demo('dropdown-menu split-button kebab meatball action-sheet','메뉴에서 작업을 선택해 보세요.', (root,id) => {
    const split = id === 'split-button', sheet = id === 'action-sheet';
    const actions = split ? ['병합하기','스쿼시 후 병합','리베이스 후 병합'] : ['복제','보관','휴지통으로 이동'];
    root.innerHTML = box(row((split ? '<span class="ux-row">'+mainButton(actions[0]) : '<strong>여행 계획</strong>') +
      iconButton(split ? 'chev-down' : id === 'kebab' ? 'more-v':'more','작업 메뉴') + (split ? '</span>':'')) + output);
    const toggle = one(root,'button[aria-label]'), status = one(root,'.ux-note');
    if (split) mark(toggle.parentElement);
    if (id === 'kebab' || id === 'meatball') mark(toggle);
    cue(toggle);
    const act = label => status.textContent = label+' 완료';
    if (split) one(root,'.ux-main').onclick = () => act(actions[0]);
    status.textContent = '작업을 선택해 주세요.';
    toggle.setAttribute('aria-expanded',false);
    toggle.onclick = () => {
      const html = actions.map(x => button(x)).join('');
      let menu, close;
      if (sheet) {
        const {layer,dismiss} = overlay(canvas(root),'sheet','작업 선택','<div class="ux-menu">'+html+'</div>',toggle,()=>toggle.setAttribute('aria-expanded',false),'Action sheet');
        menu = one(layer,'.ux-menu');
        close = dismiss;
      } else {
        menu = one(root,'.ux-menu');
        close = () => { menu.remove(); toggle.setAttribute('aria-expanded',false); toggle.focus(); };
        if (menu) { close(); return; }
        menu = document.createElement('div');
        menu.className = 'ux-menu';
        menu.innerHTML = html;
        if (id === 'dropdown-menu') mark(menu,'Dropdown menu');
        status.before(menu);
        root.onkeydown = e => { if (e.key === 'Escape' && menu.isConnected) { e.preventDefault(); close(); } };
      }
      toggle.setAttribute('aria-expanded',true);
      all(menu,'button').forEach(b => b.onclick = () => { act(b.textContent); close(); });
    };
  });
  demo('chip filter-chips multi-select badge-tag-chip','칩을 눌러 여러 항목을 함께 선택하거나 해제하세요.', (root,id) => {
    const options = id === 'multi-select' ? ['지훈','서연','민수'] : ['디자인','개발','기획'];
    root.innerHTML = box(row(options.map(x => button(x,'ux-chip')).join(''))+output);
    const buttons = all(root,'button');
    mark(one(root,'.ux-row'));
    function paint() {
      const selected = buttons.filter(b => b.getAttribute('aria-pressed') === 'true');
      one(root,'.ux-note').textContent = selected.length+'개 선택 · '+(selected.map(b=>b.textContent).join(', ') || '없음');
    }
    buttons.forEach((b,i) => {
      b.setAttribute('aria-pressed',i===0);
      b.onclick = () => { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); paint(); };
    });
    paint();
  });
  demo('badge fb-badge tag notification-badge','상태나 분류를 바꾸고 라벨을 확인해 보세요.', (root,id) => {
    const labels = id === 'tag' ? ['디자인','기획','개발'] : id === 'notification-badge' || id === 'fb-badge' ? ['0','1','9','100'] : ['대기','진행 중','완료'];
    root.innerHTML = box(row('<strong>프로젝트</strong><span class="ux-badge"></span>') + select(id === 'tag' ? '분류' : isNaN(labels[0]) ? '상태':'읽지 않은 알림',labels));
    mark(one(root,'.ux-badge'));
    const update = () => {
      const value = one(root,'select').value, badge = one(root,'.ux-badge');
      badge.hidden = value === '0';
      badge.textContent = value === '100' ? '99+' : value;
    };
    root.onchange = update;
    update();
  });
  demo('tabs tabs-nav bottom-tab-bar aria-current','항목을 선택하면 해당 화면으로 바뀌어요.', (root,id) => {
    const bottom = id === 'bottom-tab-bar';
    const tabs = '<div class="ux-tabs"></div>';
    root.innerHTML = box(bottom ? output + tabs : tabs + output);
    mark(one(root,'.ux-tabs'));
    choices(one(root,'.ux-tabs'), ['개요','일정','준비물'], i => {
      one(root,'.ux-note').textContent = ['제주도에서 보내는 2박 3일','첫날 오름 산책 · 둘째 날 해변','운동화, 선크림, 카메라'][i];
      if (id === 'aria-current') all(root,'button').forEach((b,n) => b.setAttribute('aria-current', n===i ? 'page':'false'));
    });
  });
  demo('segmented-control','기간을 바꿔 같은 데이터의 다른 보기를 확인하세요.', root => {
    root.innerHTML = box('<strong>방문자 수</strong>'+segments+'<div class="ux-chart">'+ '<i></i>'.repeat(7)+'</div>');
    mark(one(root,'.ux-segments'));
    choices(one(root,'.ux-segments'),['일','주','월','년'],i => {
      const values = [[1,3,2,5,7,4,8],[7,5,9,6,8,3,5],[1,4,8,3,7,9,6],[2,3,4,7,6,8,9]][i];
      all(root,'i').forEach((bar,j) => bar.style.height = values[j]*10+'%');
      one(root,'strong').textContent = ['시간별','요일별','날짜별','월별'][i]+' 방문자 수';
    },1);
  });
  demo('accordion faq progressive-disclosure aria-expanded','질문을 눌러 답변을 펼치거나 접어 보세요.', root => {
    root.innerHTML = box(['예약을 변경할 수 있나요?','주차가 가능한가요?','체크인은 몇 시인가요?'].map(q =>
      button(q+icon('chev-down'))+'<div class="ux-note" hidden></div>').join(''));
    mark(one(root,'.ux-box'));
    all(root,'button').forEach((b,i) => {
      const panel = b.nextElementSibling;
      panel.textContent = ['하루 전까지 변경할 수 있어요.','건물 뒤 무료 주차장을 이용하세요.','오후 3시부터 가능해요.'][i];
      b.setAttribute('aria-expanded',false);
      b.onclick = () => { panel.hidden = !panel.hidden; b.setAttribute('aria-expanded',!panel.hidden); };
    });
  });

  demo('spinner skeleton progress-bar state-loading loading-button loading-timing motion-status','불러오기를 눌러 대기 상태와 완료 화면을 확인하세요.', (root,id) => {
    const progress = id === 'progress-bar' || id === 'motion-status';
    const skeleton = id === 'skeleton' || id === 'state-loading';
    root.innerHTML = box('<div role="status">여행 목록</div>'+mainButton('불러오기'));
    const b = one(root,'button'), status = one(root,'[role=status]');
    cue(b);
    b.onclick = () => {
      b.disabled = true;
      b.innerHTML = (progress || skeleton ? '' : '<span class="spinner"></span>')+'불러오는 중';
      status.innerHTML = progress ? '<progress value="0" max="100" aria-label="진행률"></progress> <output>0%</output>' :
        skeleton ? '<div class="ux-sample"><div class="skel" style="height:20px"></div><div class="skel" style="height:14px;width:70%"></div></div>' : '여행 목록을 가져오고 있어요.';
      mark(progress ? one(status,'progress') : skeleton ? one(status,'.ux-sample') : b, skeleton ? 'Skeleton':'');
      let n = 0;
      function tick() {
        if (!b.isConnected) return;
        if (progress) {
          one(status,'progress').value = n;
          one(status,'output').value = n+'%';
        }
        if (n < 100) { n += 5; setTimeout(tick,95); return; }
        status.textContent = '제주 · 강릉 · 설악';
        b.classList.remove('ux-subject');
        b.innerHTML = icon('refresh')+'다시 불러오기';
        b.disabled = false;
      }
      tick();
    };
  });
  demo('pagination load-more infinite','페이지 번호나 더 보기로 이동하거나 목록 안에서 스크롤하세요.', (root,id) => {
    const paging = id === 'pagination', infinite = id === 'infinite';
    root.innerHTML = box('<div class="ux-list" tabindex="0" aria-label="여행지 목록"></div>'+(paging ? segments : infinite ? '<small>아래로 스크롤하세요.</small>' : button('더 보기')));
    const feed = one(root,'.ux-list');
    mark(paging ? one(root,'.ux-segments') : infinite ? feed : one(root,'button'));
    const items = ['제주','강릉','설악','서울','경주','전주','여수','대구','부산','춘천','거제','통영'];
    function append(start) {
      items.slice(start,start+4).forEach((item,i) => {
        const line = document.createElement('div');
        line.textContent = (start+i+1)+'. '+item;
        feed.append(line);
      });
    }
    if (paging) choices(one(root,'.ux-segments'),['1','2','3'],i => { feed.replaceChildren(); append(4*i); });
    else {
      append(0);
      const add = () => {
        append(feed.childElementCount);
        if (feed.childElementCount === items.length) {
          if (infinite) { feed.onscroll = null; one(root,'small').textContent = '마지막 여행지예요.'; }
          else { one(root,'button').disabled = true; one(root,'button').textContent = '모두 불러왔어요'; }
        }
      };
      if (infinite) {
        feed.style.maxHeight = '115px';
        feed.onscroll = () => { if (feed.scrollTop+feed.clientHeight >= feed.scrollHeight-5) add(); };
      } else one(root,'button').onclick = () => { add(); feed.scrollTop = feed.scrollHeight; };
    }
  });



  demo('resizable-panels','경계선을 끌거나 선택한 뒤 방향키로 크기를 바꿔 보세요.',root => {
    root.innerHTML = box('<div class="ux-panes"><span></span><button type="button" role="separator" aria-orientation="vertical" aria-label="영역 크기" aria-valuemin="20" aria-valuemax="80">'+icon('grip')+'</button><span></span></div>');
    const panes = one(root,'.ux-panes'), handle = one(panes,'button');
    mark(handle);
    let ratio;
    function resize(value) {
      ratio = Math.max(20,Math.min(80,Math.round(value)));
      panes.style.gridTemplateColumns = `${ratio}fr 28px ${100-ratio}fr`;
      handle.setAttribute('aria-valuenow',ratio);
      panes.firstChild.textContent = ratio+'%';
      panes.lastChild.textContent = 100-ratio+'%';
    }
    handle.onkeydown = e => {
      if (!['ArrowRight','ArrowLeft'].includes(e.key)) return;
      e.preventDefault();
      resize(ratio+(e.key === 'ArrowRight' ? 2:-2));
    };
    drag(handle, () => {
      const initial = ratio;
      const update = dx => resize(initial + 100*dx/(panes.clientWidth-28));
      return {move:update,end:update};
    });
    resize(40);
  });
  demo('sortable-list','왼쪽 손잡이를 끌거나 위아래 버튼으로 순서를 바꿔 보세요.', root => {
    root.innerHTML = box(['등대 산책','바닷가 카페','오름 등반'].map(x =>
      row('<span class="ux-grip">'+icon('grip')+'</span><strong>'+x+'</strong>'+iconButton('chev-up',x+' 위로')+iconButton('chev-down',x+' 아래로'))).join(''));
    const items = all(root,'.ux-row');
    mark(one(root,'.ux-box'));
    const refresh = () => items.forEach(item => {
      item.querySelector('button').disabled = !item.previousElementSibling;
      item.lastChild.disabled = !item.nextElementSibling;
    });
    for (const item of items) {
      const [up,down] = all(item,'button');
      up.onclick = () => { item.previousElementSibling.before(item); refresh(); };
      down.onclick = () => { item.nextElementSibling.after(item); refresh(); };
      drag(item.firstChild, () => {
        const step = items[0].offsetHeight + parseFloat(getComputedStyle(item.parentElement).rowGap);
        item.classList.add('ux-dragging');
        return {
          move(_,dy) { item.style.transform = `translateY(${dy}px)`; },
          end(_,dy) {
            item.classList.remove('ux-dragging');
            item.style.transform = '';
            const order = all(root,'.ux-row'), from = order.indexOf(item);
            const to = Math.max(0,Math.min(order.length-1,from+Math.round(dy/step)));
            if (to < from) order[to].before(item);
            if (to > from) order[to].after(item);
            refresh();
          }
        };
      });
    }
    refresh();
  });
  demo('fab speed-dial','오른쪽 아래의 + 버튼으로 새 항목을 추가해 보세요.', (root,id) => {
    root.innerHTML = box('<strong>여행 기록</strong>'+output)+
      '<div class="ux-fab"><div hidden>'+button('사진')+button('메모')+'</div>'+iconButton('plus','새 항목 추가')+'</div>';
    const fab = one(root,'.ux-fab'), menu = fab.firstChild, toggle = fab.lastChild;
    mark(id === 'fab' ? toggle : fab);
    cue(toggle);
    let count = 0;
    function expand(open) {
      menu.hidden = !open;
      toggle.innerHTML = icon(open ? 'x':'plus');
      toggle.setAttribute('aria-expanded',open);
    }
    function add(type) {
      one(root,'.ux-note').textContent = type+' 추가 · 총 '+(++count)+'개';
      if (id === 'speed-dial') { expand(false); toggle.focus(); }
    }
    one(root,'.ux-note').textContent = '아직 기록이 없어요.';
    if (id === 'speed-dial') expand(false);
    toggle.onclick = () => id === 'fab' ? add('메모') : expand(menu.hidden);
    all(menu,'button').forEach(b => b.onclick = () => add(b.textContent));
  });
  demo('inline-edit','연필을 누르고 제목을 수정하세요. Enter로 저장하고 Esc로 취소할 수 있어요.', root => {
    root.innerHTML = box(row('<strong>제주 여행</strong>'+iconButton('edit','제목 수정'))+
      '<div hidden><input aria-label="제목" maxlength="28">'+row(button('취소')+mainButton('저장'))+'</div>');
    const [edit,cancel,save] = all(root,'button'), field = one(root,'input');
    mark(one(root,'strong'));
    mark(field);
    cue(edit);
    function toggle(editing) {
      edit.parentElement.hidden = editing;
      field.parentElement.hidden = !editing;
      if (editing) { field.value = one(root,'strong').textContent; field.select(); }
      else edit.focus();
    }
    edit.onclick = () => toggle(true);
    cancel.onclick = () => toggle(false);
    save.onclick = () => {
      if (!field.value.trim()) { field.focus(); return; }
      one(root,'strong').textContent = field.value.trim();
      toggle(false);
    };
    field.onkeydown = e => {
      if (e.isComposing) return;
      if (e.key === 'Enter') save.click();
      if (e.key === 'Escape') { e.preventDefault(); cancel.click(); }
    };
  });


  const comparisons = {
    'vs-modal-drawer-sheet': ['modal','side-sheet','bottom-sheet'],
    'vs-toast-alert-banner': ['toast','alert','banner'],
    'vs-tooltip-popover': ['tooltip','popover'],
    'vs-badge-tag-chip': ['badge','tag','chip'],
    'vs-select-combobox': ['select','combobox'],
    'vs-tabs-segmented': ['tabs','segmented-control'],
    'vs-checkbox-switch': ['checkbox','switch'],
    'vs-menu-select': ['dropdown-menu','select'],
    'vs-loaders': ['spinner','skeleton','progress-bar'],
    'vs-paging': ['pagination','load-more','infinite'],
    'vs-menu-icons': ['hamburger-menu','kebab','meatball'],
    'vs-carousel-slider': ['carousel','slider']
  };
  for (const [id, ids] of Object.entries(comparisons)) {
    demo(id,'이름을 바꿔 가며 같은 화면에서 어떻게 다른지 비교해 보세요.', root => {
      root.innerHTML = segments+'<div class="ux-compare"></div>';
      const labels = one(document.getElementById(id),'h3').firstChild.textContent.split(' · ');
      choices(root.firstChild,labels, i => {
        all(canvas(root),':scope > .ux-toast,:scope > .ux-banner').forEach(el => el.remove());
        mount(root.lastChild,ids[i]);
      });
    });
  }



  demo('spacing-scale padding-vs-gap whitespace tok-space tw-spacing gutter density','안쪽 여백과 요소 사이의 간격을 따로 바꿔 보세요.', root => {
    root.innerHTML = '<div class="ux-box ux-spacing"><span>제주</span><span>강릉</span><span>설악</span></div>' +
      box(range('안쪽 여백 · padding',0,36,16,'px')+range('요소 사이 · gap',0,32,8,'px'));
    const sample = one(root,'.ux-spacing');
    bindRanges(root, (pad,gap) => { sample.style.padding = pad+'px'; sample.style.gap = gap+'px'; });
  });
  demo('radius-scale nested-radius radius-personality shadow-scale elevation-levels tok-shape','모서리와 그림자를 조절해 카드의 인상을 바꿔 보세요.', root => {
    root.innerHTML = '<div class="ux-box ux-sample">'+landscape(0)+'<strong>제주의 노을</strong></div>' +
      box(range('모서리 반경',0,48,18,'px') + range('그림자 거리',0,24,5,'px'));
    const sample = one(root,'.ux-sample');
    sample.style.padding = '10px';
    bindRanges(root, (r,s) => {
      sample.style.borderRadius = r+'px';
      one(sample,'svg').style.borderRadius = Math.max(r-10,0)+'px';
      sample.style.boxShadow = `0 ${s}px ${s*2}px rgba(0,0,0,.28)`;
    });
  });
  demo('type-scale line-height leading font-weights letter-spacing tracking tok-type hierarchy-size hierarchy-weight','값을 바꿔 제목과 본문이 얼마나 잘 구분되는지 살펴보세요.', root => {
    root.innerHTML = box('<div class="ux-sample"><strong>제주에서 보낸 하루</strong><div>바닷가로 이어지는 길을 따라 걸었어요. 해가 지기 전에 등대에 도착했어요.</div></div>'+
      range('제목 크기',16,34,24,'px')+range('제목 굵기',300,900,700,'',50)+range('본문 행간',1,2,1.5,'',0.1)+range('본문 자간',-1,3,0,'px',0.1));
    const title = one(root,'strong'), body = title.nextElementSibling;
    bindRanges(root,(size,weight,line,spacing) => {
      title.style.cssText = `font-size:${size}px;font-weight:${weight}`;
      body.style.cssText = `line-height:${line};letter-spacing:${spacing}px`;
    });
  });
  demo('proximity proximity-spacing','두 묶음 사이의 간격을 줄여 한 덩어리처럼 보이는 지점을 찾아보세요.', root => {
    root.innerHTML = box('<div class="ux-center ux-groups">'+('<div class="ux-center">'+'<i></i>'.repeat(4)+'</div>').repeat(2)+'</div>'+range('그룹 사이 간격',0,80,42,'px'));
    bindRanges(root,gap => one(root,'.ux-groups').style.gap = gap+'px');
  });
  demo('fitts-law touch-target hit-area','시작을 누른 뒤 주황색 원을 눌러 보세요. 크기를 바꿔 다시 시도할 수 있어요.', root => {
    root.innerHTML = box('<div class="ux-aim">'+mainButton('시작')+'<button type="button" aria-label="목표" hidden></button></div>'+range('목표 크기',16,76,44,'px')+output);
    const [start,target] = all(root,'button'), note = one(root,'.ux-note');
    cue(start);
    let time;
    bindRanges(root, size => {
      target.style.width = target.style.height = size+'px';
      target.hidden = true;
      start.disabled = false;
      note.textContent = '시작부터 목표를 누를 때까지 시간을 재요.';
    });
    start.onclick = () => {
      start.disabled = true;
      target.hidden = false;
      target.focus({preventScroll:true});
      time = performance.now();
      note.textContent = '주황색 원을 눌러 보세요.';
    };
    target.onclick = () => {
      note.textContent = target.style.width+' · '+Math.round(performance.now()-time)+'ms';
      start.disabled = false;
      target.hidden = true;
      start.focus({preventScroll:true});
    };
  });
  demo('auto-fill-grid card-grid column-drop breakpoints test-widths container-query-card','너비를 줄이면서 카드가 몇 열로 배치되는지 확인하세요.', (root,id) => {
    const query = id === 'container-query-card';
    root.innerHTML = box('<div class="ux-grid">'+(query ? '<div>'+landscape(0)+'<strong>제주의 노을</strong></div>' : '<span></span>'.repeat(6))+'</div>'+range('컨테이너 너비',35,100,100,'%')+output);
    const grid = one(root,'.ux-grid');
    if (query) grid.classList.add('ux-container');
    bindRanges(root, w => {
      grid.style.width = w+'%';
      if (!query && id !== 'auto-fill-grid') grid.style.gridTemplateColumns = `repeat(${w < 52 ? 1 : w < 78 ? 2 : 3}, 1fr)`;
      one(root,'.ux-note').textContent = query ? '240px 이상이면 가로 배치' : id === 'auto-fill-grid' ? '최소 열 너비 80px · auto-fill' : w < 52 ? '1열' : w < 78 ? '2열':'3열';
    });
  });
  demo('unit-fr split-screen','분할 비율을 바꿔 두 영역의 너비를 조절하세요.',root => {
    root.innerHTML = box('<div class="ux-grid"><span></span><span>1fr</span></div>'+range('왼쪽 영역',0.5,4,1,'fr',0.5));
    const grid = one(root,'.ux-grid');
    bindRanges(root, fr => {
      grid.style.gridTemplateColumns = fr+'fr 1fr';
      grid.firstChild.textContent = fr+'fr';
    });
  });
  demo('ease-linear ease-out ease-in ease-in-out ease-spring duration-scale duration-feel','재생을 누르고 속도 곡선과 시간을 바꿔 비교하세요.',(root,id) => {
    const curves = all(document,'main .st-ez').map(el => el.style.getPropertyValue('--ez'));
    root.innerHTML = box('<div class="ux-track"><i></i></div>'+ select('속도 곡선',['Linear','Ease-out','Ease-in','Ease-in-out','Spring'])+
      range('이동 시간',100,1500,600,'ms',50)+mainButton(icon('play')+'재생'));
    const picker = one(root,'select'), dot = one(root,'.ux-track i');
    picker.selectedIndex = ['ease-linear','ease-out','ease-in','ease-in-out','ease-spring'].indexOf(id);
    if (picker.selectedIndex < 0) picker.selectedIndex = 1;
    bindRanges(root);
    function play() {
      dot.style.animation = 'none';
      void dot.offsetWidth;
      dot.style.animation = `ux-move ${one(root,'input').value}ms ${curves[picker.selectedIndex]} both`;
    }
    cue(one(root,'button'));
    one(root,'button').onclick = picker.onchange = one(root,'input').onchange = play;
  });

  const fields = {
    'pf-goal':['목적','여행지를 저장하는','여행 예약을 관리하는'],
    'pf-audience':['사용자','혼자 여행하는 사람','가족 여행을 준비하는 사람'],
    'pf-layout':['구조','카드 그리드','지도와 목록을 나란히 둔 화면'],
    'pf-visual':['스타일','모서리 12px, 간격 16px','모서리 4px, 간격 8px'],
    'pf-states':['상태','로딩 중에는 스켈레톤 표시','목록이 비면 여행지 추가 버튼 표시'],
    'pf-constraints':['제약','키보드만으로 조작 가능','모바일에서 한 열로 표시']
  };
  demo(Object.keys(fields).join(' '),'선택한 조건이 프롬프트에 어떻게 들어가는지 확인하세요.',(root,id) => {
    const [label,...values] = fields[id];
    root.innerHTML = box(select(label,values)+'<label>프롬프트<textarea rows="6"></textarea></label>'+mainButton('프롬프트 복사'));
    const text = one(root,'textarea'), copy = one(root,'button');
    const update = () => {
      const [goal,user,layout,style,state,limit] = Object.entries(fields).map(([key,v]) => key === id ? one(root,'select').value : v[1]);
      text.value = `${user}을 위한 ${goal} 앱을 만들어 줘.\n구조 · ${layout}\n스타일 · ${style}\n상태 · ${state}\n제약 · ${limit}`;
    };
    one(root,'select').onchange = update;
    copy.onclick = async () => {
      try { await navigator.clipboard.writeText(text.value); toast(root,'복사했어요'); }
      catch { text.select(); toast(root,'선택한 문장을 복사해 주세요.'); }
    };
    update();
  });

  registerCards();
})();
