// 四季飄落動畫：春天櫻花、夏天綠葉、秋天楓葉、冬天下雪（依台灣月份自動切換）
// 只是裝飾：不攔截點擊、不蓋住閱讀視窗與對話框；開了「減少動態效果」就不播放，分頁切走時暫停。
// 想先看別的季節，可在網址後面加 ?season=spring / summer / autumn / winter
(function(){
 const SEASONS=['spring','summer','autumn','winter'];
 const seasonOf=d=>{const m=d.getMonth()+1;return m>=3&&m<=5?'spring':m>=6&&m<=8?'summer':m>=9&&m<=11?'autumn':'winter'};
 const want=new URLSearchParams(location.search).get('season');
 const season=SEASONS.includes(want)?want:seasonOf(new Date());
 const calm=matchMedia('(prefers-reduced-motion: reduce)');

 // ---- 素材：先畫成小圖，動畫時只貼圖，比較省效能（座標範圍約 -50～50）----
 const COLORS={spring:['#F9C6D3','#F6AFC3','#FBD9E2'],summer:['#7DB85A','#5FA54B','#9CCB6B'],autumn:['#D9622B','#C8432B','#E39A34'],winter:['#A9CDEB','#BBD9F2','#93BFE3']};
 const DRAW={
  spring(g,c){ // 櫻花瓣：前端有小缺口
   g.beginPath();g.moveTo(0,46);g.bezierCurveTo(-40,22,-38,-28,-14,-44);g.quadraticCurveTo(-5,-38,0,-30);g.quadraticCurveTo(5,-38,14,-44);g.bezierCurveTo(38,-28,40,22,0,46);g.fillStyle=c;g.fill();
   g.strokeStyle='rgba(214,104,138,.45)';g.lineWidth=2;g.beginPath();g.moveTo(0,40);g.quadraticCurveTo(-3,10,0,-12);g.stroke()},
  summer(g,c){ // 綠葉：尖橢圓加葉脈
   g.beginPath();g.moveTo(0,-46);g.bezierCurveTo(32,-24,30,20,0,40);g.bezierCurveTo(-30,20,-32,-24,0,-46);g.fillStyle=c;g.fill();
   g.strokeStyle='rgba(40,90,35,.5)';g.lineWidth=2.4;g.lineCap='round';g.beginPath();g.moveTo(0,-38);g.lineTo(0,49);for(const y of [-18,0,18]){g.moveTo(0,y+6);g.lineTo(15,y-7);g.moveTo(0,y+6);g.lineTo(-15,y-7)}g.stroke()},
  autumn(g,c){ // 楓葉：五個尖裂片加葉柄
   const half=[[0,-48],[7,-31],[15,-35],[13,-14],[27,-25],[30,-17],[46,-17],[38,-5],[43,1],[24,14],[27,22],[5,19]];
   g.beginPath();half.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));half.slice(1).reverse().forEach(p=>g.lineTo(-p[0],p[1]));g.closePath();g.fillStyle=c;g.lineJoin='round';g.strokeStyle=c;g.lineWidth=3;g.fill();g.stroke();
   g.strokeStyle='rgba(110,40,15,.45)';g.lineWidth=2.2;g.lineCap='round';g.beginPath();g.moveTo(0,48);g.lineTo(0,-34);g.moveTo(0,16);g.lineTo(32,-12);g.moveTo(0,16);g.lineTo(-32,-12);g.stroke()},
  winter(g,c){ // 雪花：六角分枝（底是白色，所以用淡藍）
   g.strokeStyle=c;g.lineWidth=6;g.lineCap='round';for(let i=0;i<6;i++){g.save();g.rotate(i*Math.PI/3);g.beginPath();g.moveTo(0,0);g.lineTo(0,-44);g.moveTo(0,-26);g.lineTo(12,-37);g.moveTo(0,-26);g.lineTo(-12,-37);g.stroke();g.restore()}}
 };
 const sprites=COLORS[season].map(c=>{const s=document.createElement('canvas');s.width=s.height=96;const g=s.getContext('2d');g.translate(48,48);g.scale(.94,.94);DRAW[season](g,c);return s});

 // 每個季節的飄法：大小、速度、左右擺動、旋轉、透明度
 const STYLE={spring:{size:[10,17],fall:[16,34],sway:[18,42],spin:1.1,alpha:[.5,.85]},summer:{size:[13,21],fall:[16,32],sway:[22,48],spin:.8,alpha:[.4,.7]},autumn:{size:[15,25],fall:[18,38],sway:[26,56],spin:.9,alpha:[.45,.75]},winter:{size:[7,17],fall:[14,34],sway:[8,24],spin:.4,alpha:[.5,.9]}}[season];
 const rnd=(a,b)=>a+Math.random()*(b-a);
 // 只在打開網頁的前十秒飄落，之後一秒半內淡出並停止（分頁切走的時間不算）
 const PLAY=10,FADE=1.5;
 let cv,g,W=0,H=0,parts=[],raf=0,last=0,played=0,done=false;
 function make(anyY){const size=rnd(STYLE.size[0],STYLE.size[1]);return {x:Math.random()*W,y:anyY?Math.random()*H:-size*2,size,v:rnd(STYLE.fall[0],STYLE.fall[1]),sway:rnd(STYLE.sway[0],STYLE.sway[1]),f:rnd(.35,.8),ph:Math.random()*6.28,rot:Math.random()*6.28,spin:rnd(-STYLE.spin,STYLE.spin),flip:rnd(.6,1.4),a:rnd(STYLE.alpha[0],STYLE.alpha[1]),img:sprites[Math.floor(Math.random()*sprites.length)],t:Math.random()*20}}
 function fit(){if(done)return;const r=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=Math.round(W*r);cv.height=Math.round(H*r);g.setTransform(r,0,0,r,0,0);
  // 只飄一點點，不干擾閱讀
  const n=W<=640?2:Math.max(3,Math.min(5,Math.round(W/380)));while(parts.length<n)parts.push(make(true));parts.length=n}
 function frame(now){raf=requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000||0);last=now;played+=dt;g.clearRect(-2,-2,W+4,H+4);
  if(played>=PLAY+FADE){done=true;stop();parts=[];cv.hidden=true;return}
  const fade=played<=PLAY?1:1-(played-PLAY)/FADE;
  for(let i=0;i<parts.length;i++){const p=parts[i];p.t+=dt;p.y+=p.v*dt;p.x+=Math.cos(p.t*p.f+p.ph)*p.sway*dt;p.rot+=p.spin*dt;
   if(p.y>H+p.size*2||p.x<-60||p.x>W+60){parts[i]=make(false);continue}
   g.save();g.globalAlpha=p.a*fade;g.translate(p.x,p.y);g.rotate(p.rot);if(season!=='winter')g.scale(.45+.55*Math.abs(Math.cos(p.t*p.flip)),1);g.drawImage(p.img,-p.size,-p.size,p.size*2,p.size*2);g.restore()}}
 function stop(){cancelAnimationFrame(raf);raf=0}
 function start(){if(raf||done||calm.matches||document.hidden)return;last=performance.now();raf=requestAnimationFrame(frame)}
 function sync(){cv.hidden=done||calm.matches;calm.matches||document.hidden?stop():start()}
 cv=document.createElement('canvas');cv.className='season-fx';cv.dataset.season=season;cv.setAttribute('aria-hidden','true');
 cv.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:5;pointer-events:none';
 document.body.appendChild(cv);g=cv.getContext('2d');fit();
 addEventListener('resize',fit);document.addEventListener('visibilitychange',sync);calm.addEventListener('change',sync);sync();
 window.SeasonFx={season,seasonOf};
})();
