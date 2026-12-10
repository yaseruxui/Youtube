import sys,re,math
sys.path.insert(0,'/home/user/tools')
from txt2svg import shape
TD='/home/user/fonts/thmanyahserifdisplay-Black.otf'
TS='/home/user/fonts/thmanyahsans-Bold.otf'
TSM='/home/user/fonts/thmanyahsans-Medium.otf'
B=open('/tmp/logo/b.txt').read()
LIME='#c8ff3d'
def bbox(d):
    xs=[];ys=[];cx=cy=0
    for c,a in re.findall(r'([MLHVCQZ])([^MLHVCQZ]*)',d):
        n=list(map(float,re.findall(r'-?\d+\.?\d*(?:e-?\d+)?',a)))
        if c=='H': cx=n[-1];xs.append(cx);ys.append(cy)
        elif c=='V': cy=n[-1];xs.append(cx);ys.append(cy)
        elif c=='Z': pass
        else:
            xs+=n[0::2];ys+=n[1::2];cx,cy=n[-2],n[-1]
    return min(xs),min(ys),max(xs),max(ys)
def seg(cx,cy,r,y0,y1):
    # circle region between y0<y1 (svg y down)
    y0=max(y0,cy-r);y1=min(y1,cy+r)
    pts=[]
    N=24
    for i in range(N+1):
        y=y0+(y1-y0)*i/N; x=math.sqrt(max(r*r-(y-cy)**2,0)); pts.append((cx+x,y))
    for i in range(N,-1,-1):
        y=y0+(y1-y0)*i/N; x=math.sqrt(max(r*r-(y-cy)**2,0)); pts.append((cx-x,y))
    return 'M'+'L'.join(f'{x:.2f} {y:.2f}' for x,y in pts)+'Z'
def sun(cx,cy,r,floor,fill):
    # solid top, then stripes with growing gaps toward floor (retro sunrise)
    top=cy-r; parts=[]
    cut=top+(floor-top)*0.52
    parts.append(seg(cx,cy,r,top,cut))
    y=cut; gap=r*0.035; band=r*0.11
    while y<floor:
        y+=gap; parts.append(seg(cx,cy,r,y,min(y+band,floor+40))); y+=band; gap*=1.45; band*=0.8
    return f'<path d="{" ".join(parts)}" fill="{fill}"/>'
x0,y0,x1,y1=bbox(B)
print('b bbox',x0,y0,x1,y1)
SUN=dict(cx=205,cy=-86,r=136,floor=-60)
def markgroup(glyph=LIME,sunfill='url(#sg)',glow=True):
    g=''
    if glow: g+=f'<circle cx="205" cy="-120" r="230" fill="{LIME}" opacity=".18" filter="url(#bl)"/>'
    g+=sun(**SUN,fill=sunfill)
    g+=f'<path d="{B}" fill="{glyph}"/>'
    return g
DEFS=f'''<defs><radialGradient id="bgg" cx="50%" cy="35%" r="75%"><stop offset="0" stop-color="#4b179c"/><stop offset=".6" stop-color="#1c0947"/><stop offset="1" stop-color="#0b0420"/></radialGradient>
<linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#eaff9e"/></linearGradient>
<filter id="bl" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="50"/></filter></defs>'''
cx,cy=(x0+x1)/2,(y0+y1)/2
def mark_svg(S=800,glyph=LIME,bg='url(#bgg)',sunfill='url(#sg)',glow=True,circle=False):
    sc=S*0.60/(y1-y0)
    clip=f'<clipPath id="c"><circle cx="{S/2}" cy="{S/2}" r="{S/2}"/></clipPath>' if circle else ''
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="{S}" height="{S}" viewBox="0 0 {S} {S}">{DEFS}{clip}<g {'clip-path="url(#c)"' if circle else ''}><rect width="{S}" height="{S}" fill="{bg}"/>
<g transform="translate({S/2},{S/2+S*0.01}) scale({sc:.4f}) translate({-cx},{-cy})">{markgroup(glyph,sunfill,glow)}</g></g></svg>'''
open('/tmp/logo2/mark.svg','w').write(mark_svg())
open('/tmp/logo2/mark-circle.svg','w').write(mark_svg(circle=True))
open('/tmp/logo2/mark-lime.svg','w').write(mark_svg(glyph='#0b0420',bg=LIME,sunfill='#ffffff',glow=False))
open('/tmp/logo2/mark-mono.svg','w').write(mark_svg(glyph='#ffffff',bg='#0b0420',sunfill=LIME,glow=False))
# ---- banner
W,H=2560,1440
wd,ww,_,_=shape(TD,'بكــــــــرة',215); wb=bbox(wd)
t1,t1w,_,_=shape(TS,'أول بأول',50)
t2,t2w,_,_=shape(TSM,'أخبار الذكاء الاصطناعي بالعربي',50)
msc=262/(y1-y0); mw=(x1-x0)*msc
gap=70; wordw=wb[2]-wb[0]
total=mw+gap+wordw
right=W/2+total/2
mx=right-mw; # mark left x
wx=mx-gap-wordw
HZ=885
g=[f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">',
DEFS.replace('</defs>',f'''<linearGradient id="bk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b0420"/><stop offset=".62" stop-color="#1d0a4a"/><stop offset=".70" stop-color="#3a127a"/><stop offset="1" stop-color="#0b0420"/></linearGradient>
<linearGradient id="fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{LIME}" stop-opacity=".55"/><stop offset="1" stop-color="{LIME}" stop-opacity="0"/></linearGradient>
<linearGradient id="hz" x1="0" x2="1"><stop offset="0" stop-color="{LIME}" stop-opacity="0"/><stop offset=".5" stop-color="{LIME}"/><stop offset="1" stop-color="{LIME}" stop-opacity="0"/></linearGradient>
<linearGradient id="bs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a3ff0" stop-opacity=".32"/><stop offset="1" stop-color="#7a3ff0" stop-opacity=".04"/></linearGradient>
<radialGradient id="hg" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#8a4dff" stop-opacity=".55"/><stop offset="1" stop-color="#8a4dff" stop-opacity="0"/></radialGradient></defs>'''),
f'<rect width="{W}" height="{H}" fill="url(#bk)"/>']
# stars
import random;random.seed(7)
for i in range(140):
    x=random.uniform(0,W);y=random.uniform(0,HZ-60);r=random.choice([1.2,1.6,2.2,3])
    g.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{r}" fill="#fff" opacity="{random.uniform(.15,.6):.2f}"/>')
g.append(f'<ellipse cx="{W/2}" cy="{HZ}" rx="1400" ry="420" fill="url(#hg)"/>')
# giant background sun on horizon
g.append(sun(W/2,HZ+40,560,HZ,'url(#bs)'))
# floor perspective grid
fl=[]
for i in range(-30,31):
    xb=W/2+i*260; fl.append(f'M{W/2+i*26:.0f} {HZ}L{xb:.0f} {H}')
y=HZ;step=6
while y<H:
    fl.append(f'M0 {y:.1f}H{W}'); y+=step; step*=1.32
g.append(f'<rect x="0" y="{HZ}" width="{W}" height="{H-HZ}" fill="#0b0420"/>')
g.append(f'<path d="{" ".join(fl)}" stroke="url(#fl)" stroke-width="1.8" fill="none"/>')
g.append(f'<rect x="0" y="{HZ-2}" width="{W}" height="4" fill="url(#hz)"/>')
# lockup (vertical center of safe area 508..931 => 720)
base=698
g.append(f'<g transform="translate({mx},{base-262*0.64}) scale({msc:.4f}) translate({-x0},{-y0})">{markgroup()}</g>')
g.append(f'<path transform="translate({wx-wb[0]:.1f},{base})" d="{wd}" fill="#ffffff"/>')
ty=base+112; tr=wx+wordw
g.append(f'<path transform="translate({tr-t1w:.1f},{ty})" d="{t1}" fill="{LIME}"/>')
g.append(f'<path transform="translate({tr-t1w-30-t2w:.1f},{ty})" d="{t2}" fill="#ffffff" fill-opacity=".8"/>')
g.append('</svg>')
open('/tmp/logo2/banner.svg','w').write('\n'.join(g))
print('word bbox',wb,'tag',t1w+30+t2w,'total',total)
print('mx',round(mx,1),'wx',round(wx-wb[0],1),'msc',round(msc,4),'mty',base-262*0.64,'t1x',round(tr-t1w,1),'t2x',round(tr-t1w-30-t2w,1),'ty',ty,'base',base)
