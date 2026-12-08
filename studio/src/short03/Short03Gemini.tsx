import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { Watermark, ProgressBar } from "../fx/Callouts";
import { FilmGrain } from "../fx/Overlays";
import { clamp } from "../theme";
import { Captions, Word } from "../fx/Captions";
import cap from "../data/short03-gemini-words.json";

export const GEMINI_DURATION = 40.0;

/** Gemini's own cut + native audio, with channel branding and a soft loop back to the first frame. */
export const Short03Gemini: React.FC<{ captions?: boolean }> = ({ captions = false }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps;
  const chip = interpolate(t, [0.2, 0.5, 4.5, 5], [0, 1, 1, 0], clamp);
  const loop = interpolate(t, [GEMINI_DURATION - 0.5, GEMINI_DURATION], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <OffthreadVideo src={staticFile("clips/s03/gemini-full.mp4")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      {loop > 0 && <AbsoluteFill style={{ opacity: loop }}>
        <OffthreadVideo src={staticFile("clips/s03/gemini-full.mp4")} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>}
      <AbsoluteFill style={{ alignItems: "center", opacity: chip }}>
        <div style={{ position: "absolute", top: 240, padding: "12px 30px", borderRadius: 40, background: "rgba(150,16,14,0.85)",
          fontFamily: "Inter", fontWeight: 800, fontSize: 34, letterSpacing: 6, color: "#fff", boxShadow: "0 0 30px rgba(224,49,43,0.5)" }}>
          FED DECISION · WED 2 PM ET
        </div>
      </AbsoluteFill>
      {captions && <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 58%, rgba(0,0,0,0.45) 68%, rgba(0,0,0,0) 80%)" }} />}
      {captions && <Captions words={cap.words as Word[]} hidePhrases={[]}
        red={/^(lost|crashed|37%|third|hike\.)/i} gold={/^(gold|record\.|95%|wednesday,|tomorrow,|flip|fed)/i} />}
      <FilmGrain opacity={0.06} />
      <Watermark until={GEMINI_DURATION} />
      <ProgressBar total={GEMINI_DURATION} />
    </AbsoluteFill>
  );
};
