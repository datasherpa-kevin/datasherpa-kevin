/* DataSherpa intro — scroll-driven (움직임은 스크롤할 때만) */
(function(){
  try{var f=document.createElement('script');f.src='programs-finder.js?v=2';f.defer=true;(document.head||document.documentElement).appendChild(f);}catch(e){}
})();
(function(){
  // 크리스마스 시즌(2026-12-01 ~ 12-31)에는 크리스마스 인트로를 보여주고, 이후에는 아래 기존 인트로로 자동 복귀
  try{
    var nd=new Date();
    if(nd>=new Date(2026,11,1)&&nd<new Date(2027,0,1)){
      if(sessionStorage.getItem('ds-xmas-seen')==='1') return;
      var xs=document.createElement('script'); xs.src='xmas-intro.js?v=1'; (document.head||document.documentElement).appendChild(xs);
      return;
    }
  }catch(e){}
  var KEY='ds-intro-seen';
  try{ if(sessionStorage.getItem(KEY)==='1') return; }catch(e){}
  var de=document.documentElement;
  var MINT='#2DD4BF';
  var st=document.createElement('style');
  st.textContent=
  '#dsi{position:fixed;inset:0;z-index:2147483000;background:#0E0B1F;overflow:hidden;touch-action:manipulation;transition:opacity .7s ease;font-family:"Noto Sans KR","Inter",sans-serif;word-break:keep-all}'+
  '#dsi.out{opacity:0;pointer-events:none}'+
  '#dsi .trk{height:100%;position:relative}'+
  '#dsi .stg{position:absolute;top:0;left:0;height:100%;width:100%;overflow:hidden}'+
  '#dsi canvas{position:absolute;inset:0;width:100%;height:100%;display:block}'+
  '#dsi .sk{position:fixed;top:max(14px,env(safe-area-inset-top));right:16px;z-index:3;border:1px solid rgba(167,139,250,.4);background:rgba(14,11,31,.7);color:#C9C3E6;font:500 13px "Noto Sans KR",sans-serif;padding:8px 14px;border-radius:99px;cursor:pointer}'+
  '#dsi .sh{position:absolute;left:0;right:0;bottom:calc(28px + env(safe-area-inset-bottom));text-align:center;color:rgba(201,195,230,.8);font:600 10px "Inter",sans-serif;letter-spacing:0;transition:opacity .3s}'+
  '#dsi .sh i{display:block;width:1px;height:30px;margin:0 auto 8px;background:'+MINT+';opacity:.8}'+
  '#dsi .cp{position:absolute;left:0;right:0;top:15%;text-align:center;color:#C9C3E6;font:500 13px "Noto Sans KR",sans-serif;opacity:0;letter-spacing:-.01em}'+
  '#dsi .sg{position:absolute;left:0;right:0;top:18%;text-align:center;color:#F7F5FC;font:800 clamp(21px,6.4vw,34px)/1.5 "Noto Sans KR",sans-serif;letter-spacing:-.02em;opacity:0;text-shadow:0 2px 14px rgba(0,0,0,.6);padding:0 24px}'+
  '#dsi .lg{position:absolute;left:0;right:0;top:calc(18% + 7.4em);text-align:center;font:800 clamp(17px,5vw,22px) "Inter","Noto Sans KR",sans-serif;opacity:0;background:linear-gradient(90deg,#7C3AED,#C147C2 55%,#F0509E);-webkit-background-clip:text;background-clip:text;color:transparent}'+
  '#dsi .en{position:absolute;left:50%;bottom:calc(64px + env(safe-area-inset-bottom));transform:translateX(-50%);border:0;border-radius:99px;padding:15px 38px;font:700 16px "Noto Sans KR",sans-serif;color:#0E0B1F;background:'+MINT+';box-shadow:0 0 28px rgba(45,212,191,.55);cursor:pointer;opacity:0;pointer-events:none}'+
  '#dsi .en.on{pointer-events:auto}';
  (document.head||de).appendChild(st);

  var ov=document.createElement('div'); ov.id='dsi';
  ov.innerHTML='<button class="sk" type="button">건너뛰기</button><div class="trk"><div class="stg"><canvas></canvas>'+
   '<div class="cp"></div><div class="sg">수많은 노이즈 속에서<br>당신의 성장을 위한<br>시그널을 찾아드립니다</div><div class="lg">datasherpa.</div>'+
   '<button class="en" type="button">들어가기</button><div class="sh"><i></i>화면을 누르면 끝으로 이동</div></div></div>';
  de.appendChild(ov);
  de.style.overflow='hidden';

  var cv=ov.querySelector('canvas'),cx=cv.getContext('2d');
  var cp=ov.querySelector('.cp'),sg=ov.querySelector('.sg'),lg=ov.querySelector('.lg'),en=ov.querySelector('.en'),sh=ov.querySelector('.sh');
  var W=0,H=0,dpr=1,N=0,pts=[],last=-1,raf=0,DUR=8000,t0=0,P=0,done=false;

  function rnd(s){return function(){s=(s*1664525+1013904223)>>>0;return s/4294967296;};}
  function curve(t){ // 성장 곡선
    var x=W*.07+W*.86*t, y=H*.74-H*.40*Math.pow(t,1.7);
    return [x,y];
  }
  function setup(){
    dpr=Math.min(window.devicePixelRatio||1,2);
    W=ov.clientWidth; H=ov.clientHeight;
    cv.width=W*dpr; cv.height=H*dpr;
    N=W<700?230:420;
    var r=rnd(7); pts=[];
    var cols=['#7C3AED','#2DD4BF','#C147C2','#F0509E','#A78BFA'];
    for(var i=0;i<N;i++){
      pts.push({x:r()*W,y:r()*H,t:Math.pow(r(),.9),a:.25+.6*r(),s:.8+r()*1.8,c:cols[i%5],j:(r()-.5)*2,k:(r()-.5)*2});
    }
    last=-1; draw();
  }
  function cl(v){return v<0?0:v>1?1:v;}
  function ease(v){return v*v*(3-2*v);}
  function seg(p,a,b){return cl((p-a)/(b-a));}

  function draw(){
    raf=0;
    var p=P;
    if(Math.abs(p-last)<.0004&&p<1)return; last=p;
    var mix=ease(seg(p,.04,.5));           // 점이 곡선으로 모임
    var line=ease(seg(p,.42,.66));         // 곡선이 그려짐
    var dotA=ease(seg(p,.56,.7));          // 끝 점(시그널)
    var fade=ease(seg(p,.66,.8));          // 점·곡선이 옅어지며 위로
    cx.setTransform(dpr,0,0,dpr,0,0);
    var g=cx.createRadialGradient(W/2,H*.45,10,W/2,H*.45,H*.8);
    g.addColorStop(0,'#2a1659');g.addColorStop(1,'#0E0B1F');
    cx.fillStyle=g;cx.fillRect(0,0,W,H);
    var dim=1-.55*fade;
    for(var i=0;i<N;i++){
      var d=pts[i],c=curve(d.t),jit=(1-mix)*0+(mix>.85?d.j*3.5*(mix-.85)/.15:0);
      var x=d.x+(c[0]-d.x)*mix+jit, y=d.y+(c[1]-d.y)*mix+(mix>.85?d.k*3.5*(mix-.85)/.15:0);
      cx.globalAlpha=d.a*dim;cx.fillStyle=d.c;cx.beginPath();cx.arc(x,y,d.s,0,6.2832);cx.fill();
    }
    cx.globalAlpha=1;
    if(line>0){
      var gr=cx.createLinearGradient(W*.07,0,W*.93,0);
      gr.addColorStop(0,'rgba(124,58,237,.95)');gr.addColorStop(.6,'rgba(193,71,194,.95)');gr.addColorStop(1,'rgba(240,80,158,.95)');
      cx.save();cx.globalAlpha=dim;cx.strokeStyle=gr;cx.lineWidth=2.6;cx.lineCap='round';cx.shadowColor='#7C3AED';cx.shadowBlur=W<700?0:16;
      cx.beginPath();var n=Math.max(2,Math.floor(60*line));
      for(var k=0;k<=n;k++){var q=curve(k/60*.94+.0);k?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1]);}
      cx.stroke();cx.restore();
    }
    if(dotA>0){
      var e=curve(.94),R=3.5+3*dotA;
      cx.save();cx.globalAlpha=dotA*(1-.35*fade);
      var rg=cx.createRadialGradient(e[0],e[1],0,e[0],e[1],R*6);
      rg.addColorStop(0,'rgba(45,212,191,.75)');rg.addColorStop(1,'rgba(45,212,191,0)');
      cx.fillStyle=rg;cx.beginPath();cx.arc(e[0],e[1],R*6,0,6.2832);cx.fill();
      cx.fillStyle='#fff';cx.beginPath();cx.arc(e[0],e[1],R*.7,0,6.2832);cx.fill();
      cx.fillStyle=MINT;cx.globalAlpha=dotA*.9;cx.beginPath();cx.arc(e[0],e[1],R,0,6.2832);cx.globalCompositeOperation='destination-over';cx.fill();
      cx.restore();
    }
    // 글자
    var c1=seg(p,.0,.08), c2=seg(p,.4,.5), capA, capT;
    if(p<.3){capT='흩어진 데이터, 그 속의 소음';capA=cl(1-p/.3)*.9;}
    else if(p<.62){capT='신호가 잡히는 중';capA=Math.min(seg(p,.3,.4),1-seg(p,.56,.62))*.9;}
    else{capT='';capA=0;}
    cp.textContent=capT;cp.style.opacity=capA;
    var sA=ease(seg(p,.74,.88));
    sg.style.opacity=sA;sg.style.transform='translateY('+(14*(1-sA))+'px)';
    var lA=ease(seg(p,.84,.94));lg.style.opacity=lA;
    var bA=ease(seg(p,.9,.99));en.style.opacity=bA;
    if(bA>.6)en.classList.add('on');else en.classList.remove('on');
    sh.style.opacity=cl(1-p/.06)*(p>.9?0:1);
  }
  function frame(now){
    if(done)return;
    if(!t0)t0=now;
    P=cl((now-t0)/DUR);
    draw();
    if(P<1)requestAnimationFrame(frame);else done=true;
  }
  function finish(){ if(done&&P>=1)return; done=true; P=1; last=-1; draw(); }
  ov.addEventListener('click',function(e){ if(e.target===ov.querySelector('.sk')||e.target===en)return; finish(); });
  ov.addEventListener('wheel',finish,{passive:true});
  ov.addEventListener('touchmove',finish,{passive:true});
  var rt;window.addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){setup();},150);});

  function close(){
    try{sessionStorage.setItem(KEY,'1');}catch(e){}
    ov.classList.add('out');
    de.style.overflow='';
    setTimeout(function(){ov.parentNode&&ov.parentNode.removeChild(ov);},800);
    window.scrollTo(0,0);
  }
  ov.querySelector('.sk').addEventListener('click',close);
  en.addEventListener('click',close);
  setup();
  requestAnimationFrame(frame);
})();
