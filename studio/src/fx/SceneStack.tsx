import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";
import { clamp } from "../theme";

export type Move = "in" | "out" | "left" | "right" | "up" | "down";
export type Trans = "cut" | "whipL" | "whipR" | "punch" | "flash" | "glitch" | "dissolve";
export type Scene = { src: string; start: number; end: number; move: Move; tint?: "gold" | "red" | "blue" | "none"; transIn: Trans; rate?: number; trim?: number; kb?: number };

const TD: Record<Trans, number> = { cut: 0, whipL: 0.22, whipR: 0.22, punch: 0.26, flash: 0.05, glitch: 0.18, dissolve: 0.45 };
const ease = Easing.bezier(0.7, 0, 0.3, 1);

/** Ken Burns transform for a scene at local progress p (0..1). */
const kb = (move: Move, p: number) => {
  const e = Easing.bezier(0.33, 0, 0.67, 1)(p);
  switch (move) {
    case "in": return { s: 1.1 + 0.16 * e, x: 0, y: -20 * e };
    case "out": return { s: 1.3 - 0.17 * e, x: 0, y: 10 * e };
    case "left": return { s: 1.22, x: 60 - 120 * e, y: 0 };
    case "right": return { s: 1.22, x: -60 + 120 * e, y: 0 };
    case "up": return { s: 1.2 + 0.05 * e, x: 0, y: 70 - 140 * e };
    case "down": return { s: 1.2 + 0.05 * e, x: 0, y: -70 + 140 * e };
  }
};

const tintCss = (t?: Scene["tint"]) =>
  t === "gold" ? "linear-gradient(180deg, rgba(255,170,60,0.25), rgba(80,30,0,0.25))"
  : t === "red" ? "linear-gradient(180deg, rgba(200,20,20,0.28), rgba(40,0,0,0.35))"
  : t === "blue" ? "linear-gradient(180deg, rgba(40,90,200,0.22), rgba(0,10,40,0.3))"
  : "none";

export const SceneStack: React.FC<{ scenes: Scene[] }> = ({ scenes }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;

  return (
    <AbsoluteFill style={{ background: "#000", isolation: "isolate" }}>
      {scenes.map((sc, i) => {
        const next = scenes[i + 1];
        const tin = sc.transIn;
        const tout = next?.transIn ?? "cut";
        const dIn = i === 0 ? 0 : TD[tin];
        const dOut = next ? TD[tout] : 0;
        const visStart = sc.start - dIn;
        const visEnd = next ? sc.end + dOut : sc.end + 5;
        if (t < visStart || t > visEnd) return null;

        const p = interpolate(t, [sc.start - dIn, sc.end + dOut], [0, 1], clamp);
        const k0 = kb(sc.move, p); const m = sc.kb ?? 1; const k = { s: 1 + (k0.s - 1) * m, x: k0.x * m, y: k0.y * m };
        let tx = k.x, ty = k.y, sc2 = k.s, blur = 0, op = 1, rot = 0, rgb = 0, z = i;

        // incoming
        if (i > 0 && t < sc.start + dIn) {
          const q = interpolate(t, [sc.start - dIn, sc.start + dIn], [0, 1], clamp);
          const qe = ease(q);
          if (tin === "whipL" || tin === "whipR") {
            const dir = tin === "whipL" ? 1 : -1;
            tx += dir * 1080 * (1 - qe); blur = 40 * Math.sin(Math.PI * q); rot = dir * 3 * (1 - qe);
            if (t < sc.start - dIn) op = 0;
          } else if (tin === "punch") {
            if (t < sc.start) op = 0; else { sc2 *= 1 + 0.45 * (1 - qe) ; blur = 30 * (1 - qe) ; }
          } else if (tin === "dissolve") {
            op = qe; z = i + 100;
          } else if (tin === "glitch" || tin === "flash" || tin === "cut") {
            if (t < sc.start) op = 0;
            if (tin === "glitch" && t >= sc.start) rgb = 22 * (1 - q);
          }
        }
        // outgoing
        if (next && t > sc.end - dOut) {
          const q = interpolate(t, [sc.end - dOut, sc.end + dOut], [0, 1], clamp);
          const qe = ease(q);
          if (tout === "whipL" || tout === "whipR") {
            const dir = tout === "whipL" ? -1 : 1;
            tx += dir * 1080 * qe; blur = Math.max(blur, 40 * Math.sin(Math.PI * q)); rot += dir * 3 * qe;
          } else if (tout === "punch") {
            if (t > sc.end) op = 0; else { sc2 *= 1 + 0.6 * qe * 2; blur = Math.max(blur, 34 * qe * 2); }
          } else if (tout === "dissolve") {
            // stays underneath
          } else if (t > sc.end) op = 0;
          if (tout === "glitch" && t <= sc.end) rgb = 22 * q * 2;
        }
        if (op <= 0) return null;

        const isVid = sc.src.endsWith(".mp4");
        const img = isVid ? (
          <Sequence from={Math.round(visStart * fps)} layout="none">
            <OffthreadVideo src={staticFile(sc.src)} muted playbackRate={sc.rate ?? 1}
              trimBefore={Math.round((sc.trim ?? 0) * fps)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </Sequence>
        ) : (
          <Img src={staticFile(sc.src)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        );
        return (
          <AbsoluteFill key={i} style={{ zIndex: z, opacity: op, overflow: "hidden" }}>
            <AbsoluteFill style={{
              transform: `translate(${tx}px,${ty}px) scale(${sc2}) rotate(${rot}deg)`,
              filter: `blur(${blur}px) contrast(1.12) saturate(1.08) brightness(0.92)`,
            }}>
              {rgb > 0.5 ? (
                <>
                  <AbsoluteFill style={{ transform: `translateX(${-rgb}px)`, mixBlendMode: "screen", filter: "url(#rOnly)" }}>{img}</AbsoluteFill>
                  <AbsoluteFill style={{ transform: `translateX(${rgb}px)`, mixBlendMode: "screen", filter: "url(#cOnly)" }}>{img}</AbsoluteFill>
                  {[0, 1, 2, 3].map((s) => {
                    const top = ((s * 487 + f * 131) % 1800);
                    return (
                      <div key={s} style={{ position: "absolute", left: 0, right: 0, top, height: 40 + s * 25, overflow: "hidden" }}>
                        <div style={{ position: "absolute", top: -top, left: (s % 2 ? 1 : -1) * rgb * 3, width: 1080, height: 1920 }}>{img}</div>
                      </div>
                    );
                  })}
                </>
              ) : img}
            </AbsoluteFill>
            {sc.tint && sc.tint !== "none" ? (
              <AbsoluteFill style={{ background: tintCss(sc.tint), mixBlendMode: "soft-light" }} />
            ) : null}
          </AbsoluteFill>
        );
      })}
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <filter id="rOnly"><feColorMatrix type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" /></filter>
        <filter id="cOnly"><feColorMatrix type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0" /></filter>
      </svg>
    </AbsoluteFill>
  );
};
