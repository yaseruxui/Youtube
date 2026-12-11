const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']});const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('file:///tmp/v9/v9.html');await p.evaluate(()=>window.ready());await p.evaluate(()=>render(150));await p.waitForTimeout(300);
await p.evaluate(()=>{document.querySelector('.prog').style.display='none';
const s1=document.getElementById('s1');document.getElementById('hA').style.display='none';s1.style.transform='';s1.style.filter='';s1.style.opacity=1;document.getElementById('s2').style.display='none';
const hl=document.querySelector('#hB .hl');hl.style.fontSize='128px';hl.innerHTML='<span class="ln"><span>5 فيديوهات AI</span></span><span class="ln"><span class="a">مجانا كل يـــوم!</span></span>';
hl.parentElement.style.top='1230px';document.querySelector('#hB .kick').innerHTML='<i></i>Google Flow · Veo<i></i>';
const v=document.getElementById('v1');v.src='fr/car/0110.jpg';v.style.transform='translateY(-330px) scale(1.08)';const z=document.getElementById('zero');z.style.transform='rotate(-6deg) scale(1.15)';z.style.opacity=1;
['rg1','rg2'].forEach(id=>{document.getElementById(id).style.opacity=.6});});
await p.waitForTimeout(900);await p.screenshot({path:'/tmp/v9/cover.png'});await b.close()})();
