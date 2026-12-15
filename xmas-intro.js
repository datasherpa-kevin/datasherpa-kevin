/* DataSherpa 크리스마스 인트로 — 12/31까지 (유한 애니메이션, 끝나면 정지) */
(function(){
  var KEY='ds-xmas-seen';
  try{ if(sessionStorage.getItem(KEY)==='1') return; }catch(e){}
  var de=document.documentElement, MINT='#2DD4BF';
  var base=(function(){ try{ var s=document.currentScript&&document.currentScript.src; if(s) return s.replace(/[^\/]*$/,''); }catch(e){} return '/'; })();
  var st=document.createElement('style');
  st.textContent=
  '#dsx{position:fixed;inset:0;z-index:2147483000;background:#0B1233;overflow:hidden;touch-action:manipulation;transition:opacity .7s ease;font-family:"Noto Sans KR","Inter",sans-serif;word-break:keep-all}'+
  '#dsx.out{opacity:0;pointer-events:none}'+
  '#dsx canvas{position:absolute;inset:0;width:100%;height:100%;display:block}'+
  '#dsx .sk{position:fixed;top:max(14px,env(safe-area-inset-top));right:16px;z-index:3;border:1px solid rgba(43,58,103,.35);background:rgba(255,255,255,.72);color:#2B3A67;font:500 13px "Noto Sans KR",sans-serif;padding:8px 14px;border-radius:99px;cursor:pointer}'+
  '#dsx .lg{position:absolute;left:0;right:0;top:22%;text-align:center;font:800 clamp(34px,10vw,54px) "Inter","Noto Sans KR",sans-serif;letter-spacing:-.02em;opacity:0;color:#fff;text-shadow:none}'+
  '#dsx .lg b{font-weight:800;background:linear-gradient(90deg,#A78BFA,#F0A6E8 55%,#FF7AB6);-webkit-background-clip:text;background-clip:text;color:transparent;text-shadow:none}'+
  '#dsx .sub{position:absolute;left:0;right:0;top:calc(22% + clamp(34px,10vw,54px)*1.45);text-align:center;color:#3A4A75;font:600 14px "Noto Sans KR",sans-serif;opacity:0;letter-spacing:-.01em}'+
  '#dsx .en{position:absolute;left:50%;bottom:calc(56px + env(safe-area-inset-bottom));transform:translateX(-50%);border:0;border-radius:99px;padding:15px 38px;font:700 16px "Noto Sans KR",sans-serif;color:#0E0B1F;background:'+MINT+';box-shadow:0 0 28px rgba(45,212,191,.55);cursor:pointer;opacity:0;pointer-events:none}'+
  '#dsx .en.on{pointer-events:auto}';
  (document.head||de).appendChild(st);
  var ov=document.createElement('div'); ov.id='dsx';
  ov.innerHTML='<canvas></canvas><button class="sk" type="button">건너뛰기</button><div class="lg"><b>datasherpa.</b></div><div class="sub">따뜻한 연말 보내세요</div><button class="en" type="button">들어가기</button>';
  de.appendChild(ov); de.style.overflow='hidden';
  var cv=ov.querySelector('canvas'), cx=cv.getContext('2d'), lg=ov.querySelector('.lg'), sub=ov.querySelector('.sub'), en=ov.querySelector('.en');
  var IM={}, names=['man','santa','merry','sleigh','bg'], W=0,H=0,dpr=1, DUR=11400, t0=0, P=0, done=false, last=-9, loaded=0, started=false;
  var reduce=false; try{ reduce=matchMedia('(prefers-reduced-motion:reduce)').matches; }catch(e){}
  function cl(v){return v<0?0:v>1?1:v;}
  function seg(t,a,b){return cl((t-a)/(b-a));}
  function ease(v){return v*v*(3-2*v);}
  function eo3(v){return 1-Math.pow(1-v,3);}
  function ei(v){return Math.pow(v,2.2);}
  function eb(v){var c=1.70158,d=c+1;return 1+d*Math.pow(v-1,3)+c*Math.pow(v-1,2);}
  function rnd(s){return function(){s=(s*1664525+1013904223)>>>0;return s/4294967296;};}
  var snow=[],spk=[];
  function setup(){
    dpr=Math.min(window.devicePixelRatio||1,2); W=ov.clientWidth; H=ov.clientHeight;
    cv.width=W*dpr; cv.height=H*dpr;
    var r=rnd(11), n=W<700?70:110; snow=[];
    for(var i=0;i<n;i++) snow.push({x:r()*W,y:r()*H,r:1.1+r()*2.6,v:20+r()*38,a:.45+r()*.5,ph:r()*6.28,f:.6+r()*1.2,am:6+r()*14});
    spk=[]; for(i=0;i<46;i++) spk.push({a:r()*6.2832,s:.25+r()*.75,z:.5+r()*1.1,p:r()});
    last=-9; draw();
  }
  function star(x,y,s,rot,col,al){
    cx.save(); cx.translate(x,y); cx.rotate(rot); cx.globalAlpha=al; cx.fillStyle=col; cx.beginPath();
    for(var i=0;i<8;i++){ var rr=i%2?s*.28:s, a=i*Math.PI/4; cx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr); }
    cx.closePath(); cx.fill(); cx.restore();
  }
  function img(im,x,bottom,hh,sx,sy,rot,al){
    if(!im||al<=0) return; var w=hh*im.width/im.height;
    cx.save(); cx.globalAlpha=al; cx.translate(x,bottom); cx.rotate(rot); cx.scale(sx,sy); cx.drawImage(im,-w/2,-hh,w,hh); cx.restore();
  }
  function shadow(x,gy,w,al){ if(al<=0) return; cx.save(); cx.globalAlpha=al*.42; cx.fillStyle='#6E86B3'; cx.beginPath(); cx.ellipse(x,gy+2,w,w*.09,0,0,6.2832); cx.fill(); cx.restore(); }
  function burst(x,y,R,m,al){
    if(m<=0||m>=1) return; var f=Math.sin(Math.PI*m);
    var g=cx.createRadialGradient(x,y,0,x,y,R*(.5+.9*m)); g.addColorStop(0,'rgba(255,255,255,'+(.95*f)+')'); g.addColorStop(.45,'rgba(255,214,120,'+(.5*f)+')'); g.addColorStop(1,'rgba(255,214,120,0)');
    cx.fillStyle=g; cx.beginPath(); cx.arc(x,y,R*1.5,0,6.2832); cx.fill();
    for(var i=0;i<spk.length;i++){ var s=spk[i], d=eo3(m)*R*(.5+s.s*1.15); star(x+Math.cos(s.a)*d,y+Math.sin(s.a)*d*.9,(5+9*s.z)*(1-m*.5),s.a+m*3,i%3?'#FFF3C4':'#FFFFFF',(1-m)*al); }
  }
  function draw(){
    var t=P*DUR;
    cx.setTransform(dpr,0,0,dpr,0,0);
    var fa=ease(seg(t,0,700));
    cx.fillStyle='#C9D3E2'; cx.fillRect(0,0,W,H);
    var B=IM.bg, gy=H*.86, h=Math.min(H*.5,W*1.0,450), cw=h*.709;
    if(B&&B.width){ var sc=Math.max(W/B.width,H/B.height), bw=B.width*sc, bh=B.height*sc, fx=.62, bx=-Math.max(0,Math.min(bw-W,bw*fx-W/2)), by=(H-bh)/2; cx.globalAlpha=fa; cx.drawImage(B,bx,by,bw,bh); cx.globalAlpha=1; }
    // 눈 (펠트 뭉치 같은 동그란 눈송이)
    for(var i=0;i<snow.length;i++){ var s=snow[i]; var y=(s.y+t/1000*s.v)%(H+20)-10; var x=s.x+Math.sin(t/1000*s.f+s.ph)*s.am; var rr2=s.r*1.5;
      cx.globalAlpha=Math.min(1,s.a+.25)*fa; cx.fillStyle='#fff'; cx.beginPath(); cx.arc(x,y,rr2,0,6.2832); cx.fill();
      cx.globalAlpha=.55*fa; cx.strokeStyle='#B7C6DD'; cx.lineWidth=.9; cx.stroke(); }
    cx.globalAlpha=1;
    var mid=W/2;
    // 1) 걸어 들어옴 + 변신
    var walk=seg(t,300,3000), wx=(W+cw)+(mid-(W+cw))*eo3(walk);
    var ph=(t-300)/1000*Math.PI*2*2.3, amp=walk>0&&walk<1?(1-seg(t,2500,3000)):0;
    var bob=Math.abs(Math.sin(ph))*h*.04*amp, lean=Math.sin(ph)*.045*amp;
    var m=seg(t,3500,4300), greet=Math.sin(Math.PI*seg(t,3000,3500))*.03;
    var manSX=t<3500?1:(m<.5?1-ease(m/.5):0), santaSX=m<.5?0:ease((m-.5)/.5);
    var idle=Math.sin(t/420)*h*.006;
    if(t<3900&&walk>0){ shadow(wx,gy,cw*.38,fa); img(IM.man,wx,gy-bob,h,manSX,1+greet,lean,1); }
    var jump=seg(t,6700,7100), crouch=t>=6500&&t<6700?Math.sin(Math.PI*seg(t,6500,6700))*.07:0;
    var jy=-Math.sin(Math.PI*jump)*h*.18;
    if(t>=3900&&t<6900){ var sc=1+(m<1?0:0); shadow(mid,gy,cw*.38*(1+jy/h),1); img(IM.santa,mid,gy+jy-idle,h,santaSX,1-crouch+greet*0,0,1); }
    burst(mid,gy-h*.5,h*.8,m,1);
    // 문구
    var mA=Math.min(seg(t,4400,4600),1-seg(t,6500,6950));
    if(mA>0&&IM.merry){ var mw=Math.min(W*.82,h*1.2), mh=mw*IM.merry.height/IM.merry.width, k=eb(seg(t,4400,5100)); var my=Math.max(mh*.55+H*.03, gy-h-mh*.5-H*.01);
      cx.save(); cx.globalAlpha=mA; cx.translate(mid,my); cx.rotate(Math.sin(t/520)*.03); cx.scale(k,k); cx.drawImage(IM.merry,-mw/2,-mh/2,mw,mh); cx.restore(); }
    // 2) 썰매
    var sA=seg(t,6850,7000);
    if(sA>0&&IM.sleigh){
      var sw=Math.min(W*.94,h*1.85), sh=sw*IM.sleigh.height/IM.sleigh.width;
      var fall=1-eo3(seg(t,6900,7350)), fly=seg(t,7900,9500), fp=ei(fly);
      var hov=Math.sin(t/260)*h*.012*(1-fly);
      var px=mid-fp*(W*.95), py=gy+h*.02-(fall*h*.18)-fp*H*.5+hov, rot=-.2*fp+Math.sin(t/300)*.015, scl=(.7+.3*eo3(seg(t,6900,7300)))*(1-.3*fp);
      if(fly<.6) shadow(px,gy,sw*.34*(1-fp),sA*(1-fp));
      // 별꼬리
      if(fly>0&&fly<1.0) for(var j=0;j<22;j++){ var ff=fly-j*.028; if(ff<=0) continue; var qp=ei(ff), qx=mid-qp*(W*.95)+sw*.36*scl, qy=gy+h*.02-qp*H*.5-sh*.2*scl; star(qx+Math.sin(j*2.3)*8,qy+Math.cos(j*1.7)*8,(4+8*(1-j/22)),j,j%3?'#FFE9A8':'#FFFFFF',(1-j/22)*.9); }
      cx.save(); cx.globalAlpha=sA; cx.translate(px,py); cx.rotate(rot); cx.scale(scl,scl); cx.drawImage(IM.sleigh,-sw/2,-sh,sw,sh); cx.restore();
    }
    burst(mid,gy-h*.45,h*.9,seg(t,6700,7300),1);
    // 3) 로고
    var lA=ease(seg(t,9100,10100)); if(lA>0){ var gl=cx.createRadialGradient(W/2,H*.22+40,0,W/2,H*.22+40,Math.min(W*.6,360)); gl.addColorStop(0,'rgba(255,255,255,'+(.8*lA)+')'); gl.addColorStop(1,'rgba(255,255,255,0)'); cx.fillStyle=gl; cx.fillRect(0,0,W,H*.5); } lg.style.opacity=lA; lg.style.transform='translateY('+(16*(1-lA))+'px)';
    sub.style.opacity=ease(seg(t,9500,10400));
    var bA=ease(seg(t,10100,10900)); en.style.opacity=bA; if(bA>.6) en.classList.add('on'); else en.classList.remove('on');
  }
  function frame(now){
    if(done) return;
    if(!t0) t0=now;
    P=cl((now-t0)/DUR); draw();
    if(P<1) requestAnimationFrame(frame); else done=true;
  }
  function finish(){ if(done&&P>=1) return; done=true; P=1; draw(); }
  ov.addEventListener('click',function(e){ if(e.target===ov.querySelector('.sk')||e.target===en) return; finish(); });
  ov.addEventListener('touchmove',finish,{passive:true});
  var rt; window.addEventListener('resize',function(){ clearTimeout(rt); rt=setTimeout(function(){ if(W!==ov.clientWidth||H!==ov.clientHeight) setup(); },150); });
  function close(){
    try{ sessionStorage.setItem(KEY,'1'); }catch(e){}
    ov.classList.add('out'); de.style.overflow='';
    setTimeout(function(){ ov.parentNode&&ov.parentNode.removeChild(ov); },800);
    window.scrollTo(0,0);
  }
  ov.querySelector('.sk').addEventListener('click',close); en.addEventListener('click',close);
  function begin(){ if(started) return; started=true; setup(); if(reduce){ P=1; done=true; draw(); } else requestAnimationFrame(frame); }
  names.forEach(function(n){ var im=new Image(); im.onload=im.onerror=function(){ if(++loaded===names.length) begin(); }; im.src=base+'xmas-'+n+'.webp?v=2'; IM[n]=im; });
  setTimeout(begin,5000);
  setup();
})();
