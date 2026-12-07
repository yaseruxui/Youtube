#!/usr/bin/env bash
# Synthesizes royalty-free sound design (no samples) into public/audio/sfx
set -e; O=public/audio/sfx; R=48000
ffmpeg -y -v error -f lavfi -i "anoisesrc=color=pink:d=0.9:r=$R:a=0.9" -af "bandpass=f=1800:w=1.4,volume='sin(PI*t/0.9)^3':eval=frame,afade=in:d=0.05,afade=out:st=0.6:d=0.3,aecho=0.6:0.4:40:0.3,volume=2.2" $O/whoosh.wav
ffmpeg -y -v error -f lavfi -i "aevalsrc='0.9*sin(2*PI*(70*t-22*t*t))*exp(-3.2*t)+0.25*(random(0)-0.5)*exp(-28*t)':d=1.6:s=$R" -af "lowpass=f=900,volume=1.6" $O/impact.wav
ffmpeg -y -v error -f lavfi -i "aevalsrc='0.35*sin(2*PI*(120*t+180*t*t))*(t/1.8)^2+0.2*(random(0)-0.5)*(t/1.8)^3':d=1.8:s=$R" -af "highpass=f=90,afade=out:st=1.7:d=0.1" $O/riser.wav
ffmpeg -y -v error -f lavfi -i "aevalsrc='(0.22*sin(2*PI*55*t)+0.14*sin(2*PI*82.4*t)+0.09*sin(2*PI*110*t)+0.05*sin(2*PI*164.8*t+sin(2*PI*0.2*t)))*(0.75+0.25*sin(2*PI*0.12*t))':d=62:s=$R" -af "lowpass=f=600,afade=in:d=2,afade=out:st=58:d=4" $O/drone.wav
ffmpeg -y -v error -f lavfi -i "aevalsrc='0.8*sin(2*PI*48*t)*exp(-9*t)+0.5*sin(2*PI*48*(t-0.18))*exp(-11*(t-0.18))*gte(t,0.18)':d=0.8:s=$R" -af "lowpass=f=200" $O/heartbeat.wav
ffmpeg -y -v error -f lavfi -i "aevalsrc='0.5*(random(0)-0.5)*exp(-60*t)+0.4*sin(2*PI*2400*t)*exp(-40*t)':d=0.25:s=$R" -af "highpass=f=1500" $O/click.wav
ffmpeg -y -v error -f lavfi -i "aevalsrc='0.6*(random(0)-0.5)*(0.5+0.5*sin(2*PI*60*t))*exp(-4*t)':d=0.5:s=$R" -af "bandpass=f=3000:w=1,volume=1.4" $O/glitch.wav
echo done; ls -la $O
