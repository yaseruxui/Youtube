const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']});const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('file:///tmp/v10/v10.html');await p.evaluate(()=>window.ready());await p.evaluate(()=>render(125));
await p.evaluate(()=>{document.querySelector('.prog').style.display='none';const s1=document.getElementById('s1');s1.style.transform='';s1.style.filter='';
['rg1','rg2'].forEach(id=>document.getElementById(id).style.opacity=.6);
const hl=s1.querySelector('.hl');hl.style.fontSize='124px';});
await p.waitForTimeout(500);await p.screenshot({path:'/tmp/v10/cover.png'});await b.close()})();
