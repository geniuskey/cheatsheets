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
  if(TOPIC){
    var title=$('.page-hero h1');
    if(title){
      var badge=document.createElement('img');
      badge.src='/assets/topics.svg#'+TOPIC.d; badge.alt=''; badge.dataset.topic=TOPIC.d;
      title.prepend(badge);
    }
    var current=$('.pagenav [aria-current]');
    if(current){
      var mobileTitle=document.createElement('span');
      mobileTitle.className='mobile-title'; mobileTitle.textContent=current.textContent;
      nav.before(mobileTitle);
      requestAnimationFrame(function(){
        if(current.offsetLeft+current.offsetWidth>nav.offsetLeft+nav.clientWidth) nav.scrollLeft=current.offsetLeft-nav.offsetLeft-30;
      });
    }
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
  function fitArt(st,width){
    if(width<=0) return;
    var scale=(width/Number(st.dataset.ref)).toFixed(4);
    if(st.style.getPropertyValue('--k')!==scale) st.style.setProperty('--k',scale);
  }
  // Scaling the drawing also changes the observed height. Write outside the
  // resize callback so WebKit can finish delivering this frame's measurements.
  var ro=('ResizeObserver' in window)?new ResizeObserver(function(entries){
    requestAnimationFrame(function(){
      entries.forEach(function(e){fitArt(e.target,e.contentRect.width)});
    });
  }):null;
  function artify(st){
    if(st.classList.contains('has-art')) return;
    var art=document.createElement('div'); art.className='art';
    while(st.firstChild) art.appendChild(st.firstChild);
    st.appendChild(art); st.classList.add('has-art');
  }
  var stages=$$('.stage');
  stages.forEach(artify);
  // Measure together before the initial hash jump, without interleaving layout writes.
  var sizes=stages.map(function(st){return {ref:refOf(st),width:st.clientWidth}});
  stages.forEach(function(st,i){
    st.dataset.ref=sizes[i].ref;
    fitArt(st,sizes[i].width);
    if(ro) ro.observe(st);
  });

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
  function cardName(f){
    var h=$('figcaption h3',f);
    return h&&h.firstChild?h.firstChild.textContent.trim():'';
  }
  function sentence(el){
    var copy=el.cloneNode(true);
    $$(':scope > b:first-of-type,button',copy).forEach(function(b){b.remove()});
    return copy.textContent.trim().replace(/^[“"]|[”"]$/g,'');
  }
  function addCopies(f,h){
    var name=cardName(f);
    if(!name) return;
    var btn=document.createElement('button');
    btn.type='button'; btn.className='copy-name'; btn.title='이름 복사';
    btn.setAttribute('aria-label',name+' 이름 복사');
    btn.innerHTML='<span></span><i class="ico copy" aria-hidden="true"></i>';
    $('span',btn).textContent=name;
    h.firstChild.replaceWith(btn);
    btn.onclick=function(){copyText(name,btn)};
    var small=$('small',h);
    if(small&&small.childElementCount===0&&small.textContent.includes(' · ')&&!f.id.startsWith('vs-')){
      var aliases=small.textContent.split(' · '), rest=document.createElement('span');
      small.textContent=aliases.shift(); rest.textContent=' · '+aliases.join(' · ');
      rest.className='aliases'; small.appendChild(rest);
    }
    $$('.detail .say',f).forEach(function(say){
      var b=document.createElement('button'), text=sentence(say);
      b.type='button'; b.className='copy-say'; b.textContent='문장 복사';
      b.setAttribute('aria-label',name+' AI 문장 복사');
      b.onclick=function(){copyText(text,b)};
      say.prepend(b);
    });
  }
  secs.forEach(function(s){
    $$('.fig',s).forEach(function(f,i){
      if(!f.id) f.id=s.id+'-'+(i+1);
      f.tabIndex=-1;
      var caption=$('figcaption',f), h=caption&&$('h3',caption);
      if(h){
        var open=document.createElement('button');
        open.type='button'; open.className='fig-open';
        open.setAttribute('aria-label',cardName(f)+' 상세 보기');
        open.setAttribute('aria-haspopup','dialog');
        open.title='상세 보기';
        open.innerHTML='<i class="ico expand" aria-hidden="true"></i>';
        open.addEventListener('click',function(){openZoom(f)});
        f.appendChild(open);
        caption.appendChild(cardActs(f));
        addCopies(f,h);
      }
      var st=$('.stage',f); if(st&&!st.hasAttribute('aria-hidden')) st.setAttribute('aria-hidden','true');
    });
  });

  updateBookmarks();

  /* ---------- Sub navigation + scrollspy ---------- */
  var sub=$('#subnav'), subMap={}, sectionPicker;
  if(sub&&secs.length){
    var html=secs.map(function(s){
      var h=$('h2',s), t=(h.getAttribute('data-short')||h.textContent).replace(/\s+/g,' ').trim();
      t=t.replace(/^\d+\s*/,'');
      return '<a href="#'+s.id+'" data-id="'+s.id+'">'+t+'</a>';
    }).join('');
    var vt=$('#viewToggleTpl');
    sub.innerHTML=html+'<span class="sp"></span>'+(vt?vt.innerHTML:'');
    sectionPicker=document.createElement('select');
    sectionPicker.setAttribute('aria-label','섹션 이동');
    $$('a',sub).forEach(function(a){
      subMap[a.dataset.id]=a;
      sectionPicker.add(new Option(a.textContent,a.dataset.id));
    });
    sectionPicker.onchange=function(){location.hash=sectionPicker.value};
    sub.prepend(sectionPicker);
  }
  var cur=null;
  function setActive(id){
    if(cur===id) return; cur=id;
    $$('a.on',sub||document.createElement('div')).forEach(function(a){a.classList.remove('on')});
    var a=subMap[id]; if(!a) return; a.classList.add('on');
    sectionPicker.value=id;
    if(!sectionPicker.offsetWidth&&(a.offsetLeft<sub.scrollLeft+20||a.offsetLeft+a.offsetWidth>sub.scrollLeft+sub.clientWidth-20)) sub.scrollTo({left:a.offsetLeft-60,behavior:'smooth'});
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
    // Preserve the first card under the sticky bars when all preceding rows change height.
    var top=sub?sub.getBoundingClientRect().bottom:0, anchor, y;
    if(figs&&window.scrollY>0){
      anchor=figs.find(function(f){var r=f.getBoundingClientRect();return r.bottom>top+30&&r.top<innerHeight});
      if(anchor) y=anchor.getBoundingClientRect().top;
    }
    document.documentElement.classList.toggle('names-only',v==='names');
    if(anchor){
      var rect=anchor.getBoundingClientRect();
      window.scrollBy({top:rect.top-Math.max(y,top+40-rect.height),behavior:'instant'});
      spy();
    }
    $$('.viewtoggle button').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.view===v))});
  }
  // Only a visitor's own choice is kept, so the default can change later. The page's head script applies it before first paint.
  document.addEventListener('click',function(e){var b=e.target.closest('.viewtoggle button'); if(b){setView(b.dataset.view); store.set('uxcs-view-choice',b.dataset.view);}});
  setView(store.get('uxcs-view-choice')==='full'?'full':'names');

  /* ---------- Copy buttons ---------- */
  var copyStatus=document.createElement('span');
  copyStatus.className='sr-only'; copyStatus.setAttribute('role','status'); document.body.appendChild(copyStatus);
  function copyText(t,btn){
    function feedback(ok){
      if(!btn) return;
      copyStatus.textContent=ok?'복사됨':'복사 실패';
      var ic=$('.ico',btn);
      if(ic){
        if(!btn.dataset.label) btn.dataset.label=btn.title;
        clearTimeout(btn.resetTimer);
        if(!ic.dataset.icon) ic.dataset.icon=ic.className;
        ic.className=ok?'ico check':'ico x';
        btn.title=ok?'복사됨':'복사 실패'; btn.classList.toggle('ok',ok);
        btn.resetTimer=setTimeout(function(){
          ic.className=ic.dataset.icon; btn.title=btn.dataset.label; btn.classList.remove('ok'); copyStatus.textContent='';
        },1400);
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
  var dlg=document.createElement('dialog'); dlg.className='zoom'; dlg.setAttribute('aria-label','상세 보기');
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
      var h=$('h3',cap);
      if(h){
        var heading=h.cloneNode(true), nameButton=$('.copy-name',heading);
        if(nameButton) nameButton.replaceWith(nameButton.textContent);
        ztxt.appendChild(heading);
      }
      $$(':scope > p',cap).forEach(function(p){ztxt.appendChild(p.cloneNode(true));});
      var mo=$('.detail',cap)||$('.detail',f); if(mo) ztxt.appendChild(mo.cloneNode(true));
      var tg=$('.tags',cap); if(tg) ztxt.appendChild(tg.cloneNode(true));
    }
    var act=document.createElement('div'); act.className='zoom-act';
    var name=cardName(f);
    dlg.setAttribute('aria-label',name+' 상세 보기');
    $$('.copy-say',ztxt).forEach(function(b){b.remove()});
    var say=$('.say',ztxt), sayText=say?sentence(say):'';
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
  function queryOf(s){return norm(s.trim()).replace(/[?？!！.。]+$/,'').trim()||norm(s.trim())}
  // Words wrapped around a description (“…뭐라고 해”, “…하는 거 이름”), dropped while other words remain.
  var SEARCH_STOP=new Set('이름 이름이 이름은 뭐 뭐야 뭐지 뭐임 뭐라고 뭐라 뭔가 뭔지 뭘 해 해요 하는 거 거야 건 것 그거 이거 저거 같은 같이 처럼 어떻게 좀 할때 때 부르는 불러 부르지 말 용어 있잖아 알려줘 찾아줘 싶어 싶은'.split(' '));
  // Trailing particles and verb endings, so 아래에서 finds 아래 and 올라오는 finds 올라와.
  var SEARCH_JOSA=/(에서는|에서|에게|으로|부터|까지|처럼|이랑|에는|로|랑|은|는|이|가|을|를|의|에|도|만|와|과|요)$/;
  var SEARCH_END='는은고게서요죠지기음함됨짐임어아여해돼져워와니다면며하되한된던있';
  var SEARCH_HIT=1000, SEARCH_NEAR=4, SEARCH_GAP=6;
  // Everyday words and the words cards use for the same thing; a query word also finds the rest of its group.
  var SEARCH_SYN=(function(){var m={};['아래 밑 하단','위 상단','옆 사이드 측면','git 깃','비밀번호 비번 패스워드','db 디비 데이터베이스',
    '네모 사각형 박스','동그라미 동그란 원형 둥근','자판 키보드','양식 폼','합치 합칠 합침 합쳐 병합','사진 이미지',
    '흐릿 흐린 흐리게 블러','그래프 차트','팝업 모달','오류 에러 버그','폰 휴대폰 핸드폰 스마트폰 모바일',
    '컴퓨터 pc 데스크톱 노트북','되돌리 되돌려 원래대로 롤백','지우 지워 지운 삭제','복붙 복사 붙여넣기',
    '누르 눌러 누른 클릭','표 테이블','목록 리스트','칸 입력칸 필드','별점 평점','깨져 깨짐 깨진',
    '먹통 멈춤 멈춰 버벅','느려 느림 느린 렉','켜고 켜기 켜짐 끄기 끄는 꺼짐 토글','새로고침 리로드',
    '영상 동영상 비디오','홈페이지 웹사이트 사이트','가운데 중앙 한가운데','글자 글씨 텍스트','색깔 색상',
    '단축키 핫키','주소창 url','앱 어플','끌어 끌어서 드래그',
    '나오 나옴 나와 뜨는 뜸','사라지 사라짐 없어지 없어짐','바뀌 바뀜 바꿔 변경'].forEach(function(g){var ws=g.split(' ');ws.forEach(function(w){m[w]=ws})});return m})();
  function searchTerms(query){
    var terms=query.split(' ').filter(Boolean), kept=terms.filter(function(w){return !SEARCH_STOP.has(w)});
    return kept.length?kept:terms;
  }
  // A word, then shorter forms of a Korean word: without its particle, then without up to two ending syllables.
  function forms(w){
    var out=[w];
    if(!/[가-힣]$/.test(w)) return out.concat((SEARCH_SYN[w]||[]).filter(function(y){return y!==w}));
    var s=w.replace(SEARCH_JOSA,'');
    if(s.length>=2&&s!==w) out.push(s); else s=w;
    for(var i=0;i<2&&s.length>2&&SEARCH_END.includes(s.slice(-1));i++){s=s.slice(0,-1);out.push(s);}
    out.slice().forEach(function(v){(SEARCH_SYN[v]||[]).forEach(function(y){if(!out.includes(y)) out.push(y)})});
    return out;
  }
  function matchAt(t,compact,f){for(var i=0;i<f.length;i++) if(t.includes(f[i])||compact.includes(f[i])) return i; return -1}
  // Live examples change their own text, so it is left out of search.
  function plain(el){
    var ignore='.ux-demo,.ux-live,.copy-say,.skip';
    if(!el.querySelector(ignore)) return el.textContent;
    var s='',w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
    while(w.nextNode()) if(!w.currentNode.parentNode.closest(ignore)) s+=w.currentNode.nodeValue;
    return s;
  }
  function textOf(el){return norm(plain(el)+' '+(el.getAttribute('data-k')||''))}
  function hasAll(t,terms){
    var compact=t.replace(/\s+/g,'');
    return terms.every(function(w){return matchAt(t,compact,forms(w))>=0});
  }
  function clearMarks(){ $$('mark.hl-m',main).forEach(function(m){var p=m.parentNode;p.replaceChild(document.createTextNode(m.textContent),m);p.normalize();}); }
  function esc(s){return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}
  function highlight(terms){
    var re=new RegExp('('+terms.map(esc).join('|')+')','gi');
    var w=document.createTreeWalker(main,NodeFilter.SHOW_TEXT,{acceptNode:function(n){
      var p=n.parentNode; if(!p||!n.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
      if(/^(SCRIPT|STYLE|MARK|BUTTON|TEXTAREA|SELECT|OPTION|CODE)$/.test(p.nodeName)) return NodeFilter.FILTER_REJECT;
      if(p.closest('.is-hidden,.stage,.copy,pre,.ux-demo,.copy-say,.skip,.search-info,.subnav')) return NodeFilter.FILTER_REJECT;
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
    var url=new URL(location.href);
    if(raw) url.searchParams.set('q',raw); else url.searchParams.delete('q');
    if(url.href!==location.href){url.hash='';history.replaceState(null,'',url);}
    $$('.is-hidden',main).forEach(function(e){e.classList.remove('is-hidden')});
    var hero=$('.page-hero',main);
    if(!raw){
      if(sectionPicker){
        sectionPicker.disabled=false;
        Array.from(sectionPicker.options).forEach(function(o){o.hidden=false});
      }
      info&&info.classList.remove('show'); cur=null; spy(); return;
    }
    var terms=searchTerms(queryOf(raw)), total=0;
    if(hero) hero.classList.add('is-hidden');
    secs.forEach(function(s,index){
      var h=$('.sec-h',s)||$('h2',s), secHit=hasAll(textOf(h),terms), n=0;
      $$(UNIT,s).forEach(function(u){ var hit=secHit||hasAll(textOf(u),terms); u.classList.toggle('is-hidden',!hit); if(hit) n++; });
      $$('tbody tr',s).forEach(function(r){ if(r.closest(UNIT)||r.closest('.stage')) return; var hit=secHit||hasAll(textOf(r),terms); r.classList.toggle('is-hidden',!hit); if(hit&&!r.closest(UNIT)) n++; });
      $$('.figs,.grid,.terms',s).forEach(function(g){ g.classList.toggle('is-hidden',!$$(':scope > *',g).some(function(u){return !u.classList.contains('is-hidden')})); });
      $$('.tbl-wrap',s).forEach(function(t){ if(t.closest(UNIT)) return; var rows=$$('tbody tr',t); if(rows.length) t.classList.toggle('is-hidden',!rows.some(function(r){return !r.classList.contains('is-hidden')})); });
      $$(':scope > .sub-h, :scope > .prompt, :scope > pre, :scope > .note, :scope > .say',s).forEach(function(x){ if(!secHit&&!hasAll(textOf(x),terms)) x.classList.add('is-hidden'); else if(!x.matches('.sub-h')) n++; });
      $$(':scope > .sub-h',s).forEach(function(x){ var nx=x.nextElementSibling; if(nx&&!nx.classList.contains('is-hidden')) x.classList.remove('is-hidden'); });
      var vis=secHit||n>0; s.classList.toggle('is-hidden',!vis);
      var a=subMap[s.id]; if(a) a.classList.toggle('is-hidden',!vis);
      if(sectionPicker) sectionPicker.options[index].hidden=!vis;
      total+=n;
    });
    if(sectionPicker) sectionPicker.disabled=!Array.from(sectionPicker.options).some(function(o){return !o.hidden});
    highlight([].concat.apply([],terms.map(function(w){return forms(w).filter(function(v){return v===w||v.length>1})})));
    infoText.textContent='‘'+(raw.length>26?raw.slice(0,25)+'…':raw)+'’ · '+(total?total+'개':'결과 없음');
    var globalButton=document.createElement('button');
    globalButton.type='button'; globalButton.textContent='전체 검색';
    globalButton.onclick=function(){openPal(raw)};
    infoText.appendChild(globalButton);
    info.classList.add('show'); cur=null; spy();
  }
  if(q){
    $('#clearSearch').addEventListener('click',function(){
      q.value='';runSearch();$('#paletteBtn').focus({preventScroll:true});
    });
    try{var iq=new URLSearchParams(location.search).get('q'); if(iq){q.value=iq;runSearch();}}catch(e){}
  }

  /* ---------- Shared search, saved cards and comparisons ---------- */
  var pal=document.createElement('dialog');
  pal.className='palette'; pal.id='palette';
  pal.innerHTML='<div class="palette-box">'+
    '<header><i class="ico search xl" aria-hidden="true"></i>'+
    '<input id="paletteInput" type="text" role="combobox" aria-expanded="true" aria-autocomplete="list" autocomplete="off" aria-controls="paletteList">'+
    '<button class="icon-btn" aria-label="닫기"><i class="ico x lg"></i></button></header>'+
    '<div class="scopes" role="group" aria-label="검색 범위" hidden><button data-scope="all">전체</button><button data-scope="page">이 페이지</button></div>'+
    '<div class="palette-list" id="paletteList" role="listbox"></div>'+
    '<div class="palette-foot"><span role="status"></span><span><kbd>↑</kbd> <kbd>↓</kbd> 이동　<kbd>Enter</kbd> 열기　<kbd>Esc</kbd> 닫기</span></div></div>';
  document.body.appendChild(pal);
  var pin=$('#paletteInput'), plist=$('#paletteList'), status=$('[role="status"]',pal);
  var sel=0, shown=[], mode, loading, originalQuery;
  var globalInput=pin, scopes=$('.scopes',pal), trigger=$('#paletteBtn');
  if(q){
    var former=q.parentElement;
    pin.after(q); former.remove();
    ['role','aria-expanded','aria-autocomplete','aria-controls'].forEach(function(key){q.setAttribute(key,pin.getAttribute(key))});
    q.hidden=true;
    scopes.onclick=function(e){
      var next=e.target.dataset.scope;
      if(next&&next!==mode) openPal(pin.value,next);
    };
  }
  if(trigger){
    $('span',trigger).textContent='용어 검색';
    var shortcut=document.createElement('kbd');
    shortcut.textContent=/Mac|iPhone|iPad/.test(navigator.platform)?'⌘ K':'Ctrl K';
    trigger.appendChild(shortcut);
    trigger.title='용어 검색 ('+shortcut.textContent+')';
    trigger.setAttribute('aria-label',trigger.title); trigger.setAttribute('aria-haspopup','dialog');
  }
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
  function haystack(it){
    if(it.h) return it.h;
    var t=norm(it.t), k=norm(it.k), x=norm(it.x), all=t+' '+k+' '+x+' '+norm(it.s)+' '+norm(pageLabel(it.p))+' '+norm(it.d);
    return it.h={t:t,k:k,x:x,all:all,compact:all.replace(/\s+/g,'')};
  }
  // A word found on few cards says more than one found on many: weight each word by its rarity.
  function termWeights(items,terms){
    var hs=items.map(haystack);
    return terms.map(function(w){
      var f=forms(w), n=hs.filter(function(h){return matchAt(h.all,h.compact,f)>=0}).length;
      return Math.log(1+items.length/(1+n));
    });
  }
  // True when b follows a within a few characters, as in a phrase the card uses.
  function near(s,a,b){
    for(var i=s.indexOf(a);i>=0;i=s.indexOf(a,i+1)){var j=s.indexOf(b,i+a.length);if(j>=0&&j-i-a.length<=SEARCH_GAP) return true;}
    return false;
  }
  // Each matched word counts SEARCH_HIT, so cards with more of the words rank first; among those,
  // rarer words and words in the name count more.
  function score(it,terms,query,weights){
    var h=haystack(it), t=h.t, k=h.k, x=h.x, sc=0, hits=0, prev=null;
    terms.forEach(function(w,j){
      var f=forms(w), i=matchAt(h.all,h.compact,f), v=f[i];
      if(i<0){prev=null;return;}
      hits++;
      if(prev&&near(h.all,prev,v)) sc+=SEARCH_NEAR;
      prev=v;
      sc+=(weights?weights[j]:1)*(i?.6:1)*(t.startsWith(v)?6:t.includes(v)?4:k.includes(v)?3:x.includes(v)?2:1);
    });
    if(!hits) return -1;
    sc+=hits*SEARCH_HIT;
    var compact=query.replace(/\s/g,'');
    if([t].concat(k.split(' · ')).some(function(alias){return alias.replace(/\s/g,'')===compact})) sc+=it.id.startsWith('vs-')?100:200;
    if(x.includes(query)) sc+=10;
    if(it.id.startsWith('vs-')&&!/차이|비교|\bvs\b/.test(query)) sc*=.9;
    if(it.p===here) sc*=1.05;
    else if(TOPIC&&it.p.startsWith('/'+TOPIC.d+'/')) sc*=1.03;
    return sc;
  }
  // Show the cards with the most words found; a description of three or more words may miss one more,
  // so one unmatched word does not hide the card, and a stray common word does not list the whole site.
  function rankItems(items,terms,query){
    var weights=termWeights(window.UXCS_INDEX||items,terms);
    var ranked=items.map(function(it){return [score(it,terms,query,weights),it]}).filter(function(p){return p[0]>=0});
    var best=ranked.reduce(function(m,p){return Math.max(m,Math.floor(p[0]/SEARCH_HIT))},0);
    var need=Math.max(1,best-(terms.length>2?1:0));
    return ranked.filter(function(p){return p[0]>=need*SEARCH_HIT})
      .sort(function(a,b){return b[0]-a[0]}).map(function(p){return p[1]});
  }
  // Search the current page's full text, including details absent from the global index.
  function pageResults(terms,query){
    if(!query) return secs.map(function(s){return {p:here,l:1,id:s.id,t:$('h2',s).textContent}});
    var results=[];
    secs.forEach(function(s){
      var section=$('h2',s).textContent, all=hasAll(textOf($('.sec-h',s)||$('h2',s)),terms);
      $$(UNIT,s).forEach(function(f){
        if(!f.id||!$('h3',f)||(!all&&!hasAll(textOf(f),terms))) return;
        var item={p:here,l:2,id:f.id,t:cardName(f)||$('h3',f).firstChild.textContent,
          k:$('h3 small',f)?.textContent,x:f.dataset.k,s:section,d:$('figcaption>p',f)?.textContent};
        item.rank=score(item,terms,query);
        results.push(item);
      });
    });
    return results.sort(function(a,b){return b.rank-a.rank});
  }
  function applyPage(id){
    if(pal.open) pal.close();
    runSearch();
    if(id) jump(id);
    else window.scrollTo({top:0,behavior:'instant'});
  }

  // Load only the leading matches after typing pauses. Shadow roots keep drawing
  // styles and SVG ids local to each preview. A missing preview leaves a text result.
  var previewCache=new Map(), previewTimer, kit;
  function previewKit(){
    if(!kit) kit=fetch('/assets/style.css').then(async function(r){
      if(!r.ok) throw Error();
      var css=new CSSStyleSheet();
      css.replaceSync(await r.text());
      return css;
    }).catch(function(e){kit=null;throw e});
    return kit;
  }
  async function previewSource(path){
    if(!previewCache.has(path)){
      if(previewCache.size>=5) previewCache.delete(previewCache.keys().next().value);
      var request=path===here?Promise.resolve(document):fetch(path).then(async function(r){
        if(!r.ok) throw Error();
        var template=document.createElement('template');
        template.innerHTML=await r.text();
        return template.content;
      });
      previewCache.set(path,request.then(function(doc){
        var css=new CSSStyleSheet();
        css.replaceSync($$('style',doc).map(function(st){return st.textContent}).join('\n')+
          '\n.figs{display:block}.stage{border:0}*{animation:none!important}');
        return {doc:doc,css:css};
      }).catch(function(e){previewCache.delete(path);throw e}));
    }
    return previewCache.get(path);
  }
  async function drawPreview(slot,it){
    try{
      var [shared,source]=await Promise.all([previewKit(),previewSource(it.p)]);
      if(!slot.isConnected||!pal.open) return;
      var stage=source.doc.getElementById(it.id)?.querySelector('.stage');
      if(!stage) throw Error();
      var root=slot.attachShadow({mode:'open'}), group=document.createElement('div');
      root.adoptedStyleSheets=[shared,source.css];
      group.className=stage.closest('.figs')?.className||'figs';
      group.classList.remove('is-hidden');
      var st=stage.cloneNode(true);
      group.appendChild(st);root.appendChild(group);
      var ref=refOf(st);
      if(!st.classList.contains('has-art')){
        var art=document.createElement('div'); art.className='art';
        art.append(...st.childNodes);st.appendChild(art);st.classList.add('has-art');
      }
      var ar=parseFloat(getComputedStyle(st).getPropertyValue('--ar'))||1.333;
      var width=Math.min(slot.clientWidth,slot.clientHeight*ar);
      group.style.width=width+'px';
      st.style.setProperty('--k',width/ref);
    }catch(e){slot.parentElement?.classList.remove('with-preview');slot.remove()}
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
    clearTimeout(previewTimer);
    if(mode!=='page'&&!window.UXCS_INDEX){
      shown=[]; status.textContent='검색 목록을 불러오는 중…'; plist.replaceChildren();
      if(loading) return;
      ensureIndex(renderPal); return;
    }
    var query=queryOf(pin.value), terms=searchTerms(query);
    var items=window.UXCS_INDEX;
    if(mode==='saved'){
      var saved=readSaved();
      items=items.filter(function(it){return saved.has(it.p+'#'+it.id)});
      var order=Array.from(saved).reverse();
      items.sort(function(a,b){return order.indexOf(a.p+'#'+a.id)-order.indexOf(b.p+'#'+b.id)});
    }else if(mode==='compare'){
      items=items.filter(function(it){return it.l===2&&it.p.endsWith('/')&&it.id.startsWith('vs-')});
    }
    if(mode==='page') items=pageResults(terms,query);
    else if(query){
      items=rankItems(items,terms,query);
    }else if(mode==='all'){
      var picks=['bottom-sheet','toast','skeleton','style-glassmorphism','revert','token','anti-join','query-string','context-window','stack','port-in-use','custom-domain'];
      items=items.filter(function(it){return it.l===2&&picks.includes(it.id)});
      function rank(it){return picks.indexOf(it.id)-(TOPIC&&it.p.startsWith('/'+TOPIC.d+'/')?picks.length:0)}
      items.sort(function(a,b){return rank(a)-rank(b)});
    }
    shown=mode==='all'?items.slice(0,80):items;
    status.textContent=(mode==='saved'?'저장한 카드':mode==='compare'?'개념 비교':query?'검색 결과':mode==='page'?'섹션 바로가기':'추천 용어')+' '+items.length+'개'+(shown.length<items.length?' 중 상위 80개':'');
    plist.replaceChildren();
    var previews=[];
    shown.forEach(function(it,i){
      var a=document.createElement('a');
      a.href=it.p+'#'+it.id; a.id='result-'+i; a.dataset.i=i; a.tabIndex=-1;
      a.setAttribute('role','option');
      var title=document.createElement('b'), page=document.createElement('small');
      title.textContent=it.t;
      if(it.k){var alias=document.createElement('span');alias.textContent=it.k;title.appendChild(alias);}
      page.textContent=pageLabel(it.p)+(it.l===2&&it.s?' · '+it.s:'');
      if(i<4&&it.l===2&&it.d&&'adoptedStyleSheets' in document){
        var slot=document.createElement('div'); slot.className='preview'; slot.inert=true;
        slot.setAttribute('aria-hidden','true'); a.className='with-preview'; a.appendChild(slot);
        previews.push(function(){drawPreview(slot,it)});
      }
      a.appendChild(title);
      if(it.d&&(a.className||query&&terms.some(function(w){return norm(it.d).includes(w)}))){
        var summary=document.createElement('span');
        summary.textContent=it.d; a.appendChild(summary);
      }
      a.appendChild(page); plist.appendChild(a);
    });
    previewTimer=setTimeout(function(){previews.forEach(function(draw){draw()})},160);
    selectOption(0);
    if(!shown.length){
      var msg=document.createElement('div'); msg.className='palette-empty';
      msg.textContent=mode==='saved'&&!query?'저장한 카드가 없어요. 카드의 북마크를 누르면 이 브라우저에 저장돼요.':'일치하는 항목이 없어요. 더 짧은 단어로 검색해 보세요.';
      if(mode==='page'&&query) msg.textContent='일치하는 카드가 없어요. Enter로 본문 전체를 필터링하거나 전체 검색을 선택하세요.';
      plist.appendChild(msg);
    }
  }
  function openPal(pre,filter){
    if(!pal.open) originalQuery=q?.value||'';
    mode=filter||'all';
    pin=mode==='page'?q:globalInput;
    globalInput.hidden=pin!==globalInput;
    if(q){
      q.hidden=pin!==q;
      if(q.hidden) q.value=originalQuery;
    }
    scopes.hidden=!q||!['all','page'].includes(mode);
    $$('button',scopes).forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.scope===mode))});
    var label=mode==='saved'?'저장한 카드':mode==='compare'?'헷갈리는 개념 비교':mode==='page'?'이 페이지':'전체 검색';
    pal.setAttribute('aria-label',label);
    pin.setAttribute('aria-label',label);
    pin.placeholder=mode==='all'?'모든 주제에서 찾기':label+'에서 찾기';
    pin.value=typeof pre==='string'?pre:'';
    if(!pal.open) pal.showModal();
    pin.focus(); renderPal();
  }
  function closePal(){
    if(mode==='page') q.value=originalQuery;
    pal.close();
  }
  pal.addEventListener('cancel',function(){if(mode==='page') q.value=originalQuery});
  function go(i){
    var it=shown[i]; if(!it) return;
    if(mode==='page'){applyPage(it.id);return;}
    closePal();
    if(it.p!==here){location.href=it.p+'#'+it.id;return;}
    if(q&&q.value){q.value='';runSearch();}
    jump(it.id);
  }
  function onSearchKey(e){
    if(e.isComposing) return;
    if(e.key==='Enter'&&e.target===q){
      e.preventDefault();
      var query=queryOf(q.value);
      var selected=pal.open&&pin===q?shown[sel]:pageResults(searchTerms(query),query)[0];
      applyPage(selected?.id);return;
    }
    if(!shown.length) return;
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      e.preventDefault(); selectOption((sel+(e.key==='ArrowDown'?1:-1)+shown.length)%shown.length);
    }else if(e.key==='Enter'){e.preventDefault();go(sel);}
  }
  [globalInput,q].filter(Boolean).forEach(function(input){
    input.addEventListener('input',renderPal);
    input.addEventListener('keydown',onSearchKey);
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
    if(e.key==='/'&&!typing&&!dlg.open&&!pal.open){ e.preventDefault(); if(q){openPal(q.value,'page'); q.select();} else openPal(); }
  });

  /* ---------- Hash jump & flash ---------- */
  function jump(id){
    var el=document.getElementById(id); if(!el) return;
    el.scrollIntoView({block:'start',behavior:'instant'});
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
