import re,sys,json,urllib.request,html,time
UA={'User-Agent':'Mozilla/5.0'}
def get(u):
    try: return urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=30).read().decode('utf8','ignore')
    except Exception as e: return ''
kind=sys.argv[1]; tags=sys.argv[2].split(','); pages=int(sys.argv[3])
base='https://mixkit.co/free-sound-effects/' if kind=='sfx' else 'https://mixkit.co/free-stock-music/tag/'
out=[]
for t in tags:
  for p in range(1,pages+1):
    h=get(base+t+'/'+(f'?page={p}' if p>1 else ''))
    if not h: break
    cards=h.split('class="item-grid__item"')[1:]
    n=0
    for c in cards:
      m=re.search(r'preview-url-value="([^"]+\.mp3)"',c) or re.search(r'(https://assets\.mixkit\.co/music/[^"]+\.mp3)',c)
      ti=re.search(r'item-grid-card__title[^>]*>\s*(?:<a[^>]*>)?\s*([^<]+?)\s*<',c)
      d=re.search(r'(\d+:\d\d)\s*</div>',c)
      ar=re.search(r'item-grid-card__description[^>]*>\s*(?:by\s*)?(?:<a[^>]*>)?\s*([^<]+?)\s*<',c)
      if m and ti:
        out.append(dict(tag=t,url=m.group(1),title=html.unescape(ti.group(1)),dur=d.group(1) if d else '',artist=html.unescape(ar.group(1)).strip() if ar else ''));n+=1
    if n==0: break
    time.sleep(.5)
json.dump(out,sys.stdout,ensure_ascii=False,indent=0)
