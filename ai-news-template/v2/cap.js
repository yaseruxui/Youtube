const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']});const pg=await b.newPage({viewport:{width:1080,height:1920}});
await pg.goto('file://"+require("path").resolve(__dirname,"page.html")+"#'+(process.argv[4]||'B'));await pg.evaluate(()=>window.ready());await pg.waitForTimeout(500);
const out=process.argv[2];fs.mkdirSync(out,{recursive:true});const list=(process.argv[3]||'').split(',').filter(Boolean).map(Number);
const frames=list.length?list:[...Array(750).keys()];
for(const i of frames){await pg.evaluate(f=>render(f),i);await pg.screenshot({path:`${out}/${String(i).padStart(4,'0')}.jpg`,type:'jpeg',quality:92});}
await b.close();})();
