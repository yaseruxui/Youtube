import subprocess,json
A='/mnt/project-files/audio-library'
W=f'{A}/mixkit-sfx/whoosh/air-woosh-1489.mp3';CK=f'{A}/mixkit-sfx/click/mouse-click-close-1113.mp3';B=f'{A}/mixkit-sfx/ding/uplifting-bells-notification-938.mp3';M=f'{A}/mixkit-music/technology/cyberpunk-city-140.mp3'
T=43.3
ins=['-i','vo.wav','-i',M,'-i','clips/car.mp4']
fl=[f'[0]adelay=150|150,apad,atrim=0:{T},aformat=channel_layouts=stereo,asplit=2[vo][sc]',f'[1]atrim=0:{T},volume=.16,afade=t=out:st={T-1.3}:d=1.2,aformat=channel_layouts=stereo[mu]','[mu][sc]sidechaincompress=threshold=0.02:ratio=12:attack=20:release=300[md]',
'[2:a]atrim=0:9.2,volume=.07,afade=t=out:st=8.3:d=0.9[car]']
lab=['[vo]','[md]','[car]'];k=3
for t in [9.0,14.8,20.7,27.95,35.7,38.75]:
  ins+=['-i',W];ms=int(t*1000);fl.append(f'[{k}]volume=.09,lowpass=f=5000,adelay={ms}|{ms}[x{k}]');lab.append(f'[x{k}]');k+=1
for t,f,v in [(26.4,CK,.35),(40.1,CK,.35),(41.05,CK,.35),(41.15,B,.18)]:
  ins+=['-i',f];ms=int(t*1000);fl.append(f'[{k}]volume={v},adelay={ms}|{ms}[x{k}]');lab.append(f'[x{k}]');k+=1
fl.append(''.join(lab)+f'amix=inputs={len(lab)}:normalize=0,atrim=0:{T}[out]')
subprocess.run(['ffmpeg','-v','error','-y',*ins,'-filter_complex',';'.join(fl),'-map','[out]','-ar','48000','-ac','2','raw.wav'],check=True)
r=subprocess.run(['ffmpeg','-i','raw.wav','-af','loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json','-f','null','-'],capture_output=True,text=True).stderr
d=json.loads(r[r.rindex('{'):])
f=f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={d['input_i']}:measured_TP={d['input_tp']}:measured_LRA={d['input_lra']}:measured_thresh={d['input_thresh']}:offset={d['target_offset']}:linear=true"
subprocess.run(['ffmpeg','-v','error','-y','-i','raw.wav','-af',f,'-ar','48000','mix.wav'],check=True)
