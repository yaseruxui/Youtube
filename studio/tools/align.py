"""Spread script phrases over speech segments found by ffmpeg silencedetect.
Usage: python3 tools/align.py audio.mp3 phrases.txt out.json"""
import re, subprocess, sys, json
audio, phrases_path, out = sys.argv[1:4]
log = subprocess.run(["ffmpeg","-hide_banner","-i",audio,"-af","silencedetect=noise=-35dB:d=0.18","-f","null","-"],capture_output=True,text=True).stderr
dur = float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",audio],capture_output=True,text=True).stdout)
starts=[float(x) for x in re.findall(r"silence_start: ([\d.]+)",log)]
ends=[float(x) for x in re.findall(r"silence_end: ([\d.]+)",log)]
segs=[]; cur=0.0
for s,e in zip(starts,ends):
    if s>cur: segs.append((cur,s))
    cur=e
if dur-cur>0.15: segs.append((cur,dur))
phrases=[l.strip() for l in open(phrases_path) if l.strip()]
assert len(phrases)==len(segs), f"{len(phrases)} phrases vs {len(segs)} speech segments"
def weight(w):
    core=re.sub(r"[^A-Za-z0-9$]","",w)
    v=len(re.findall(r"[aeiouy]+",core.lower())) or 1
    if re.match(r"^\$?\d",core): v=4
    return v+0.3
words=[]
for i,((a,b),p) in enumerate(zip(segs,phrases)):
    toks=p.split(); ws=[weight(t) for t in toks]; tot=sum(ws); t=a
    for tok,w in zip(toks,ws):
        d=(b-a)*w/tot
        words.append({"text":tok,"start":round(t,3),"end":round(t+d,3),"phrase":i}); t+=d
json.dump({"duration":dur,"segments":segs,"words":words},open(out,"w"),indent=1)
print(f"{len(words)} words, {len(segs)} segments, {dur:.2f}s")
