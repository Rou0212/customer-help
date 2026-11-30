const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');const c=vm.createContext({URL,location:{href:'https://example.test/'},window:{}});for(const f of ['manuals.js','functional-index.js','faq.js','assistant.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c);
const data=vm.runInContext('({rows:FUNCTION_INDEX,pages:FUNCTION_SOURCE_PAGES,faqs:FAQS,docs:documents,intents:INTENTS})'.replace(',intents:INTENTS',''),c);assert.equal(data.faqs.length,177);assert.equal(data.rows.length,23);assert.equal(data.pages.length,25);assert.equal(new Set([...data.rows,...data.faqs].map(x=>x.id)).size,200);for(const f of data.rows){if(f.page)assert(f.page>=1&&f.page<=25);assert(!JSON.stringify(f).includes('後四碼'))}for(const q of ['掛號時間可以自己調嗎','修改掛號時間','掛號時間點了沒反應'])assert.equal(c.window.LeyanCat.rankFaq(q)[0].f.id,'registration-time');assert.equal(c.window.LeyanCat.rankFaq('我想新增自費療程')[0].f.page,19);assert(data.rows.filter(x=>x.permission).every(x=>x.steps.join().includes('同群組')));const d=data.docs.find(x=>x.id==='leyizhi-backend');assert.equal(require('crypto').createHash('sha256').update(fs.readFileSync(d.url)).digest('hex'),d.sha256);console.log('PASS 177 FAQs preserved/added, 23 functional topics, 25 source pages, IDs, conditions and PDF hash');
// 套餐：只打「套餐」也要找得到藥品／處置套餐；療程、價格、刪除等手冊沒有的內容不誤導
{const ids=q=>Array.from(c.window.LeyanCat.rankFaq(q).map(x=>x.f.id));
for(const q of ['套餐','新增套餐','怎麼新增套餐','套餐怎麼設定','樂易智套餐'])for(const id of ['ley-drug-package','ley-procedure-package'])assert(ids(q).includes(id),q+' '+id);
for(const q of ['藥品套餐','新增藥品套餐','如何建立藥品套餐'])assert.deepEqual(ids(q),['ley-drug-package'],q);
for(const q of ['處置套餐','新增處置套餐'])assert.deepEqual(ids(q),['ley-procedure-package'],q);
for(const q of ['套餐價格','刪除套餐','療程套餐怎麼買'])assert(!ids(q).some(id=>/-package$/.test(id)),q);
assert.equal(ids('新增藥品')[0],'ley-drug');assert.equal(ids('新增處置')[0],'ley-procedure-add');
for(const f of data.rows)if(f.img)assert(fs.existsSync('images/faq/'+f.img+'.png'),f.id);
console.log('PASS package-set search, exclusions and screenshots')}
