const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']});const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('file:///tmp/v8/v8.html');await p.evaluate(()=>window.ready());await p.evaluate(()=>render(96));
await p.evaluate(()=>{document.querySelector('.prog').style.display='none';document.querySelector('.tag').style.display='none';document.getElementById('ch2').style.display='none';
const s1=document.getElementById('s1');s1.style.transform='';s1.style.filter='';
const hl=s1.querySelector('.hl');hl.style.fontSize='132px';hl.innerHTML='<span class="ln"><span>واتساب سيطرد</span></span><span class="ln"><span class="a">الجميـــع!</span></span>';
hl.parentElement.style.top='1200px';
const pill=document.createElement('div');pill.style.cssText='display:inline-flex;margin-top:34px;gap:14px;align-items:center;padding:16px 34px;border-radius:60px;background:rgba(255,255,255,.12);border:1.5px solid rgba(255,255,255,.3);font:38px TS';pill.innerHTML='بدءًا من <span class="num" style="color:#9bf5c0">14</span> ديسمبر';hl.parentElement.appendChild(pill);
['rg1','rg2'].forEach(id=>{document.getElementById(id).style.opacity=.6});});
await p.waitForTimeout(500);await p.screenshot({path:'/tmp/v8/cover.png'});await b.close()})();
