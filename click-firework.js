// 點擊特效：煙火（參考 2027 年度計畫簡報的點擊動畫：彩色小方塊往四周炸開、邊轉邊縮小微微下墜，再加上放射光線與內圈小光點）
// 只是裝飾：不攔截點擊；開了「減少動態效果」就不播放，播完就清掉。
(function(){
 const calm=matchMedia('(prefers-reduced-motion: reduce)'),COLORS=['#1F3A5F','#3A5950','#F2C14E','#2AABEE','#9FE0B8','#E07A5F'],LIGHT=['#F2C14E','#2AABEE','#9FE0B8','#E07A5F'],MAX=160; // 連點時畫面上最多的碎片數
 let box=null;
 function layer(){if(!box){box=document.createElement('div');box.className='click-firework';box.setAttribute('aria-hidden','true');box.style.cssText='position:fixed;inset:0;z-index:10000;pointer-events:none;overflow:hidden;contain:strict';document.body.appendChild(box)}return box}
 function bit(x,y,css,frames,opt){const p=document.createElement('i');p.style.cssText='position:absolute;left:'+x+'px;top:'+y+'px;'+css;box.appendChild(p);p.animate(frames,Object.assign({fill:'both'},opt)).onfinish=()=>p.remove()}
 function burst(x,y){if(calm.matches||!Element.prototype.animate)return;layer();if(box.childElementCount>MAX)return;
  // 外圈：彩色小方塊
  const n=14,reach=90;for(let k=0;k<n;k++){const a=Math.PI*2*k/n+Math.random()*.5,r=reach*(.5+Math.random()*.7);
   bit(x,y,'width:10px;height:10px;border-radius:3px;background:'+COLORS[k%COLORS.length],[{transform:'translate(-50%,-50%) scale(1) rotate(0deg)',opacity:1},{transform:'translate(calc(-50% + '+Math.cos(a)*r+'px),calc(-50% + '+(Math.sin(a)*r+30)+'px)) scale(.3) rotate('+360*Math.random()+'deg)',opacity:0}],{duration:700+Math.random()*400,easing:'cubic-bezier(.2,.7,.3,1)'})}
  // 放射光線：從中心射出、越來越短
  const m=12,off=Math.random()*30;for(let k=0;k<m;k++){const deg=360*k/m+off,far=46+Math.random()*26;
   bit(x,y,'width:18px;height:3px;margin:-1.5px 0 0;border-radius:2px;transform-origin:0 50%;background:'+LIGHT[k%LIGHT.length],[{transform:'rotate('+deg+'deg) translateX(4px) scaleX(.2)',opacity:1},{transform:'rotate('+deg+'deg) translateX('+far*.6+'px) scaleX(1)',opacity:1,offset:.45},{transform:'rotate('+deg+'deg) translateX('+far+'px) scaleX(.1)',opacity:0}],{duration:520,easing:'cubic-bezier(.15,.7,.3,1)'})}
  // 內圈：小圓點，晚一點點散開
  const q=10;for(let k=0;k<q;k++){const a=Math.PI*2*k/q+Math.random()*.4,r=26+Math.random()*20;
   bit(x,y,'width:6px;height:6px;border-radius:50%;background:'+LIGHT[(k+1)%LIGHT.length],[{transform:'translate(-50%,-50%) scale(0)',opacity:1},{transform:'translate(calc(-50% + '+Math.cos(a)*r+'px),calc(-50% + '+Math.sin(a)*r+'px)) scale(1)',opacity:1,offset:.5},{transform:'translate(calc(-50% + '+Math.cos(a)*r*1.25+'px),calc(-50% + '+(Math.sin(a)*r*1.25+18)+'px)) scale(.2)',opacity:0}],{duration:800,delay:60,easing:'ease-out'})}}
 // 滑鼠左鍵按下就放；手機用點一下（捲動時不會觸發）
 addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button===0)burst(e.clientX,e.clientY)},true);
 addEventListener('click',e=>{if(e.pointerType&&e.pointerType!=='mouse'&&e.detail)burst(e.clientX,e.clientY)},true);
 window.ClickFirework={burst};
})();
