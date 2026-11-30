// 點擊特效：像仙女棒一樣劈哩啪啦的小火花（金色火花線、末端小分岔、幾顆小星星），約 0.8 秒結束
// 只是裝飾：不攔截點擊；開了「減少動態效果」就不播放。沒有火花時不執行動畫，不耗效能。
(function(){
 const calm=matchMedia('(prefers-reduced-motion: reduce)');
 const GOLD=['#FFB703','#FFC94A','#F79824','#FFD873','#FF9EBB'],rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)];
 const EMIT=.4,MAX=4; // 每次點擊噴 0.4 秒；同時最多 4 處
 let cv,g,W=0,H=0,raf=0,last=0,sources=[],sparks=[];
 function fit(){const r=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=Math.ceil(W*r);cv.height=Math.ceil(H*r);g.setTransform(r,0,0,r,0,0)}
 function setup(){cv=document.createElement('canvas');cv.className='click-spark';cv.setAttribute('aria-hidden','true');cv.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:10000;pointer-events:none';document.body.appendChild(cv);g=cv.getContext('2d');fit();addEventListener('resize',fit)}
 // 一條火花：從中心往外射出，尾端分岔，慢慢往下墜
 function ray(x,y){const a=Math.random()*6.283,v=rnd(60,230);sparks.push({k:'ray',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,life:rnd(.2,.42),len:rnd(8,16),w:rnd(.9,1.6),c:pick(GOLD),fork:Math.random()<.6})}
 function star(x,y){const a=Math.random()*6.283,v=rnd(40,105);sparks.push({k:'star',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-25,t:0,life:rnd(.5,.8),size:rnd(3.5,6.5),rot:Math.random()*6.283,spin:rnd(-4,4),c:pick(GOLD)})}
 function starPath(s){g.beginPath();for(let i=0;i<8;i++){const r=i%2?s*.36:s,a=i*Math.PI/4;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.closePath()}
 function frame(now){const dt=Math.min(.04,(now-last)/1000||0);last=now;g.clearRect(-2,-2,W+4,H+4);g.lineCap='round';
  for(const s of sources){s.t+=dt;if(s.t<EMIT){s.acc+=dt*(230-330*s.t);while(s.acc>1){s.acc--;ray(s.x,s.y)}}
   // 中心的小光點，一閃一閃
   const q=1-s.t/(EMIT+.12);if(q>0){const r=(5+Math.random()*3)*q+1,l=g.createRadialGradient(s.x,s.y,0,s.x,s.y,r*2.6);l.addColorStop(0,'rgba(255,244,200,'+.95*q+')');l.addColorStop(.35,'rgba(255,200,70,'+.75*q+')');l.addColorStop(1,'rgba(255,170,40,0)');g.fillStyle=l;g.beginPath();g.arc(s.x,s.y,r*2.6,0,6.283);g.fill()}}
  sources=sources.filter(s=>s.t<EMIT+.12);
  for(const p of sparks){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=1-2.6*dt;p.vy=p.vy*(1-2.6*dt)+(p.k==='star'?110:60)*dt;const q=1-p.t/p.life;if(q<=0)continue;g.globalAlpha=Math.min(1,q*1.6);
   if(p.k==='star'){g.save();g.translate(p.x,p.y);g.rotate(p.rot+p.spin*p.t);g.fillStyle=p.c;starPath(p.size*(.5+.5*q));g.fill();g.restore();continue}
   const v=Math.hypot(p.vx,p.vy)||1,ux=p.vx/v,uy=p.vy/v,L=p.len*(.4+.6*q);g.strokeStyle=p.c;g.lineWidth=p.w*(.5+.5*q);g.beginPath();g.moveTo(p.x-ux*L,p.y-uy*L);g.lineTo(p.x,p.y);
   if(p.fork){const f=L*.5;g.moveTo(p.x,p.y);g.lineTo(p.x+(ux*.6-uy*.8)*f,p.y+(uy*.6+ux*.8)*f);g.moveTo(p.x,p.y);g.lineTo(p.x+(ux*.6+uy*.8)*f,p.y+(uy*.6-ux*.8)*f)}g.stroke()}
  g.globalAlpha=1;sparks=sparks.filter(p=>p.t<p.life);
  if(sources.length||sparks.length)raf=requestAnimationFrame(frame);else{raf=0;g.clearRect(-2,-2,W+4,H+4)}}
 function burst(x,y){if(calm.matches)return;if(!cv)setup();if(sources.length>=MAX)sources.shift();sources.push({x,y,t:0,acc:20});for(let i=0;i<5;i++)star(x,y);if(!raf){last=performance.now();raf=requestAnimationFrame(frame)}}
 // 滑鼠左鍵按下就噴；手機用點一下（捲動時不會觸發）
 addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button===0)burst(e.clientX,e.clientY)},true);
 addEventListener('click',e=>{if(e.pointerType&&e.pointerType!=='mouse'&&e.detail)burst(e.clientX,e.clientY)},true);
 window.ClickSpark={burst};
})();
