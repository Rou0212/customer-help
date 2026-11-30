// 季節對照（台灣月份）：春 3–5、夏 6–8、秋 9–11、冬 12–2；網頁要載入動畫檔
const fs=require('fs'),assert=require('assert/strict');
const src=fs.readFileSync('season-fx.js','utf8').replace(/\r\n/g,'\n');
new Function(src); // 語法錯誤會在這裡失敗
const seasonOf=new Function('return '+src.match(/const seasonOf=(d=>\{[\s\S]*?\});\n/)[1])();
const want=['winter','winter','spring','spring','spring','summer','summer','summer','autumn','autumn','autumn','winter'];
want.forEach((s,m)=>assert.equal(seasonOf(new Date(2026,m,15)),s,'month '+(m+1)));
assert.equal(seasonOf(new Date(2026,10,30)),'autumn');assert.equal(seasonOf(new Date(2026,11,1)),'winter');
assert.match(src,/PLAY=10/);assert.match(src,/pointer-events:none/);assert.match(src,/prefers-reduced-motion/);
assert.match(fs.readFileSync('index.html','utf8'),/season-fx\.js\?v=/);
console.log('PASS season script syntax, season mapping, non-blocking overlay and reduced-motion guard');
{const k=fs.readFileSync('click-firework.js','utf8');new Function(k);assert.match(k,/pointer-events:none/);assert.match(k,/prefers-reduced-motion/);assert(fs.readFileSync('index.html','utf8').includes('click-firework.js?v='));console.log('PASS click firework syntax and guards')}
