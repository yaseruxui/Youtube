# Ascendfall Studio

Video pipeline for the **Ascendfall** YouTube channel (company rise-and-fall stories).
Built with [Remotion](https://remotion.dev) (React → MP4).

## Layout
- `studio/src/short01/` – Short #1 (Blockbuster vs Netflix): scene plan, beats, sound design
- `studio/src/fx/` – reusable effects: Ken Burns scene stack with whip / punch / glitch / flash / dissolve transitions, word-synced kinetic captions, callouts (counters, stamps, charts, pins), end card, film grain, light leaks
- `studio/tools/align.py` – syncs script phrases to the voiceover using silence detection
- `studio/tools/sfx.sh` – synthesizes royalty-free whooshes, impacts, riser and drone with ffmpeg

## Make a new Short
1. Put the voiceover in `studio/public/audio/`, scene images (1080×1920 jpg) in `studio/public/scenes/`
2. Write one phrase per spoken chunk in `src/data/<name>-phrases.txt`, then
   `python3 tools/align.py public/audio/<vo>.mp3 src/data/<name>-phrases.txt src/data/<name>-words.json`
3. Copy `src/short01` as a template, change the scene plan and beats
4. `npm i` then `npx remotion render src/index.ts Short01 out/video.mp4`
   (add `--browser-executable <chrome-headless-shell>` if Remotion can't download Chrome)
5. Normalize loudness for YouTube: `ffmpeg -i out/video.mp4 -c:v copy -af loudnorm=I=-14:TP=-1 final.mp4`
