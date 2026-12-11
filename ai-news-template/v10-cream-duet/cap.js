const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']});const pg=await b.newPage({viewport:{width:1080,height:1920}});
await pg.goto('file:///tmp/v10/v10.html');await pg.evaluate(()=>window.ready());await pg.waitForTimeout(400);
const out=process.argv[2];fs.mkdirSync(out,{recursive:true});const list=(process.argv[3]||'').split(',').filter(Boolean).map(Number);
const s=+(process.argv[4]||0),e=+(process.argv[5]||1272);
const frames=list.length?list:[...Array(e-s).keys()].map(x=>x+s);
for(const i of frames){await pg.evaluate(f=>render(f),i);await pg.screenshot({path:`${out}/${String(i).padStart(4,'0')}.jpg`,type:'jpeg',quality:92});}
await b.close();})();
