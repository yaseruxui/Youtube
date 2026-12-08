import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";
import { GOLD, RED, clamp } from "../theme";

export type Word = { text: string; start: number; end: number; phrase: number };
type Chunk = { words: Word[]; start: number; end: number };

const RED_WORDS = /^(bankruptcy|laughed|fall|filed|one|left|bankrupt)/i;
const GOLD_WORDS = /^(\$|netflix|billions|millions|thousands|2000|2010|streaming|hundreds|ascendfall|empire|rises)/i;

export const buildChunks = (words: Word[], maxWords = 3): Chunk[] => {
  const chunks: Chunk[] = [];
  let cur: Word[] = [];
  const flush = () => { if (cur.length) chunks.push({ words: cur, start: cur[0].start, end: cur[cur.length - 1].end }); cur = []; };
  words.forEach((w, i) => {
    if (cur.length && (cur[0].phrase !== w.phrase || cur.length >= maxWords)) flush();
    cur.push(w);
    if (/[,.?!…]$/.test(w.text) && words[i + 1]?.phrase === w.phrase && cur.length >= 2) flush();
  });
  flush();
  return chunks;
};

export const Captions: React.FC<{ words: Word[]; hidePhrases: number[]; y?: number; red?: RegExp; gold?: RegExp }> = ({ words, hidePhrases, y = 1270, red = RED_WORDS, gold = GOLD_WORDS }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const chunks = React.useMemo(() => buildChunks(words.filter((w) => !hidePhrases.includes(w.phrase))), [words, hidePhrases]);
  const idx = chunks.findIndex((c, i) => t >= c.start - 0.05 && t < Math.min(chunks[i + 1]?.start ?? 1e9, c.end + 0.45));
  if (idx < 0) return null;
  const c = chunks[idx];
  const local = f - Math.round((c.start - 0.05) * fps);
  const pop = spring({ frame: local, fps, config: { damping: 14, stiffness: 220, mass: 0.6 } });
  const out = interpolate(t, [c.end + 0.3, c.end + 0.45], [1, 0], clamp);

  return (
    <AbsoluteFill style={{ alignItems: "center", pointerEvents: "none" }}>
      <div style={{
        position: "absolute", top: y, width: 960, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "6px 34px",
        transform: `scale(${0.7 + 0.3 * pop}) translateY(${(1 - pop) * 40}px)`, opacity: out,
      }}>
        {c.words.map((w, i) => {
          const active = t >= w.start - 0.03;
          const clean = w.text.replace(/["“”]/g, "");
          const isRed = red.test(clean.replace(/^\W+/, ""));
          const isGold = gold.test(clean.replace(/^["“]/, ""));
          const wp = spring({ frame: f - Math.round(w.start * fps), fps, config: { damping: 12, stiffness: 260 } });
          const color = !active ? "rgba(255,255,255,0.55)" : isRed ? RED : isGold ? GOLD : "#FFFFFF";
          return (
            <span key={i} style={{
              fontFamily: "Anton", fontSize: 104, lineHeight: 1.08, textTransform: "uppercase", letterSpacing: 1.5,
              color, display: "inline-block",
              transform: `scale(${active ? 1 + 0.12 * Math.max(0, 1 - wp) + 0.04 : 1})`,
              WebkitTextStroke: "3px rgba(0,0,0,0.85)",
              textShadow: `0 6px 0 rgba(0,0,0,0.65), 0 0 28px ${isRed && active ? "rgba(224,49,43,0.55)" : isGold && active ? "rgba(242,193,78,0.5)" : "rgba(0,0,0,0.6)"}`,
            }}>{clean}</span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
