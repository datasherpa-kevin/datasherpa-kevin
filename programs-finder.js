/* 데이터셰르파 — 상황별 프로그램 찾기 (기존 5가지 프로그램 카드에 추천 기능을 얹음) */
(function(){
  function init(){
    var sec=document.getElementById('programs'); if(!sec||sec.getAttribute('data-finder'))return;
    var cards=sec.querySelectorAll('article'); if(cards.length<5)return;
    var grid=cards[0].parentNode;
    var map={sub:'/subscription',his:'/history-analysis',one:'/oneday-class',onb:'/onboarding',adv:'/advisory'};
    var byId={};
    Array.prototype.forEach.call(cards,function(c){
      var a=c.querySelector('a[href]'); if(!a)return;
      var h=a.getAttribute('href');
      for(var k in map){ if(h.indexOf(map[k])===0) byId[k]=c; }
    });
    for(var k in map){ if(!byId[k])return; }
    sec.setAttribute('data-finder','1');

    /* 구독형 카드에 샘플 대시보드 링크 */
    try{
      var sa=byId.sub.querySelector('a[href^="/subscription"]');
      if(sa&&!byId.sub.querySelector('a[href="/sample"]')){
        var l=document.createElement('a'); l.href='/sample'; l.textContent='샘플 대시보드 보기 →';
        l.setAttribute('style','color:#F0509E;font-weight:700;font-size:15px');
        sa.parentNode.appendChild(l);
      }
    }catch(e){}

    var SIT=[
      ['open','신규 오픈을 준비해요'],
      ['stall','매출이 정체되어 있어요'],
      ['gap','디자이너 간 매출 격차가 커요'],
      ['check','우리 살롱의 현재 상태부터 정확히 알고 싶어요'],
      ['team','팀 분위기와 소속감이 약해졌어요'],
      ['taste','먼저 한 번 들어보고 싶어요'],
      ['org','교육기관·기업이에요']
    ];
    var WHY={
      open:{onb:'오픈 전에 브랜딩부터 운영구조까지 한 번에 잡아드려요.'},
      stall:{sub:'매월 데이터로 원인을 찾고 다음 달 방향을 정합니다.',his:'쌓아온 데이터로 정체의 원인을 먼저 짚어드립니다.'},
      gap:{sub:'디자이너별 영업습관을 진단하고 월 2회 현장에서 함께 개선합니다.'},
      check:{his:'쌓아온 데이터로 집중할 것과 버릴 것을 알려드립니다.'},
      team:{sub:'구성원 연대를 만드는 교육이 매월 이어집니다.',one:'팀이 같은 이야기를 함께 듣는 동기부여 강의로 시작할 수 있어요.'},
      taste:{one:'부담 없이 한 번 체험할 수 있어요. 데이터 분석은 포함하지 않습니다.'},
      org:{adv:'정기 자문, 특강, 교육과정 설계를 함께합니다.'}
    };
    var ORDER=['sub','his','one','onb','adv'];

    var st=document.createElement('style');
    st.textContent=
      '#pf{margin:0 0 28px}'+
      '#pf .pl{margin:0 0 14px;font-size:15px;color:#A9A2CC;word-break:keep-all}'+
      '#pf .pw{display:flex;flex-wrap:wrap;gap:10px}'+
      '#pf button{cursor:pointer;min-height:44px;padding:10px 20px;border-radius:999px;font:500 15px "Noto Sans KR","Inter",sans-serif;background:#1B1638;color:#C9C3E6;border:1.5px solid #3A2F6B;transition:background .2s,border-color .2s,color .2s}'+
      '#pf button:hover{border-color:#7C3AED;color:#fff}'+
      '#pf button[aria-pressed="true"]{background:#7C3AED;border-color:#7C3AED;color:#fff}'+
      '#pf .ps{margin:16px 0 0;min-height:24px;font-weight:700;font-size:15px;color:#2DD4BF}'+
      '#programs article{transition:opacity .3s,box-shadow .3s}'+
      '#programs article.pf-off{opacity:.5}'+
      '#programs article.pf-on{box-shadow:0 0 0 2px #A78BFA,0 0 30px rgba(124,58,237,.35);opacity:1}'+
      '.pf-tag{display:inline-block;align-self:flex-start;background:#7C3AED;color:#fff;border-radius:999px;padding:5px 14px;font:700 13px "Noto Sans KR","Inter",sans-serif}'+
      '.pf-why{margin:0;background:#241C45;border-radius:12px;padding:12px 14px;color:#E9E4FF;font-size:14px;font-weight:700;line-height:1.6;word-break:keep-all}';
    document.head.appendChild(st);

    var box=document.createElement('div'); box.id='pf';
    box.innerHTML='<p class="pl">우리 살롱 상황에 맞는 프로그램을 찾아보세요. 해당하는 상황을 고르면 어울리는 프로그램이 맨 앞에 표시됩니다.</p><div class="pw" role="group" aria-label="살롱 상황 선택"></div><p class="ps" aria-live="polite"></p>';
    var wrap=box.querySelector('.pw'), status=box.querySelector('.ps');
    var head=grid.previousElementSibling; if(head&&head.style)head.style.marginBottom='36px';
    grid.parentNode.insertBefore(box,grid);

    var cur=null, btns={};
    SIT.forEach(function(s){
      var b=document.createElement('button'); b.type='button'; b.textContent=s[1]; b.setAttribute('aria-pressed','false');
      b.addEventListener('click',function(){ apply(cur===s[0]?null:s[0]); });
      wrap.appendChild(b); btns[s[0]]=b;
    });

    function clear(){
      ORDER.forEach(function(id){
        var c=byId[id]; c.classList.remove('pf-on','pf-off'); c.style.order='';
        var t=c.querySelector('.pf-tag'); if(t)t.parentNode.removeChild(t);
        var w=c.querySelector('.pf-why'); if(w)w.parentNode.removeChild(w);
      });
    }
    function apply(id){
      cur=id; clear();
      for(var k in btns) btns[k].setAttribute('aria-pressed',k===id?'true':'false');
      if(!id){ status.textContent=''; return; }
      var rec=WHY[id]||{}, n=0;
      ORDER.forEach(function(pid,i){
        var c=byId[pid];
        if(rec[pid]){
          n++; c.classList.add('pf-on'); c.style.order=String(i-10);
          var tag=document.createElement('span'); tag.className='pf-tag'; tag.textContent='추천';
          var why=document.createElement('p'); why.className='pf-why'; why.textContent=rec[pid];
          c.insertBefore(why,c.firstChild); c.insertBefore(tag,c.firstChild);
        } else { c.classList.add('pf-off'); c.style.order=String(i); }
      });
      status.textContent='이 상황에는 '+n+'개 프로그램을 추천합니다.';
      try{ if(window.gtag) window.gtag('event','situation_select',{situation:id,button_location:'programs'}); }catch(e){}
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init); else init();
})();
