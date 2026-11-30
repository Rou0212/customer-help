const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),crypto=require('crypto');
const cases=[
  [
    "長期看診如何填寫",
    "holiday-clinic-hours"
  ],
  [
    "醫師有確定報備支援，但為什麼申報錯誤",
    "claim-support-confirmed"
  ],
  [
    "顯示重複申報",
    "claim-duplicate"
  ],
  [
    "沒報備到的話後續怎麼樣處理呢 是要刪掉嗎？",
    "claim-09-support"
  ],
  [
    "線上確認一定要負責醫師的醫師人員卡才讀得出來嗎",
    "claim-online-doctor-card"
  ],
  [
    "我有一個欠卡的病人，我忘了還沒補卡就做了每月申報，可以怎麼辦",
    "claim-missed-copay-card"
  ],
  [
    "請問矚言是可以刪除的嗎 我們要有掛號紀錄 但是不想要一天一筆",
    "registration-instruction"
  ],
  [
    "系統最近一直轉圈",
    "system-loading-slow"
  ],
  [
    "退卡卻說不是當天資料無法退卡",
    "return-card-other-day"
  ],
  [
    "患者同院所同日就診、掛號不同醫師，出現當天不能兩筆02卡號警訊",
    "same-day-two-02"
  ],
  [
    "今天做牙統又做拆線可以掛兩個AB卡號嗎？",
    "same-day-two-ab"
  ],
  [
    "請問健保收據重新印的話不會有補印的文字嗎？",
    "nhi-receipt-reprint"
  ]
];
const extra=[
  [
    "連假門診怎麼登錄",
    "holiday-clinic-hours"
  ],
  [
    "醫師已報備支援但申報檢核未過",
    "claim-support-confirmed"
  ],
  [
    "顯示重複申報",
    "claim-duplicate"
  ],
  [
    "掛號的囑言能刪嗎",
    "registration-instruction"
  ],
  [
    "健保收據可以重印嗎",
    "nhi-receipt-reprint"
  ],
  [
    "不能取兩筆０２卡號",
    "same-day-two-02"
  ],
  [
    "能取兩筆ＡＢ卡號嗎",
    "same-day-two-ab"
  ],
  [
    "乳牙重複申報",
    "od-rate"
  ],
  [
    "抽審上傳40分鐘了還沒好",
    "review-upload-wait"
  ],
  [
    "溝隙封填按取卡後怎麼退卡",
    "sealant-rewrite"
  ]
];
function load(base){
 const ctx=vm.createContext({URL,location:{href:'https://example.test/'},window:{}});
 for(const f of ['manuals.js','functional-index.js','faq.js','assistant.js'])vm.runInContext(fs.readFileSync(base+'/'+f,'utf8'),ctx);
 return {cat:ctx.window.LeyanCat,docs:vm.runInContext('documents',ctx)};
}
function first(cat,q){return cat.rankFaq(q)[0]?.f.id??cat.rank(q)[0]?.d.id??'—'}
const {cat,docs}=load('.');
for(const [q,id] of [...cases,...extra])assert.equal(first(cat,q),id,q);
const d=docs.find(x=>x.id==='holiday-clinic-guide');
assert.equal(crypto.createHash('sha256').update(fs.readFileSync(d.url)).digest('hex'),d.sha256);
if(process.argv[2]){
 const old=load(process.argv[2]).cat;
 for(const [q,id] of cases)console.log([q,first(old,q),id].join('\t'));
}
console.log('PASS clinic workflows: original queries, paraphrases, nearby intents and PDF hash');
