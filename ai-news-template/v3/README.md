# v3: real footage + overlay (user feedback 2026-12-10: v2 looked "typical AI")
- Background: real stock footage (Mixkit 720p) in top ~1260px, slow pan, 0.6s crossfades, violet grade, film grain (ffmpeg, see build cmd in thread).
- Overlay: transparent PNG frames from ov.html (Playwright omitBackground), masked line reveals, static kashida (no growing animation), lime underline, no shake/flash/particles.
- Composite: ffmpeg overlay; audio = soft swooshes + music, loudnorm -14.
- Clips used: Mixkit 44071, 44069, 43527, 44049, 46635 (Mixkit Free License).
