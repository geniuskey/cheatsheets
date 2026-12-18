/* Cheatsheets — shared behaviour for every page */
(function(){
  'use strict';
  var $=function(s,r){return (r||document).querySelector(s)};
  var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
  var store={get:function(k){try{return localStorage.getItem(k)}catch(e){return null}},set:function(k,v){try{localStorage.setItem(k,v)}catch(e){}}};

  /* ---------- Site map (single source): topics → pages. URL = /<topic>/<page> ---------- */
  var SITE=[
    {d:'ui-ux',l:'UI/UX',p:[['','UI/UX'],['components','컴포넌트'],['layouts','레이아웃'],['foundations','디자인 기초'],['patterns','UX 패턴'],['principles','UX 원칙'],['styles','스타일·모션'],['code','코드'],['prompts','프롬프트']]},
    {d:'dev',l:'개발 도구',p:[['','개발 도구'],['git','Git'],['terminal','터미널'],['editor','에디터'],['devtools','브라우저 도구']]},
    {d:'web',l:'웹·서비스',p:[['','웹·서비스'],['http','URL·HTTP'],['architecture','서비스 구조'],['rendering','렌더링·성능'],['deploy','배포·운영']]},
    {d:'ai',l:'AI·바이브코딩',p:[['','AI·바이브코딩'],['llm','LLM 기초'],['agents','에이전트'],['workflow','작업 흐름']]},
    {d:'data',l:'데이터',p:[['','데이터'],['sql','SQL'],['regex','정규식'],['structures','자료구조'],['formats','데이터 형식']]}
  ];
  function norm(p){ return (p||'/').replace(/index\.html$/,'').replace(/\.html$/,''); }
  var here=norm(location.pathname), hereSeg=here.split('/'), TOPIC=null;
  SITE.forEach(function(t){ if(t.d===hereSeg[1]) TOPIC=t; });
  var PAGES=[]; SITE.forEach(function(t){ t.p.forEach(function(pg){ PAGES.push({f:'/'+t.d+'/'+pg[0],l:pg[0]?t.l+' · '+pg[1]:t.l,t:t.d}); }); });
  PAGES.unshift({f:'/',l:'홈',t:''});

  var nav=$('#pagenav');
  if(nav){
    var links=TOPIC?TOPIC.p.map(function(pg,i){return {h:'/'+TOPIC.d+'/'+pg[0],l:pg[1],c:i===0?'topic':''}})
                   :SITE.map(function(t){return {h:'/'+t.d+'/',l:t.l,c:''}});
    nav.innerHTML=links.map(function(a){return '<a href="'+a.h+'"'+(a.c?' class="'+a.c+'"':'')+(a.h===here?' aria-current="page"':'')+'>'+a.l+'</a>'}).join('');
  }
  var mb=$('#menuBtn');
  if(mb){
    mb.addEventListener('click',function(){var o=document.body.classList.toggle('nav-open');mb.setAttribute('aria-expanded',String(o));});
    if(nav) nav.addEventListener('click',function(e){if(e.target.closest('a')){document.body.classList.remove('nav-open');mb.setAttribute('aria-expanded','false');}});
  }

  /* ---------- Theme ---------- */
  var tb=$('#themeBtn');
  if(tb) tb.addEventListener('click',function(){
    var d=document.documentElement,t=d.getAttribute('data-theme')==='dark'?'light':'dark';
    d.setAttribute('data-theme',t); store.set('uxcs-theme',t);
  });

  var main=$('main');
  var secs=$$('main section.sec[id]');

  /* ---------- Artboards: wrap each stage and zoom it to the card width ---------- */
  function refOf(st){ var r=parseFloat(getComputedStyle(st).getPropertyValue('--ref')); return r>0?r:240; }
  var ro=('ResizeObserver' in window)?new ResizeObserver(function(es){ es.forEach(function(e){ var st=e.target, w=e.contentRect.width; if(w>0) st.style.setProperty('--k',(w/(+st.dataset.ref)).toFixed(4)); }); }):null;
  function artify(st){
    if(st.classList.contains('has-art')) return;
    var art=document.createElement('div'); art.className='art';
    while(st.firstChild) art.appendChild(st.firstChild);
    st.appendChild(art); st.classList.add('has-art');
    st.dataset.ref=refOf(st);
    if(ro) ro.observe(st); else st.style.setProperty('--k',(st.clientWidth/(+st.dataset.ref)).toFixed(4));
  }
  $$('.stage').forEach(artify);

  /* ---------- Figure ids & a11y ---------- */
  secs.forEach(function(s){
    $$('.fig',s).forEach(function(f,i){
      if(!f.id) f.id=s.id+'-'+(i+1);
      f.tabIndex=0;
      f.setAttribute('aria-haspopup','dialog');
      var st=$('.stage',f); if(st&&!st.hasAttribute('aria-hidden')) st.setAttribute('aria-hidden','true');
    });
  });

  /* ---------- Sub navigation + scrollspy ---------- */
  var sub=$('#subnav'), subMap={};
  if(sub&&secs.length){
    var html=secs.map(function(s){
      var h=$('h2',s), t=(h.getAttribute('data-short')||h.textContent).replace(/\s+/g,' ').trim();
      t=t.replace(/^\d+\s*/,'');
      return '<a href="#'+s.id+'" data-id="'+s.id+'">'+t+'</a>';
    }).join('');
    var vt=$('#viewToggleTpl');
    sub.innerHTML=html+'<span class="sp"></span>'+(vt?vt.innerHTML:'');
    $$('a',sub).forEach(function(a){subMap[a.dataset.id]=a;});
  }
  var cur=null;
  function setActive(id){
    if(cur===id) return; cur=id;
    $$('a.on',sub||document.createElement('div')).forEach(function(a){a.classList.remove('on')});
    var a=subMap[id]; if(!a) return; a.classList.add('on');
    if(a.offsetLeft<sub.scrollLeft+20||a.offsetLeft+a.offsetWidth>sub.scrollLeft+sub.clientWidth-20) sub.scrollTo({left:a.offsetLeft-60,behavior:'smooth'});
  }
  function spy(){
    var y=window.innerHeight*0.3,best=null;
    for(var i=0;i<secs.length;i++){var s=secs[i]; if(s.classList.contains('is-hidden')) continue; if(s.getBoundingClientRect().top-y<=0) best=s.id; else break;}
    if(!best&&secs[0]) best=secs[0].id;
    if(best) setActive(best);
    var tt=$('#toTop'); if(tt) tt.classList.toggle('show',document.documentElement.scrollTop>900);
  }
  var tick=false;
  window.addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(function(){spy();tick=false;});}},{passive:true});
  spy();
  var tt=$('#toTop'); if(tt) tt.addEventListener('click',function(){window.scrollTo({top:0,behavior:'smooth'})});

  /* ---------- View toggle: 자세히 / 이름만 ---------- */
  function setView(v){
    document.body.classList.toggle('names-only',v==='names');
    $$('.viewtoggle button').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.view===v))});
    store.set('uxcs-view',v);
  }
  document.addEventListener('click',function(e){var b=e.target.closest('.viewtoggle button'); if(b) setView(b.dataset.view);});
  setView(store.get('uxcs-view')||'full');

  /* ---------- Copy buttons ---------- */
  function copyText(t,btn){
    var done=function(){ if(!btn) return; var o=btn.textContent; btn.textContent='복사됨!'; btn.classList.add('ok'); setTimeout(function(){btn.textContent=o;btn.classList.remove('ok')},1400); };
    if(navigator.clipboard&&window.isSecureContext){navigator.clipboard.writeText(t).then(done,fallback);} else fallback();
    function fallback(){var ta=document.createElement('textarea');ta.value=t;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();try{document.execCommand('copy')}catch(e){}ta.remove();done();}
  }
  $$('main pre').forEach(function(pre){
    if(!pre.querySelector('code')){var c=document.createElement('code');while(pre.firstChild)c.appendChild(pre.firstChild);pre.appendChild(c);if(pre.closest('.prompt')){c.style.fontFamily='inherit';c.style.fontSize='inherit';}}
    var b=document.createElement('button'); b.className='copy'; b.type='button'; b.textContent='복사';
    b.addEventListener('click',function(e){e.stopPropagation();copyText(pre.querySelector('code').innerText,b);});
    pre.appendChild(b);
  });

  /* ---------- Zoom dialog ---------- */
  var figs=$$('main .fig'), zi=-1;
  var dlg=document.createElement('dialog'); dlg.className='zoom'; dlg.setAttribute('aria-label','크게 보기');
  dlg.innerHTML='<div class="zoom-box"><div class="zoom-vis"></div><div class="zoom-txt"></div></div>'+
    '<button class="zoom-close" type="button" aria-label="닫기"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg></button>'+
    '<button class="zoom-nav prev" type="button" aria-label="이전"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg></button>'+
    '<button class="zoom-nav next" type="button" aria-label="다음"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg></button>';
  document.body.appendChild(dlg);
  var zvis=$('.zoom-vis',dlg), ztxt=$('.zoom-txt',dlg);
  function visibleFigs(){return figs.filter(function(f){return !f.closest('.is-hidden')&&!f.classList.contains('is-hidden')});}
  function openZoom(f){
    var vf=visibleFigs(); zi=vf.indexOf(f);
    var st=$('.stage',f), cap=$('figcaption',f);
    zvis.innerHTML=''; ztxt.innerHTML='';
    if(st){
      var c=st.cloneNode(true), ref=+st.dataset.ref||240;
      var avail=window.innerWidth>980?Math.min(window.innerWidth*.94,1100)*.6-40:window.innerWidth*.94-40;
      var ar=parseFloat(getComputedStyle(st).getPropertyValue('--ar'))||1.333;
      var availH=window.innerHeight*(window.innerWidth>980?.86:.5)-40;
      var k=Math.max(1,Math.min(avail/ref,availH*ar/ref,3));
      c.style.setProperty('--k',k.toFixed(3));
      zvis.appendChild(c);
    }
    if(cap){
      var h=$('h3',cap); if(h) ztxt.appendChild(h.cloneNode(true));
      $$(':scope > p',cap).forEach(function(p){ztxt.appendChild(p.cloneNode(true));});
      var mo=$('.detail',cap)||$('.detail',f); if(mo) ztxt.appendChild(mo.cloneNode(true));
      var tg=$('.tags',cap); if(tg) ztxt.appendChild(tg.cloneNode(true));
    }
    var act=document.createElement('div'); act.className='zoom-act';
    var name=h?(h.childNodes[0].textContent||'').trim():'';
    act.innerHTML='<button type="button" data-a="name">이름 복사</button><button type="button" data-a="link">링크 복사</button>';
    act.addEventListener('click',function(e){var b=e.target.closest('button'); if(!b) return;
      if(b.dataset.a==='name') copyText(name,b);
      else copyText(location.origin+location.pathname+'#'+f.id,b);});
    ztxt.appendChild(act);
    if(!dlg.open){ dlg.showModal(); dlg.tabIndex=-1; dlg.focus(); }
    history.replaceState(null,'','#'+f.id);
  }
  function step(d){var vf=visibleFigs(); if(!vf.length) return; zi=(zi+d+vf.length)%vf.length; openZoom(vf[zi]);}
  $('.zoom-close',dlg).addEventListener('click',function(){dlg.close()});
  $('.zoom-nav.prev',dlg).addEventListener('click',function(){step(-1)});
  $('.zoom-nav.next',dlg).addEventListener('click',function(){step(1)});
  dlg.addEventListener('click',function(e){if(e.target===dlg) dlg.close();});
  dlg.addEventListener('keydown',function(e){if(e.key==='ArrowRight'){e.preventDefault();step(1)} else if(e.key==='ArrowLeft'){e.preventDefault();step(-1)}});
  var INTERACTIVE='a,button,input,select,textarea,label,summary,[data-demo],[contenteditable]';
  figs.forEach(function(f){
    f.addEventListener('click',function(e){ if(e.target.closest(INTERACTIVE)) return; if(window.getSelection&&String(window.getSelection())) return; openZoom(f); });
    f.addEventListener('keydown',function(e){ if((e.key==='Enter'||e.key===' ')&&e.target===f){e.preventDefault();openZoom(f);} });
  });

  /* ---------- On-page search ---------- */
  var q=$('#q'), info=$('#searchInfo'), infoText=$('#searchText');
  function norm(s){return (s||'').toLowerCase().replace(/\s+/g,' ')}
  function textOf(el){return norm(el.textContent+' '+(el.getAttribute('data-k')||''))}
  function hasAll(t,terms){for(var i=0;i<terms.length;i++) if(t.indexOf(terms[i])<0) return false; return true;}
  function clearMarks(){ $$('mark.hl-m',main).forEach(function(m){var p=m.parentNode;p.replaceChild(document.createTextNode(m.textContent),m);p.normalize();}); }
  function esc(s){return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}
  function highlight(terms){
    var re=new RegExp('('+terms.map(esc).join('|')+')','gi');
    var w=document.createTreeWalker(main,NodeFilter.SHOW_TEXT,{acceptNode:function(n){
      var p=n.parentNode; if(!p||!n.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
      if(/^(SCRIPT|STYLE|MARK|BUTTON|TEXTAREA|SELECT|OPTION|CODE)$/.test(p.nodeName)) return NodeFilter.FILTER_REJECT;
      if(p.closest('.is-hidden,.stage,.copy,pre')) return NodeFilter.FILTER_REJECT;
      re.lastIndex=0; return re.test(n.nodeValue)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT;}});
    var nodes=[]; while(w.nextNode()) nodes.push(w.currentNode);
    nodes.slice(0,1200).forEach(function(n){
      var frag=document.createDocumentFragment();
      n.nodeValue.split(re).forEach(function(pt,i){ if(!pt) return; if(i%2){var m=document.createElement('mark');m.className='hl-m';m.textContent=pt;frag.appendChild(m);} else frag.appendChild(document.createTextNode(pt)); });
      n.parentNode.replaceChild(frag,n);
    });
  }
  var UNIT='.figs > *, .grid > *, .terms > *';
  function runSearch(){
    if(!q) return;
    var raw=q.value.trim(); clearMarks();
    $$('.is-hidden',main).forEach(function(e){e.classList.remove('is-hidden')});
    var hero=$('.page-hero',main);
    if(!raw){ info&&info.classList.remove('show'); cur=null; spy(); return; }
    var terms=norm(raw).split(' ').filter(Boolean), total=0;
    if(hero) hero.classList.add('is-hidden');
    secs.forEach(function(s){
      var h=$('.sec-h',s)||$('h2',s), secHit=hasAll(textOf(h),terms), n=0;
      $$(UNIT,s).forEach(function(u){ var hit=secHit||hasAll(textOf(u),terms); u.classList.toggle('is-hidden',!hit); if(hit) n++; });
      $$('tbody tr',s).forEach(function(r){ if(r.closest(UNIT)&&r.closest(UNIT).classList.contains('is-hidden')) return; var hit=secHit||hasAll(textOf(r),terms); r.classList.toggle('is-hidden',!hit); if(hit&&!r.closest(UNIT)) n++; });
      $$('.figs,.grid,.terms',s).forEach(function(g){ g.classList.toggle('is-hidden',!$$(':scope > *',g).some(function(u){return !u.classList.contains('is-hidden')})); });
      $$('.tbl-wrap',s).forEach(function(t){ if(t.closest(UNIT)) return; var rows=$$('tbody tr',t); if(rows.length) t.classList.toggle('is-hidden',!rows.some(function(r){return !r.classList.contains('is-hidden')})); });
      $$(':scope > .sub-h, :scope > .prompt, :scope > pre, :scope > .note, :scope > .say',s).forEach(function(x){ if(!secHit&&!hasAll(textOf(x),terms)) x.classList.add('is-hidden'); else if(!x.matches('.sub-h')) n++; });
      $$(':scope > .sub-h',s).forEach(function(x){ var nx=x.nextElementSibling; if(nx&&!nx.classList.contains('is-hidden')) x.classList.remove('is-hidden'); });
      var vis=secHit||n>0; s.classList.toggle('is-hidden',!vis);
      var a=subMap[s.id]; if(a) a.classList.toggle('is-hidden',!vis);
      total+=n;
    });
    highlight(terms);
    infoText.innerHTML=total?('“'+raw.replace(/</g,'&lt;')+'” — 이 페이지에서 '+total+'개'):('“'+raw.replace(/</g,'&lt;')+'” — 이 페이지에는 없어요. <kbd>Ctrl</kbd>+<kbd>K</kbd>로 전체 페이지에서 찾아보세요.');
    info.classList.add('show'); cur=null; spy();
  }
  if(q){
    var tmr; q.addEventListener('input',function(){clearTimeout(tmr);tmr=setTimeout(function(){var was=info.classList.contains('show');runSearch();if(!was&&q.value.trim()) window.scrollTo({top:0});},160);});
    $('#clearSearch').addEventListener('click',function(){q.value='';runSearch();q.focus();});
    q.addEventListener('keydown',function(e){ if(e.key==='Enter'&&!e.isComposing){ var f=$('main .fig:not(.is-hidden)'); if(f&&!f.closest('.is-hidden')){e.preventDefault();openZoom(f);} } });
    try{var iq=new URLSearchParams(location.search).get('q'); if(iq){q.value=iq;runSearch();}}catch(e){}
  }

  /* ---------- Command palette (all pages) ---------- */
  var pal=$('#palette'), pin=$('#paletteInput'), plist=$('#paletteList'), items=[], sel=0, shown=[];
  function pageLabel(f){for(var i=0;i<PAGES.length;i++) if(PAGES[i].f===f) return PAGES[i].l; return f;}
  function ensureIndex(cb){ if(window.UXCS_INDEX) return cb(); var sc=document.querySelector('script[data-uxcs-index]'); if(!sc){ sc=document.createElement('script'); sc.src='/assets/search-index.js'; sc.setAttribute('data-uxcs-index',''); document.head.appendChild(sc); } sc.addEventListener('load',cb); }
  function buildItems(){
    if(window.UXCS_INDEX&&window.UXCS_INDEX.length){ items=window.UXCS_INDEX.slice(); return; }
    secs.forEach(function(s){
      var st=($('h2',s).textContent||'').trim();
      items.push({t:st,p:here,id:s.id,l:1,s:pageLabel(here)});
      $$('.fig,.card',s).forEach(function(c){var h=$('h3',c); if(!h||!c.id) return; var sm=$('small',h);
        items.push({t:h.childNodes[0].textContent.trim(),k:sm?sm.textContent.trim():'',p:here,id:c.id,l:2,s:st});});
    });
  }
  function score(it,terms){
    var t=(it.t||'').toLowerCase(), k=(it.k||'').toLowerCase(), x=(it.x||'').toLowerCase(), all=t+' '+k+' '+x+' '+(it.s||'').toLowerCase()+' '+pageLabel(it.p).toLowerCase(), sc=0, nsp=all.replace(/\s+/g,'');
    for(var i=0;i<terms.length;i++){ var w=terms[i]; if(all.indexOf(w)<0&&nsp.indexOf(w)<0) return -1; if(t.indexOf(w)===0) sc+=6; else if(t.indexOf(w)>=0) sc+=4; else if(k.indexOf(w)>=0) sc+=3; else if(x.indexOf(w)>=0) sc+=2; else sc+=1; }
    if(it.p===here) sc+=.5; else if(TOPIC&&it.p.indexOf('/'+TOPIC.d+'/')===0) sc+=.3; if(it.l===1) sc+=.2;
    return sc;
  }
  function renderPal(){
    var v=pin.value.trim().toLowerCase(), terms=v.split(/\s+/).filter(Boolean);
    if(!terms.length){ shown=items.filter(function(it){return it.l===1}); if(TOPIC){ var pre='/'+TOPIC.d+'/'; shown.sort(function(a,b){return (b.p.indexOf(pre)===0)-(a.p.indexOf(pre)===0)}); } }
    else shown=items.map(function(it){return [score(it,terms),it]}).filter(function(x){return x[0]>=0}).sort(function(a,b){return b[0]-a[0]}).map(function(x){return x[1]});
    shown=shown.slice(0,80); sel=0;
    plist.innerHTML=shown.length?shown.map(function(it,i){
      var href=(it.p===here?'':it.p)+'#'+it.id;
      return '<a href="'+href+'" role="option" class="'+(it.l===1?'lv1':'')+(i===0?' on':'')+'" data-i="'+i+'">'+(it.l===1?'§ ':'')+String(it.t).replace(/</g,'&lt;')+(it.k?'<span class="pk">'+String(it.k).replace(/</g,'&lt;')+'</span>':'')+'<small>'+pageLabel(it.p)+(it.l===2&&it.s?' · '+it.s:'')+'</small></a>';
    }).join(''):'<div class="palette-empty">일치하는 항목이 없어요</div>';
  }
  function openPal(pre){ if(!pal) return; if(!items.length) buildItems(); pal.classList.add('open'); pin.value=typeof pre==='string'?pre:''; renderPal(); if(!window.UXCS_INDEX) ensureIndex(function(){ items=window.UXCS_INDEX.slice(); if(pal.classList.contains('open')) renderPal(); }); setTimeout(function(){pin.focus()},10); document.body.style.overflow='hidden'; }
  function closePal(){ if(!pal) return; pal.classList.remove('open'); document.body.style.overflow=''; }
  function go(i){ var it=shown[i]; if(!it) return; closePal();
    if(it.p!==here){ location.href=it.p+'#'+it.id; return; }
    if(q&&q.value){q.value='';runSearch();}
    jump(it.id);
  }
  if(pal){
    pin.addEventListener('input',renderPal);
    pin.addEventListener('keydown',function(e){
      var as=$$('a',plist);
      if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault(); if(!as.length) return; as[sel].classList.remove('on'); sel=(sel+(e.key==='ArrowDown'?1:-1)+as.length)%as.length; as[sel].classList.add('on'); as[sel].scrollIntoView({block:'nearest'});}
      else if(e.key==='Enter'&&!e.isComposing){e.preventDefault(); go(sel);}
    });
    plist.addEventListener('click',function(e){var a=e.target.closest('a'); if(a){e.preventDefault(); go(+a.dataset.i);}});
    pal.addEventListener('click',function(e){if(e.target===pal) closePal();});
    $$('#paletteBtn,[data-open-palette]').forEach(function(b){ b.addEventListener('click',function(){ openPal(b.getAttribute('data-open-palette')||''); }); });
  }

  /* ---------- Keyboard ---------- */
  document.addEventListener('keydown',function(e){
    var ae=document.activeElement, typing=ae&&(/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)||ae.isContentEditable);
    if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault(); if(dlg.open) dlg.close(); pal&&pal.classList.contains('open')?closePal():openPal(); return;}
    if(e.key==='Escape'){
      if(pal&&pal.classList.contains('open')){closePal();return;}
      if(document.body.classList.contains('nav-open')){document.body.classList.remove('nav-open');return;}
      if(q&&(ae===q||q.value)){q.value='';runSearch();q.blur();}
      return;
    }
    if(e.key==='/'&&!typing&&!dlg.open){ e.preventDefault(); if(q){q.focus(); q.select();} else openPal(); }
  });

  /* ---------- Hash jump & flash ---------- */
  function jump(id){
    var el=document.getElementById(id); if(!el) return;
    el.scrollIntoView({block:'start'});
    if(el.classList.contains('fig')){ el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); }
    history.replaceState(null,'','#'+id);
  }
  if(location.hash.length>1){
    var hid=decodeURIComponent(location.hash.slice(1));
    setTimeout(function(){ var el=document.getElementById(hid); if(el&&el.classList.contains('fig')){ el.classList.add('flash'); } },350);
  }

  /* ---------- Tiny interactive demos ---------- */
  $$('[data-demo="tabs"],[data-demo="seg"]').forEach(function(g){ g.addEventListener('click',function(e){var b=e.target.closest('button'); if(!b) return; $$('button',g).forEach(function(x){x.classList.toggle('on',x===b)});}); });
  $$('[data-play]').forEach(function(b){ var t=$(b.getAttribute('data-play')); if(!t) return; b.addEventListener('click',function(e){e.stopPropagation(); t.classList.toggle('run'); });});

  /* ---------- Checklist (prompts page) ---------- */
  var boxes=$$('[data-checklist] input[type=checkbox]');
  if(boxes.length){
    var KEY=($('[data-checklist]').getAttribute('data-checklist')||'uxcs-checklist'), state={}; try{state=JSON.parse(store.get(KEY)||'{}')}catch(e){}
    var upd=function(){ var n=boxes.filter(function(b){return b.checked}).length; var bar=$('#chkBar'),tx=$('#chkText'); if(bar) bar.style.width=(n/boxes.length*100)+'%'; if(tx) tx.textContent=n+' / '+boxes.length; };
    boxes.forEach(function(b){ b.checked=!!state[b.dataset.k]; b.addEventListener('change',function(){ state[b.dataset.k]=b.checked; store.set(KEY,JSON.stringify(state)); upd(); }); });
    var rs=$('#chkReset'); if(rs) rs.addEventListener('click',function(){ if(!confirm('체크리스트를 모두 초기화할까요?')) return; state={}; boxes.forEach(function(b){b.checked=false}); try{localStorage.removeItem(KEY)}catch(e){} upd(); });
    upd();
  }

  /* ---------- Page stats ---------- */
  var ps=$('#pageStats');
  if(ps){ ps.innerHTML='<span><b>'+secs.length+'</b>섹션</span><span><b>'+$$('main .fig').length+'</b>그림 카드</span>'; }
  window.UXCS={site:SITE,topic:TOPIC,here:here,pages:PAGES,ensureIndex:ensureIndex,openZoom:openZoom,jump:jump,openPalette:openPal};
})();
