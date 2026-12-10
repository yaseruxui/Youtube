const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']});const pg=await b.newPage({viewport:{width:1080,height:1920}});
await pg.goto('file:///tmp/news/page.html');await pg.evaluate(()=>window.ready());await pg.waitForTimeout(500);
const out=process.argv[2]||'fr';fs.mkdirSync(out,{recursive:true});const list=(process.argv[3]||'').split(',').filter(Boolean).map(Number);const N=750;
const frames=list.length?list:[...Array(N).keys()];
for(const i of frames){await pg.evaluate(f=>render(f),i);await pg.screenshot({path:`${out}/${String(i).padStart(4,'0')}.jpg`,type:'jpeg',quality:92});}
await b.close();})();
