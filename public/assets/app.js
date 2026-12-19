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
  function normalizePath(p){ return (p||'/').replace(/index\.html$/,'').replace(/\.html$/,''); }
  var here=normalizePath(location.pathname), hereSeg=here.split('/'), TOPIC=null;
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

  /* ---------- Local bookmarks ---------- */
  var savedKey='uxcs-saved';
  function readSaved(){
    try{return new Set(JSON.parse(store.get(savedKey)||'[]'))}catch(e){return new Set()}
  }
  function updateBookmarks(){
    var saved=readSaved();
    $$('.save-card').forEach(function(b){
      var active=saved.has(b.dataset.url);
      b.setAttribute('aria-pressed',String(active));
      b.title=active?'저장 취소':'카드 저장';
    });
  }
  function bookmark(f){
    var b=document.createElement('button');
    b.type='button'; b.className='save-card'; b.dataset.url=here+'#'+f.id;
    b.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M5 5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16l-7-5-7 5z"/></svg>';
    b.setAttribute('aria-label',$('h3',f).textContent+' 저장');
    b.onclick=function(){
      var saved=readSaved(), key=b.dataset.url;
      if(saved.has(key)) saved.delete(key); else saved.add(key);
      store.set(savedKey,JSON.stringify(Array.from(saved)));
      if(readSaved().has(key)!==saved.has(key)) window.alert('이 브라우저에서 카드 저장을 변경할 수 없어요.');
      updateBookmarks();
    };
    return b;
  }
  window.addEventListener('storage',function(e){if(!e.key||e.key===savedKey) updateBookmarks();});
  function linkButton(f){
    var b=document.createElement('button');
    b.type='button'; b.className='copy-link'; b.title='링크 복사';
    b.setAttribute('aria-label',cardName(f)+' 링크 복사');
    b.innerHTML='<i class="ico link" aria-hidden="true"></i>';
    b.onclick=function(){copyText(location.origin+location.pathname+'#'+f.id,b)};
    return b;
  }
  function cardActs(f){
    var d=document.createElement('div'); d.className='card-acts';
    d.appendChild(linkButton(f)); d.appendChild(bookmark(f));
    return d;
  }

  /* ---------- Figure ids & a11y ---------- */
  // Everything a card says is shown on the card. Clicking a drawing does nothing, so a drawn button never
  // pretends to work; the larger view opens only from its own visible button in the card's corner.
  function cardName(f){ var h=$('h3',f); return h&&h.firstChild?h.firstChild.textContent.trim():''; }
  secs.forEach(function(s){
    $$('.fig',s).forEach(function(f,i){
      if(!f.id) f.id=s.id+'-'+(i+1);
      f.tabIndex=-1;
      var caption=$('figcaption',f), h=caption&&$('h3',caption);
      if(h){
        var open=document.createElement('button');
        open.type='button'; open.className='fig-open';
        open.setAttribute('aria-label',cardName(f)+' 크게 보기');
        open.setAttribute('aria-haspopup','dialog');
        open.title='크게 보기';
        open.innerHTML='<i class="ico expand" aria-hidden="true"></i>';
        open.addEventListener('click',function(){openZoom(f)});
        f.appendChild(open);
        caption.appendChild(cardActs(f));
      }
      var st=$('.stage',f); if(st&&!st.hasAttribute('aria-hidden')) st.setAttribute('aria-hidden','true');
    });
  });

  updateBookmarks();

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
    if(!best){var first=secs.find(function(s){return !s.classList.contains('is-hidden')}); if(first) best=first.id;}
    if(best) setActive(best);
    var tt=$('#toTop'); if(tt) tt.classList.toggle('show',document.documentElement.scrollTop>900);
  }
  var tick=false;
  window.addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(function(){spy();tick=false;});}},{passive:true});
  spy();
  var tt=$('#toTop'); if(tt) tt.addEventListener('click',function(){window.scrollTo({top:0,behavior:'smooth'})});

  /* ---------- View toggle: 자세히 / 이름만 ---------- */
  function setView(v){
    document.documentElement.classList.toggle('names-only',v==='names');
    $$('.viewtoggle button').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.view===v))});
  }
  // Only a visitor's own choice is kept, so the default can change later. The page's head script applies it before first paint.
  document.addEventListener('click',function(e){var b=e.target.closest('.viewtoggle button'); if(b){setView(b.dataset.view); store.set('uxcs-view-choice',b.dataset.view);}});
  setView(store.get('uxcs-view-choice')==='full'?'full':'names');

  /* ---------- Copy buttons ---------- */
  function copyText(t,btn){
    function feedback(ok){
      if(!btn) return;
      // An icon button keeps its icon and says what happened through its icon, title and label.
      var ic=$('.ico',btn);
      if(ic){
        if(!btn.dataset.label) btn.dataset.label=btn.title;
        clearTimeout(btn.resetTimer);
        ic.classList.toggle('check',ok); ic.classList.toggle('link',!ok);
        btn.title=ok?'복사됨':'복사 실패'; btn.classList.toggle('ok',ok);
        btn.resetTimer=setTimeout(function(){ic.classList.add('link');ic.classList.remove('check');btn.title=btn.dataset.label;btn.classList.remove('ok')},1400);
        return;
      }
      if(!btn.dataset.label) btn.dataset.label=btn.textContent;
      clearTimeout(btn.resetTimer);
      btn.textContent=ok?'복사됨':'복사 실패'; btn.classList.toggle('ok',ok);
      btn.resetTimer=setTimeout(function(){btn.textContent=btn.dataset.label;btn.classList.remove('ok')},1400);
    }
    function fallback(){
      var ta=document.createElement('textarea');ta.value=t;ta.style.position='fixed';ta.style.opacity='0';
      (btn.closest('dialog')||document.body).appendChild(ta);ta.select();
      try{feedback(document.execCommand('copy'))}catch(e){feedback(false)}
      ta.remove(); btn.focus({preventScroll:true});
    }
    if(navigator.clipboard&&window.isSecureContext) navigator.clipboard.writeText(t).then(function(){feedback(true)},fallback);
    else fallback();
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
  function fitZoom(){
    var c=zvis.firstElementChild;
    if(!dlg.open||!c||!c.classList.contains('stage')) return;
    var ref=+c.dataset.ref, ar=parseFloat(getComputedStyle(c).getPropertyValue('--ar'))||1.333;
    var height=window.innerHeight*(window.innerWidth>980?.84:.42);
    var k=Math.min((zvis.clientWidth-40)/ref,(height-24)*ar/ref,3);
    c.style.setProperty('--k',Math.max(.1,k).toFixed(4));
  }
  window.addEventListener('resize',fitZoom);
  function openZoom(f){
    var vf=visibleFigs(); zi=vf.indexOf(f);
    var st=$('.stage',f), cap=$('figcaption',f);
    zvis.innerHTML=''; ztxt.innerHTML='';
    if(st){
      var c=st.cloneNode(true), ref=+st.dataset.ref||240;
      c.style.setProperty('--ref',ref+'px');
      // The original drawing keeps the SVG definitions used by its copy.
      $$('[id]',c).forEach(function(el){el.removeAttribute('id')});
      zvis.appendChild(c);
    }
    if(cap){
      var h=$('h3',cap); if(h) ztxt.appendChild(h.cloneNode(true));
      $$(':scope > p',cap).forEach(function(p){ztxt.appendChild(p.cloneNode(true));});
      var mo=$('.detail',cap)||$('.detail',f); if(mo) ztxt.appendChild(mo.cloneNode(true));
      var tg=$('.tags',cap); if(tg) ztxt.appendChild(tg.cloneNode(true));
    }
    var act=document.createElement('div'); act.className='zoom-act';
    var title=h&&h.cloneNode(true);
    if(title&&$('small',title)) $('small',title).remove();
    var name=title?title.textContent.trim():'';
    dlg.setAttribute('aria-label',name+' 크게 보기');
    // The example sentence is what gets pasted to an AI, so it copies without its label and quotes.
    var say=$('.say',ztxt), sayText='';
    if(say){var sc=say.cloneNode(true), sb=$('b',sc); if(sb) sb.remove(); sayText=sc.textContent.trim().replace(/^[“"]|[”"]$/g,'');}
    act.innerHTML='<button type="button" data-a="name">이름 복사</button>'+(sayText?'<button type="button" data-a="say">AI 문장 복사</button>':'')+'<span class="sp"></span>';
    act.addEventListener('click',function(e){var b=e.target.closest('button[data-a]'); if(!b) return;
      if(b.dataset.a==='name') copyText(name,b);
      else if(b.dataset.a==='say') copyText(sayText,b);});
    if(h) act.appendChild(cardActs(f));
    ztxt.appendChild(act);
    updateBookmarks();
    ztxt.scrollTop=0;
    $$('.zoom-nav',dlg).forEach(function(b){b.hidden=vf.length<2;});
    if(window.renderUIDemo) window.renderUIDemo(zvis,f,fitZoom);
    if(!dlg.open){ dlg.showModal(); dlg.tabIndex=-1; dlg.focus(); }
    fitZoom();
    history.replaceState(null,'','#'+f.id);
  }
  function step(d){var vf=visibleFigs(); if(!vf.length) return; zi=(zi+d+vf.length)%vf.length; openZoom(vf[zi]);}
  $('.zoom-close',dlg).addEventListener('click',function(){dlg.close()});
  $('.zoom-nav.prev',dlg).addEventListener('click',function(){step(-1)});
  $('.zoom-nav.next',dlg).addEventListener('click',function(){step(1)});
  dlg.addEventListener('click',function(e){if(e.target===dlg) dlg.close();});
  dlg.addEventListener('keydown',function(e){
    if(e.defaultPrevented||e.target.closest('[data-demo]')) return;
    if(e.key==='ArrowRight'){e.preventDefault();step(1)} else if(e.key==='ArrowLeft'){e.preventDefault();step(-1)}
  });

  /* ---------- On-page search ---------- */
  var q=$('#q'), info=$('#searchInfo'), infoText=$('#searchText');
  function norm(s){return (s||'').toLowerCase().replace(/\s+/g,' ')}
  // Live examples change their own text, so it is left out of search.
  function plain(el){
    if(!el.querySelector('.ux-demo')) return el.textContent;
    var s='',w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
    while(w.nextNode()) if(!w.currentNode.parentNode.closest('.ux-demo')) s+=w.currentNode.nodeValue;
    return s;
  }
  function textOf(el){return norm(plain(el)+' '+(el.getAttribute('data-k')||''))}
  function hasAll(t,terms){
    var compact=t.replace(/\s+/g,'');
    return terms.every(function(w){return t.includes(w)||compact.includes(w)});
  }
  function clearMarks(){ $$('mark.hl-m',main).forEach(function(m){var p=m.parentNode;p.replaceChild(document.createTextNode(m.textContent),m);p.normalize();}); }
  function esc(s){return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}
  function highlight(terms){
    var re=new RegExp('('+terms.map(esc).join('|')+')','gi');
    var w=document.createTreeWalker(main,NodeFilter.SHOW_TEXT,{acceptNode:function(n){
      var p=n.parentNode; if(!p||!n.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
      if(/^(SCRIPT|STYLE|MARK|BUTTON|TEXTAREA|SELECT|OPTION|CODE)$/.test(p.nodeName)) return NodeFilter.FILTER_REJECT;
      if(p.closest('.is-hidden,.stage,.copy,pre,.ux-demo')) return NodeFilter.FILTER_REJECT;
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
    clearTimeout(tmr);
    var raw=q.value.trim(); clearMarks();
    var url=new URL(location.href);
    if(raw) url.searchParams.set('q',raw); else url.searchParams.delete('q');
    if(url.href!==location.href){url.hash='';history.replaceState(null,'',url);}
    $$('.is-hidden',main).forEach(function(e){e.classList.remove('is-hidden')});
    var hero=$('.page-hero',main);
    if(!raw){ info&&info.classList.remove('show'); cur=null; spy(); return; }
    var terms=norm(raw).split(' ').filter(Boolean), total=0;
    if(hero) hero.classList.add('is-hidden');
    secs.forEach(function(s){
      var h=$('.sec-h',s)||$('h2',s), secHit=hasAll(textOf(h),terms), n=0;
      $$(UNIT,s).forEach(function(u){ var hit=secHit||hasAll(textOf(u),terms); u.classList.toggle('is-hidden',!hit); if(hit) n++; });
      $$('tbody tr',s).forEach(function(r){ if(r.closest(UNIT)||r.closest('.stage')) return; var hit=secHit||hasAll(textOf(r),terms); r.classList.toggle('is-hidden',!hit); if(hit&&!r.closest(UNIT)) n++; });
      $$('.figs,.grid,.terms',s).forEach(function(g){ g.classList.toggle('is-hidden',!$$(':scope > *',g).some(function(u){return !u.classList.contains('is-hidden')})); });
      $$('.tbl-wrap',s).forEach(function(t){ if(t.closest(UNIT)) return; var rows=$$('tbody tr',t); if(rows.length) t.classList.toggle('is-hidden',!rows.some(function(r){return !r.classList.contains('is-hidden')})); });
      $$(':scope > .sub-h, :scope > .prompt, :scope > pre, :scope > .note, :scope > .say',s).forEach(function(x){ if(!secHit&&!hasAll(textOf(x),terms)) x.classList.add('is-hidden'); else if(!x.matches('.sub-h')) n++; });
      $$(':scope > .sub-h',s).forEach(function(x){ var nx=x.nextElementSibling; if(nx&&!nx.classList.contains('is-hidden')) x.classList.remove('is-hidden'); });
      var vis=secHit||n>0; s.classList.toggle('is-hidden',!vis);
      var a=subMap[s.id]; if(a) a.classList.toggle('is-hidden',!vis);
      total+=n;
    });
    highlight(terms);
    infoText.textContent=total?'이 페이지에서 '+total+'개 찾았어요.':'이 페이지에 일치하는 항목이 없어요.';
    var globalButton=document.createElement('button');
    globalButton.type='button'; globalButton.textContent='전체 검색';
    globalButton.onclick=function(){openPal(raw)};
    infoText.appendChild(globalButton);
    info.classList.add('show'); cur=null; spy();
  }
  if(q){
    var tmr; q.addEventListener('input',function(){clearTimeout(tmr);tmr=setTimeout(function(){var was=info.classList.contains('show');runSearch();if(!was&&q.value.trim()) window.scrollTo({top:0});},160);});
    $('#clearSearch').addEventListener('click',function(){q.value='';runSearch();q.focus();});
    q.addEventListener('keydown',function(e){ if(e.key==='Enter'&&!e.isComposing){ runSearch();var f=visibleFigs()[0]; if(f){e.preventDefault();f.scrollIntoView({block:'center'});f.classList.remove('flash');void f.offsetWidth;f.classList.add('flash');} } });
    try{var iq=new URLSearchParams(location.search).get('q'); if(iq){q.value=iq;runSearch();}}catch(e){}
  }

  /* ---------- Shared search, saved cards and comparisons ---------- */
  var pal=document.createElement('dialog');
  pal.className='palette'; pal.id='palette';
  pal.innerHTML='<div class="palette-box">'+
    '<header><i class="ico search xl" aria-hidden="true"></i>'+
    '<input id="paletteInput" type="text" role="combobox" aria-expanded="true" aria-autocomplete="list" autocomplete="off" aria-controls="paletteList">'+
    '<button class="icon-btn" aria-label="닫기"><i class="ico x lg"></i></button></header>'+
    '<div class="palette-list" id="paletteList" role="listbox"></div>'+
    '<div class="palette-foot"><span role="status"></span><span><kbd>↑</kbd> <kbd>↓</kbd> 이동　<kbd>Enter</kbd> 열기　<kbd>Esc</kbd> 닫기</span></div></div>';
  document.body.appendChild(pal);
  var pin=$('#paletteInput'), plist=$('#paletteList'), status=$('[role="status"]',pal);
  var sel=0, shown=[], mode, loading;
  var labels=new Map(PAGES.map(function(page){ return [page.f,page.l]; }));
  function pageLabel(f){ return labels.get(f)||f; }
  function ensureIndex(cb,onError){
    if(window.UXCS_INDEX){cb();return;}
    if(!loading) loading=new Promise(function(resolve,reject){
      var sc=document.createElement('script');
      sc.src='/assets/search-index.js';
      sc.onload=function(){window.UXCS_INDEX?resolve():reject()};
      sc.onerror=reject;
      document.head.appendChild(sc);
    });
    loading.then(cb,function(){
      loading=null;
      if(onError) onError(new Error('검색 색인 로드 실패'));
      status.textContent='';
      plist.innerHTML='<div class="palette-empty">검색 목록을 불러오지 못했어요. <button>다시 시도</button></div>';
      $('button',plist).onclick=renderPal;
    });
  }
  function score(it,terms,query){
    var t=norm(it.t), k=norm(it.k), x=norm(it.x), all=t+' '+k+' '+x+' '+norm(it.s)+' '+norm(pageLabel(it.p))+' '+norm(it.d);
    if(!hasAll(all,terms)) return -1;
    var sc=0;
    var compact=query.replace(/\s/g,'');
    if([t].concat(k.split(' · ')).some(function(alias){return alias.replace(/\s/g,'')===compact})) sc+=it.id.startsWith('vs-')?10:20;
    if(x.includes(query)) sc+=4;
    if(it.id.startsWith('vs-')&&!/차이|비교|\bvs\b/.test(query)) sc-=1;
    terms.forEach(function(w){
      sc+=t.startsWith(w)?6:t.includes(w)?4:k.includes(w)?3:x.includes(w)?2:1;
    });
    if(it.p===here) sc+=.5;
    else if(TOPIC&&it.p.startsWith('/'+TOPIC.d+'/')) sc+=.3;
    return sc;
  }
  function selectOption(i){
    var prev=plist.children[sel], next=plist.children[i];
    if(prev) prev.setAttribute('aria-selected','false');
    sel=i;
    if(!shown.length){pin.removeAttribute('aria-activedescendant');return;}
    next.setAttribute('aria-selected','true');
    pin.setAttribute('aria-activedescendant',next.id);
    next.scrollIntoView({block:'nearest',behavior:'instant'});
  }
  function renderPal(){
    if(!pal.open) return;
    if(!window.UXCS_INDEX){
      if(loading) return;
      shown=[]; status.textContent='검색 목록을 불러오는 중…'; plist.replaceChildren();
      ensureIndex(renderPal); return;
    }
    var query=norm(pin.value.trim()), terms=query.split(' ').filter(Boolean);
    var items=window.UXCS_INDEX;
    if(mode==='saved'){
      var saved=readSaved();
      items=items.filter(function(it){return saved.has(it.p+'#'+it.id)});
      var order=Array.from(saved).reverse();
      items.sort(function(a,b){return order.indexOf(a.p+'#'+a.id)-order.indexOf(b.p+'#'+b.id)});
    }else if(mode==='compare'){
      items=items.filter(function(it){return it.l===2&&it.p.endsWith('/')&&it.id.startsWith('vs-')});
    }
    if(query){
      items=items.map(function(it){return [score(it,terms,query),it]})
        .filter(function(pair){return pair[0]>=0})
        .sort(function(a,b){return b[0]-a[0]}).map(function(pair){return pair[1]});
    }else if(mode==='all'){
      items=items.filter(function(it){return it.l===1});
      if(TOPIC) items.sort(function(a,b){var pre='/'+TOPIC.d+'/';return b.p.startsWith(pre)-a.p.startsWith(pre)});
    }
    shown=mode==='all'?items.slice(0,80):items;
    status.textContent=(mode==='saved'?'저장한 카드':mode==='compare'?'개념 비교':query?'검색 결과':'섹션 바로가기')+' '+items.length+'개'+(shown.length<items.length?' 중 상위 80개':'');
    plist.replaceChildren();
    shown.forEach(function(it,i){
      var a=document.createElement('a');
      a.href=it.p+'#'+it.id; a.id='result-'+i; a.dataset.i=i; a.tabIndex=-1;
      a.setAttribute('role','option');
      var title=document.createElement('b'), page=document.createElement('small');
      title.textContent=it.t;
      if(it.k){var alias=document.createElement('span');alias.textContent=it.k;title.appendChild(alias);}
      page.textContent=pageLabel(it.p)+(it.l===2&&it.s?' · '+it.s:'');
      a.appendChild(title);
      if(query&&it.d&&terms.some(function(w){return norm(it.d).includes(w)})){
        var summary=document.createElement('span');
        summary.textContent=it.d; a.appendChild(summary);
      }
      a.appendChild(page); plist.appendChild(a);
    });
    selectOption(0);
    if(!shown.length){
      var msg=document.createElement('div'); msg.className='palette-empty';
      msg.textContent=mode==='saved'&&!query?'저장한 카드가 없어요. 카드의 북마크를 누르면 이 브라우저에 저장돼요.':'일치하는 항목이 없어요. 더 짧은 단어로 검색해 보세요.';
      plist.appendChild(msg);
    }
  }
  function openPal(pre,filter){
    mode=filter||'all';
    var label=mode==='saved'?'저장한 카드':mode==='compare'?'헷갈리는 개념 비교':'전체 검색';
    pal.setAttribute('aria-label',label);
    pin.setAttribute('aria-label',label);
    pin.placeholder=mode==='all'?'모든 주제에서 찾기':label+'에서 찾기';
    pin.value=typeof pre==='string'?pre:'';
    pal.showModal(); pin.focus(); renderPal();
  }
  function closePal(){pal.close();}
  function go(i){
    var it=shown[i]; if(!it) return;
    closePal();
    if(it.p!==here){location.href=it.p+'#'+it.id;return;}
    if(q&&q.value){q.value='';runSearch();}
    jump(it.id);
  }
  pin.addEventListener('input',renderPal);
  pin.addEventListener('keydown',function(e){
    if(e.isComposing||!shown.length) return;
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      e.preventDefault(); selectOption((sel+(e.key==='ArrowDown'?1:-1)+shown.length)%shown.length);
    }else if(e.key==='Enter'){e.preventDefault();go(sel);}
  });
  plist.addEventListener('click',function(e){
    var a=e.target.closest('a');
    if(a&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey){e.preventDefault();go(+a.dataset.i);}
  });
  pal.addEventListener('click',function(e){if(e.target===pal) closePal();});
  $('header button',pal).onclick=closePal;
  $$('#paletteBtn,[data-open-palette]').forEach(function(b){
    b.addEventListener('click',function(){openPal(b.getAttribute('data-open-palette'));});
  });
  var compare=$('#comparisons');
  if(compare) compare.onclick=function(){openPal('','compare')};
  var actions=$('.top-actions');
  if(actions){
    var library=document.createElement('button');
    library.className='library'; library.type='button';
    library.setAttribute('aria-label','저장한 카드'); library.title='저장한 카드';
    library.innerHTML='<i class="ico bookmark" aria-hidden="true"></i><span>저장한 카드</span>';
    library.onclick=function(){openPal('','saved')};
    actions.insertBefore(library,tb);
  }
  if(!q) {
    var initialQuery=new URLSearchParams(location.search).get('q');
    if(initialQuery) openPal(initialQuery);
  }

  /* ---------- Keyboard ---------- */
  document.addEventListener('keydown',function(e){
    var ae=document.activeElement, typing=ae&&(/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)||ae.isContentEditable);
    if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault(); if(dlg.open) dlg.close(); pal.open?closePal():openPal(); return;}
    if(e.key==='Escape'){
      if(pal.open||dlg.open) return;
      if(document.body.classList.contains('nav-open')){document.body.classList.remove('nav-open');mb.setAttribute('aria-expanded','false');mb.focus();return;}
      if(q&&(ae===q||q.value)){q.value='';runSearch();q.blur();}
      return;
    }
    if(e.key==='/'&&!typing&&!dlg.open&&!pal.open){ e.preventDefault(); if(q){q.focus(); q.select();} else openPal(); }
  });

  /* ---------- Hash jump & flash ---------- */
  function jump(id){
    var el=document.getElementById(id); if(!el) return;
    el.scrollIntoView({block:'start'});
    if(el.classList.contains('fig')){ ($('.fig-open',el)||el).focus({preventScroll:true}); el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); }
    history.replaceState(null,'','#'+id);
  }
  if(location.hash.length>1){
    var hid; try{hid=decodeURIComponent(location.hash.slice(1));}catch(e){hid='';}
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
  if(ps) ps.textContent=secs.length+'개 섹션 · 그림 카드 '+figs.length+'개';
  window.UXCS={site:SITE,topic:TOPIC,here:here,pages:PAGES,ensureIndex:ensureIndex,openZoom:openZoom,jump:jump,openPalette:openPal};
})();
