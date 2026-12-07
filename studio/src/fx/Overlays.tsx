import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { noise2D } from "@remotion/noise";
import { GOLD, clamp } from "../theme";

/** Animated film grain (new seed every 2 frames). */
export const FilmGrain: React.FC<{ opacity?: number }> = ({ opacity = 0.11 }) => {
  const f = useCurrentFrame();
  const seed = Math.floor(f / 2) % 97;
  return (
    <AbsoluteFill style={{ mixBlendMode: "overlay", opacity, pointerEvents: "none" }}>
      <svg width="100%" height="100%">
        <filter id={`g${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={seed} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#g${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};

export const Vignette: React.FC<{ strength?: number }> = ({ strength = 0.75 }) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(ellipse 75% 60% at 50% 45%, rgba(0,0,0,0) 45%, rgba(0,0,0,${strength}) 100%)`,
      pointerEvents: "none",
    }}
  />
);

/** Top/bottom dark gradients so captions and UI stay readable. */
export const ReadabilityGradients: React.FC = () => (
  <AbsoluteFill
    style={{
      background:
        "linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 18%, rgba(0,0,0,0) 52%, rgba(0,0,0,0.72) 78%, rgba(0,0,0,0.85) 100%)",
    }}
  />
);

/** Drifting warm light leak, intensity 0..1 */
export const LightLeak: React.FC<{ intensity: number; hue?: "gold" | "red" }> = ({ intensity, hue = "gold" }) => {
  const f = useCurrentFrame();
  if (intensity <= 0.001) return null;
  const x = 50 + 40 * noise2D("lx", f / 90, 0);
  const y = 30 + 35 * noise2D("ly", 0, f / 110);
  const c1 = hue === "gold" ? "255,170,60" : "255,60,40";
  const c2 = hue === "gold" ? "255,90,30" : "160,10,40";
  return (
    <AbsoluteFill
      style={{
        mixBlendMode: "screen",
        opacity: intensity,
        background: `radial-gradient(circle at ${x}% ${y}%, rgba(${c1},0.85) 0%, rgba(${c2},0.35) 25%, rgba(0,0,0,0) 55%),
                     radial-gradient(circle at ${100 - x}% ${100 - y}%, rgba(${c2},0.45) 0%, rgba(0,0,0,0) 40%)`,
      }}
    />
  );
};

/** Full-frame flash that decays from `at` seconds. */
export const Flash: React.FC<{ at: number; color?: string; dur?: number; peak?: number }> = ({
  at, color = "#FFF6DC", dur = 0.35, peak = 0.9,
}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const o = interpolate(t, [at - 0.04, at, at + dur], [0, peak, 0], clamp);
  if (o <= 0) return null;
  return <AbsoluteFill style={{ background: color, opacity: o, mixBlendMode: "screen" }} />;
};

/** Floating gold dust particles. */
export const Dust: React.FC<{ count?: number; opacity?: number }> = ({ count = 26, opacity = 0.55 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity }}>
      {Array.from({ length: count }).map((_, i) => {
        const sx = (i * 397) % 1080;
        const speed = 0.6 + ((i * 13) % 10) / 10;
        const y = 1920 - ((f * speed * 2.2 + i * 211) % 2100);
        const x = sx + 40 * noise2D("d" + i, f / 120, i);
        const s = 2 + ((i * 7) % 5);
        return (
          <div key={i} style={{
            position: "absolute", left: x, top: y, width: s, height: s, borderRadius: s,
            background: GOLD, boxShadow: `0 0 ${s * 4}px ${GOLD}`, opacity: 0.4 + 0.6 * Math.abs(noise2D("o" + i, f / 30, 0)),
          }} />
        );
      })}
    </AbsoluteFill>
  );
};
