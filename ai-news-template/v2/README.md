# AI-news template v2 (Qhub-inspired)
- Font: Thmanyah (Serif Display Black for headlines, Sans for UI). License forbids redistribution: copy the .otf files into `fonts/` locally (gitignored). Source on user's PC: OneDrive\Desktop\مشاريع أخرى\خطوط كانها شعارات\thmanyah
- Kashida: insert U+0640 (ـ) before the last letter of the key word in line 2, only if the previous letter connects (not ا د ذ ر ز و ء أ إ آ ؤ).
- Palettes: frame.html#A (emerald/mint), #B (violet/lime), #C (ember/amber), #D (navy/cyan).

## Animated sample (page.html)
- Boxless design: 3D floor timeline, glowing bars, floating bubbles, orbiting avatars, orb merge.
- FX: hook slam at frame 0, flash + shockwave rings + particle bursts + camera shake on HITS, whip transitions, animated kashida (tatweel grows 0→4) on the last word of each line, lime marker wipe.
- Headline 84px (user said 108 was too big).
- Render: `node cap.js fr "" B` (750 frames, 30fps), SFX/music from audio library, loudnorm -14.
