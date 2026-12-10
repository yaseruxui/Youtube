const FPS=30, T=25;
const $=id=>document.getElementById(id);
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const eo=t=>1-Math.pow(1-cl(t),3);
const sp=t=>{t=cl(t);const c1=1.70158,c3=c1+1;return 1+c3*Math.pow(t-1,3)+c1*Math.pow(t-1,2)};
function words(el,txt){const g=el.classList.contains('grad');if(g)el.classList.remove('grad');el.innerHTML=txt.split(' ').map(w=>'<span class="w'+(g?' grad':'')+'">'+w+'</span>').join(' ');return [...el.children];}
function revealWords(ws,t,t0,gap=.12,d=.45){ws.forEach((w,i)=>{const p=eo((t-t0-i*gap)/d);w.style.opacity=p;w.style.transform='translateY('+(40*(1-p))+'px)';w.style.filter='blur('+(12*(1-p))+'px)';});}
function scene(id,t,a,b){const el=$(id);const p=Math.min(eo((t-a)/.35),eo((b-t)/.3));el.style.opacity=cl(p);el.style.transform='scale('+(0.96+0.04*p)+')';el.style.filter='blur('+(10*(1-p))+'px)';return t>=a-.1&&t<=b+.1;}
const W1=words($('s1a'),'صار فيك تعمل فيديو كامل'), W1b=words($('s1b'),'بدون CapCut؟');
const W2=words($('s2a'),'ElevenLabs ضافت محرر فيديو جوّا Flows');
const W3=words($('s3a'),'وكيل بيعمل المونتاج من كلامك');
const W4=words($('s4a'),'نفس صوت الشخصية بكل المشاهد');
const W5=words($('s5a'),'بمكان واحد.');
$('s2l').innerHTML='<span class="num">1</span>تايملاين كامل: فيديو + صوت + نص';
$('s3l').innerHTML='<span class="num">2</span>اكتب شو بدك… وهو بيقص ويرتّب';
$('s4l').innerHTML='<span class="num">3</span>Voice Design: صوت ثابت للشخصية';
$('s5l').innerHTML='تابع، كل أداة AI جديدة بتوصلك أول بأول';
const cols=[['#7c5cff','#5b8cff','#a970ff'],['#00c8ff'],['#ff7ad9','#ffb86b']];
function buildTL(host){host.innerHTML='';const rows=[[[0,.34],[.36,.62],[.64,1]],[[0,1]],[[.05,.3],[.55,.85]]];
 rows.forEach((r,ri)=>{r.forEach((c,ci)=>{const d=document.createElement('div');d.className='clip';d.style.top=(ri*76)+'px';d.style.height='62px';d.style.left=(c[0]*100)+'%';d.style.width=((c[1]-c[0])*100-1)+'%';
  d.style.background= ri==1?'repeating-linear-gradient(90deg,rgba(0,200,255,.55) 0 6px,rgba(0,200,255,.15) 6px 12px)':cols[ri][ci%cols[ri].length];d.dataset.r=ri;d.dataset.c=ci;host.appendChild(d);});});
 const ph=document.createElement('div');ph.style.cssText='position:absolute;top:-14px;width:5px;height:240px;background:#fff;border-radius:4px;box-shadow:0 0 18px #fff';ph.className='ph';host.appendChild(ph);}
buildTL($('tl'));buildTL($('tl2'));
['#7c5cff','#ff7ad9','#00c8ff'].forEach(c=>{const d=document.createElement('div');d.style.cssText='width:190px;height:190px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffffff55,transparent 60%),'+c+';box-shadow:0 0 60px '+c+'88;border:3px solid #ffffff44';d.className='ch';$('chars').appendChild(d);});
['صوت','فيديو','مونتاج'].forEach(s=>{const d=document.createElement('div');d.className='glass';d.style.position='relative';d.style.padding='18px 40px';d.style.fontWeight='700';d.style.fontSize='54px';d.style.borderRadius='30px';d.textContent=s;$('chips').appendChild(d);});
const typedTxt='قص أول ٣ ثواني، وحط موسيقى هادية تحت الصوت';
window.render=function(f){const t=f/FPS;
 $('o1').style.transform='translate('+(-200+120*Math.sin(t*.4))+'px,'+(200+80*Math.cos(t*.3))+'px)';
 $('o2').style.transform='translate('+(500+100*Math.cos(t*.35))+'px,'+(900+120*Math.sin(t*.25))+'px)';
 $('o3').style.transform='translate('+(300+140*Math.sin(t*.3+1))+'px,'+(1400+90*Math.cos(t*.4))+'px)';
 $('gridl').style.transform='translateY('+((t*18)%90)+'px)';
 $('progf').style.width=(t/T*100)+'%';
 $('top').style.opacity=eo(t/.4);
 if(scene('s1',t,0,4.4)){revealWords(W1,t,.05,.1);revealWords(W1b,t,.75,.15,.5);const p=sp((t-1.3)/.7);$('s1card').style.opacity=cl(p);$('s1card').style.transform='translateY('+(80*(1-p))+'px) rotate('+(-3+2*Math.sin(t*1.5))+'deg)';}
 if(scene('s2',t,4.4,9.2)){const lt=t-4.4;revealWords(W2,lt,0,.1);const p=sp((lt-.5)/.7);$('win').style.opacity=cl(p);$('win').style.transform='translateY('+(120*(1-p))+'px) perspective(1600px) rotateX('+(12*(1-p)+2)+'deg)';
  [...$('tl').querySelectorAll('.clip')].forEach((c,i)=>{const q=eo((lt-1-i*.12)/.4);c.style.opacity=q;c.style.transform='scaleX('+q+')';c.style.transformOrigin='left';});
  $('tl').querySelector('.ph').style.left=(cl((lt-1.8)/3)*100)+'%';$('prevshine').style.left=(-50+((lt*60)%200))+'%';
  const lq=eo((lt-1.6)/.5);$('s2l').style.opacity=lq;$('s2l').style.transform='translateY('+(30*(1-lq))+'px)';}
 if(scene('s3',t,9.2,14.2)){const lt=t-9.2;revealWords(W3,lt,0,.1);const n=Math.floor(cl((lt-.7)/1.8)*typedTxt.length);$('typed').innerHTML=typedTxt.slice(0,n)+(lt%0.6<0.3?'<span style="color:#7cf7ff">|</span>':'');
  const mv=eo((lt-2.8)/.8);[...$('tl2').querySelectorAll('.clip')].forEach((c,i)=>{c.style.opacity=eo((lt-.3-i*.08)/.4);const r=+c.dataset.r,ci=+c.dataset.c;let dx=0;if(r==0&&ci==0)c.style.width=(34-10*mv-1)+'%';if(r==0&&ci>0)dx=-10*mv;c.style.transform='translateX('+(dx*7.8)+'px)';
   if(r==2&&ci==1){c.style.background='linear-gradient(90deg,#ffb86b,#ff7ad9)';c.style.boxShadow='0 0 '+(40*mv)+'px #ff7ad9';}});
  $('tl2').querySelector('.ph').style.left=(cl((lt-1)/3.5)*100)+'%';const lq=eo((lt-3.2)/.5);$('s3l').style.opacity=lq;}
 if(scene('s4',t,14.2,19.2)){const lt=t-14.2;revealWords(W4,lt,0,.1);[...document.querySelectorAll('.ch')].forEach((c,i)=>{const q=sp((lt-.5-i*.18)/.6);c.style.opacity=cl(q);c.style.transform='scale('+(0.6+0.4*q)+') translateY('+(8*Math.sin(t*3+i))+'px)';});
  const cv=$('wave'),g=cv.getContext('2d');g.clearRect(0,0,900,200);const a=eo((lt-1)/.6);const grd=g.createLinearGradient(0,0,900,0);grd.addColorStop(0,'#7cf7ff');grd.addColorStop(.5,'#a970ff');grd.addColorStop(1,'#ff7ad9');g.fillStyle=grd;
  for(let i=0;i<60;i++){const x=i*15+4;const h=a*(20+70*Math.abs(Math.sin(i*.55+lt*5)*Math.cos(i*.23-lt*2)));g.beginPath();g.roundRect(x,100-h,9,2*h,5);g.fill();}
  const lq=eo((lt-1.6)/.5);$('s4l').style.opacity=lq;}
 if(scene('s5',t,19.2,25.2)){const lt=t-19.2;[...$('chips').children].forEach((c,i)=>{const q=sp((lt-i*.25)/.55);c.style.opacity=cl(q);c.style.transform='translateY('+(60*(1-q))+'px)';});revealWords(W5,lt,1.1,.15,.55);const lq=eo((lt-2.2)/.5);$('s5l').style.opacity=lq;}
 return true;};
window.ready=()=>document.fonts.ready.then(()=>true);
