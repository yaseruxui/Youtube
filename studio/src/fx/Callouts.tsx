import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig, spring, interpolate, Easing } from "remotion";
import { evolvePath } from "@remotion/paths";
import { GOLD, RED, goldGrad, redGrad, clamp } from "../theme";

const useT = () => { const f = useCurrentFrame(); const { fps } = useVideoConfig(); return { f, fps, t: f / fps }; };
const fadeWin = (t: number, a: number, b: number, fi = 0.15, fo = 0.25) =>
  interpolate(t, [a - fi, a, b, b + fo], [0, 1, 1, 0], clamp);
const sp = (f: number, fps: number, at: number, cfg = {}) =>
  spring({ frame: f - Math.round(at * fps), fps, config: { damping: 13, stiffness: 180, ...cfg } });

const gradText = (g: string): React.CSSProperties => ({
  backgroundImage: g, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
});

/** Big cinematic year with tracking-in and a caption label. */
export const YearStamp: React.FC<{ year: string; label: string; from: number; to: number; top?: number; red?: boolean }> = ({ year, label, from, to, top = 300, red }) => {
  const { f, fps, t } = useT();
  const o = fadeWin(t, from, to);
  if (o <= 0) return null;
  const p = sp(f, fps, from, { damping: 20, stiffness: 90 });
  return (
    <AbsoluteFill style={{ alignItems: "center", opacity: o }}>
      <div style={{ position: "absolute", top, textAlign: "center" }}>
        <div style={{ fontFamily: "Cinzel", fontWeight: 900, fontSize: 230, letterSpacing: 60 - 40 * p, lineHeight: 1,
          ...gradText(red ? redGrad : goldGrad), filter: `drop-shadow(0 10px 30px rgba(0,0,0,0.8)) blur(${(1 - p) * 8}px)`,
          transform: `scale(${1.25 - 0.25 * p})` }}>{year}</div>
        <div style={{ marginTop: 18, fontFamily: "Inter", fontWeight: 600, fontSize: 34, letterSpacing: 10, color: "#EDE3CF",
          opacity: interpolate(t, [from + 0.3, from + 0.7], [0, 1], clamp), textShadow: "0 2px 12px #000" }}>
          <span style={{ display: "inline-block", width: 60, height: 2, background: GOLD, verticalAlign: "middle", marginRight: 18 }} />
          {label}
          <span style={{ display: "inline-block", width: 60, height: 2, background: GOLD, verticalAlign: "middle", marginLeft: 18 }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Rolling money counter. */
export const MoneyCounter: React.FC<{ to: number; from: number; until: number; top?: number; label?: string; instant?: boolean }> = ({ to, from, until, top = 330, label, instant }) => {
  const { f, fps, t } = useT();
  const o = instant ? interpolate(t, [until, until + 0.15], [1, 0], clamp) : fadeWin(t, from, until);
  if (o <= 0) return null;
  const v = instant ? to : interpolate(t, [from, from + 1.4], [0, to], { ...clamp, easing: Easing.out(Easing.cubic) });
  const done = instant || t > from + 1.4;
  const pulse = done ? sp(f, fps, from + 1.4, { damping: 8, stiffness: 300 }) : 0;
  return (
    <AbsoluteFill style={{ alignItems: "center", opacity: o }}>
      <div style={{ position: "absolute", top, textAlign: "center", transform: `scale(${1 + 0.08 * Math.sin(pulse * Math.PI)})` }}>
        {label ? <div style={{ fontFamily: "Inter", fontWeight: 800, fontSize: 36, letterSpacing: 12, color: "#F4EBD8", marginBottom: 6, textShadow: "0 2px 10px #000" }}>{label}</div> : null}
        <div style={{ fontFamily: "Anton", fontSize: 190, lineHeight: 1, ...gradText(goldGrad),
          filter: `drop-shadow(0 0 ${done ? 40 : 10}px rgba(242,193,78,0.55)) drop-shadow(0 8px 20px #000)` }}>
          ${Math.round(v).toLocaleString("en-US")}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Stacked stat chips sliding in one by one. */
export const StatChips: React.FC<{ items: { at: number; big: string; small: string }[]; until: number; top?: number }> = ({ items, until, top = 250 }) => {
  const { f, fps, t } = useT();
  const o = fadeWin(t, items[0].at, until);
  if (o <= 0) return null;
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <div style={{ position: "absolute", top, left: 70, display: "flex", flexDirection: "column", gap: 26 }}>
        {items.map((it, i) => {
          const p = sp(f, fps, it.at, { damping: 15, stiffness: 160 });
          if (t < it.at - 0.05) return null;
          return (
            <div key={i} style={{ transform: `translateX(${(1 - p) * -700}px)`, display: "flex", alignItems: "center", gap: 22,
              background: "linear-gradient(90deg, rgba(10,8,6,0.88), rgba(10,8,6,0.55))", borderLeft: `8px solid ${GOLD}`,
              padding: "18px 34px 18px 26px", borderRadius: 6, boxShadow: "0 12px 40px rgba(0,0,0,0.6)" }}>
              <span style={{ fontFamily: "Anton", fontSize: 76, ...gradText(goldGrad), lineHeight: 1 }}>{it.big}</span>
              <span style={{ fontFamily: "Inter", fontWeight: 800, fontSize: 34, color: "#F3EAD7", letterSpacing: 4 }}>{it.small}</span>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/** Huge word reveal with chromatic split and shockwave ring. */
export const BigReveal: React.FC<{ word: string; at: number; until: number; color?: "red" | "gold"; top?: number }> = ({ word, at, until, color = "red", top = 760 }) => {
  const { f, fps, t } = useT();
  const o = fadeWin(t, at, until, 0.02, 0.2);
  if (o <= 0) return null;
  const p = sp(f, fps, at, { damping: 9, stiffness: 260, mass: 0.7 });
  const split = interpolate(t, [at, at + 0.35], [26, 0], clamp);
  const ring = interpolate(t, [at, at + 0.7], [0, 1], clamp);
  const g = color === "red" ? redGrad : goldGrad;
  const base: React.CSSProperties = { fontFamily: "Anton", fontSize: 250, letterSpacing: 6, lineHeight: 1, position: "absolute", left: 0, right: 0, textAlign: "center" };
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% ${(top + 120) / 19.2}%, rgba(0,0,0,0.0), rgba(0,0,0,${0.55 * o}) 60%)` }} />
      <div style={{ position: "absolute", left: 540, top: top + 125, width: 10, height: 10,
        transform: `translate(-50%,-50%) scale(${1 + ring * 140})`, borderRadius: "50%",
        border: `0.4px solid ${color === "red" ? RED : GOLD}`, opacity: 1 - ring }} />
      <div style={{ position: "absolute", top, left: 0, right: 0, height: 260, transform: `scale(${0.4 + 0.6 * p})` }}>
        <div style={{ ...base, color: "rgba(0,255,255,0.7)", transform: `translateX(${split}px)`, mixBlendMode: "screen" }}>{word}</div>
        <div style={{ ...base, color: "rgba(255,0,60,0.7)", transform: `translateX(${-split}px)`, mixBlendMode: "screen" }}>{word}</div>
        <div style={{ ...base, ...gradText(g), filter: `drop-shadow(0 0 50px ${color === "red" ? "rgba(224,49,43,0.7)" : "rgba(242,193,78,0.7)"})` }}>{word}</div>
      </div>
    </AbsoluteFill>
  );
};

/** Two-step timeline: A → B with an animated arrow. */
export const Timeline: React.FC<{ a: string; b: string; atA: number; atB: number; until: number; top?: number }> = ({ a, b, atA, atB, until, top = 300 }) => {
  const { f, fps, t } = useT();
  const o = fadeWin(t, atA, until);
  if (o <= 0) return null;
  const pa = sp(f, fps, atA), pb = sp(f, fps, atB);
  const line = interpolate(t, [atB - 0.4, atB], [0, 1], clamp);
  const box = (txt: string, p: number, hot: boolean): React.CSSProperties => ({
    fontFamily: "Anton", fontSize: 64, padding: "16px 30px", borderRadius: 10, transform: `scale(${p})`,
    border: `3px solid ${hot ? GOLD : "rgba(255,255,255,0.5)"}`, background: hot ? "rgba(242,193,78,0.15)" : "rgba(0,0,0,0.6)",
    color: hot ? GOLD : "#EEE", boxShadow: hot ? "0 0 40px rgba(242,193,78,0.45)" : "none",
  });
  return (
    <AbsoluteFill style={{ opacity: o, alignItems: "center" }}>
      <div style={{ position: "absolute", top, display: "flex", alignItems: "center", gap: 18 }}>
        <div style={box(a, pa, false)}>{a}</div>
        <div style={{ width: 150, height: 6, background: `linear-gradient(90deg, ${GOLD} ${line * 100}%, transparent ${line * 100}%)`, position: "relative" }}>
          <div style={{ position: "absolute", right: -6, top: -13, width: 0, height: 0, borderTop: "16px solid transparent", borderBottom: "16px solid transparent",
            borderLeft: `24px solid ${GOLD}`, opacity: line }} />
        </div>
        <div style={box(b, pb, true)}>{b}</div>
      </div>
    </AbsoluteFill>
  );
};

/** Rubber stamp slam. */
export const Stamp: React.FC<{ text: string; at: number; until: number; top?: number }> = ({ text, at, until, top = 560 }) => {
  const { f, fps, t } = useT();
  const o = fadeWin(t, at, until, 0.01, 0.25);
  if (o <= 0) return null;
  const p = sp(f, fps, at, { damping: 11, stiffness: 400, mass: 0.6 });
  return (
    <AbsoluteFill style={{ opacity: o, alignItems: "center" }}>
      <div style={{ position: "absolute", top, transform: `rotate(-9deg) scale(${3 - 2 * p})`, opacity: Math.min(1, p * 1.5),
        border: `12px solid ${RED}`, padding: "14px 40px", borderRadius: 14, background: "rgba(40,0,0,0.25)",
        fontFamily: "Anton", fontSize: 170, letterSpacing: 10, color: RED, lineHeight: 1,
        boxShadow: `0 0 60px rgba(224,49,43,0.45), inset 0 0 30px rgba(224,49,43,0.35)`, textShadow: "0 0 30px rgba(224,49,43,0.6)" }}>
        {text}
      </div>
    </AbsoluteFill>
  );
};

/** Rising chart line with label. */
export const RiseChart: React.FC<{ at: number; until: number; label: string; sub: string; top?: number }> = ({ at, until, label, sub, top = 240 }) => {
  const { f, fps, t } = useT();
  const o = fadeWin(t, at, until);
  if (o <= 0) return null;
  const path = "M 20 360 C 160 350, 220 330, 300 300 S 430 250, 520 200 S 680 90, 860 20";
  const pr = interpolate(t, [at, at + 1.8], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const ev = evolvePath(pr, path);
  const lp = sp(f, fps, at + 1.3);
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <svg width={1080} height={520} style={{ position: "absolute", top, left: 0 }} viewBox="-60 -60 1000 460">
        <defs><linearGradient id="lg" x1="0" x2="1"><stop offset="0" stopColor="#8a6420" /><stop offset="1" stopColor="#FFE39A" /></linearGradient></defs>
        <path d={path} fill="none" stroke="url(#lg)" strokeWidth={14} strokeLinecap="round"
          strokeDasharray={ev.strokeDasharray} strokeDashoffset={ev.strokeDashoffset} style={{ filter: "drop-shadow(0 0 18px rgba(242,193,78,0.8))" }} />
      </svg>
      <div style={{ position: "absolute", top: top + 330, right: 70, textAlign: "right", transform: `scale(${lp})`, transformOrigin: "right center" }}>
        <div style={{ fontFamily: "Anton", fontSize: 110, lineHeight: 1, ...gradText(goldGrad), filter: "drop-shadow(0 6px 16px #000)" }}>{label}</div>
        <div style={{ fontFamily: "Inter", fontWeight: 800, fontSize: 34, letterSpacing: 8, color: "#F3EAD7", textShadow: "0 2px 10px #000" }}>{sub}</div>
      </div>
    </AbsoluteFill>
  );
};

/** Map pin + label. */
export const LocationPin: React.FC<{ at: number; until: number; big: string; place: string; top?: number }> = ({ at, until, big, place, top = 260 }) => {
  const { f, fps, t } = useT();
  const o = fadeWin(t, at, until);
  if (o <= 0) return null;
  const p = sp(f, fps, at, { damping: 10, stiffness: 200 });
  const ping = ((t - at) % 1.2) / 1.2;
  return (
    <AbsoluteFill style={{ opacity: o, alignItems: "center" }}>
      <div style={{ position: "absolute", top, textAlign: "center", transform: `translateY(${(1 - p) * -120}px)` }}>
        <div style={{ fontFamily: "Anton", fontSize: 150, lineHeight: 1, ...gradText(redGrad), filter: "drop-shadow(0 8px 20px #000)" }}>{big}</div>
        <div style={{ marginTop: 20, display: "inline-flex", alignItems: "center", gap: 18, background: "rgba(0,0,0,0.65)", padding: "14px 30px", borderRadius: 60, border: `2px solid ${GOLD}` }}>
          <div style={{ position: "relative", width: 36, height: 36 }}>
            <div style={{ position: "absolute", inset: 0, borderRadius: "50%", border: `3px solid ${RED}`, transform: `scale(${1 + ping * 1.6})`, opacity: 1 - ping }} />
            <div style={{ position: "absolute", inset: 8, borderRadius: "50%", background: RED, boxShadow: `0 0 20px ${RED}` }} />
          </div>
          <span style={{ fontFamily: "Inter", fontWeight: 800, fontSize: 40, letterSpacing: 6, color: "#F3EAD7" }}>{place}</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Closing brand card: slogan lines, falling word, logo + follow CTA. */
export const EndCard: React.FC<{ l1: number; l2: number; logo: number; end: number }> = ({ l1, l2, logo, end }) => {
  const { f, fps, t } = useT();
  if (t < l1 - 0.2) return null;
  const p1 = sp(f, fps, l1, { damping: 18, stiffness: 120 });
  const p2 = sp(f, fps, l2, { damping: 18, stiffness: 120 });
  const pl = sp(f, fps, logo, { damping: 12, stiffness: 140 });
  const fall = interpolate(t, [l2 + 0.6, l2 + 1.3], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const linesOut = interpolate(t, [logo - 0.25, logo + 0.1], [1, 0], clamp);
  const dim = interpolate(t, [l1 - 0.2, l1 + 0.3], [0, 0.55], clamp) + interpolate(t, [logo - 0.2, logo + 0.3], [0, 0.35], clamp);
  const pulse = 1 + 0.05 * Math.sin((t - logo) * 7);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `rgba(5,4,6,${dim})` }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: linesOut }}>
        <div style={{ fontFamily: "Cinzel", fontWeight: 900, fontSize: 96, textAlign: "center", lineHeight: 1.15, ...gradText(goldGrad),
          transform: `translateY(${(1 - p1) * 80 - 120}px)`, opacity: p1, filter: "drop-shadow(0 6px 18px #000)" }}>EVERY EMPIRE<br />RISES.</div>
        <div style={{ fontFamily: "Cinzel", fontWeight: 900, fontSize: 96, textAlign: "center", lineHeight: 1.15, marginTop: 40,
          opacity: p2, transform: `translateY(${(1 - p2) * 60 - 80}px)`, color: "#EDE3CF" }}>
          MOST OF THEM{" "}
          <span style={{ display: "inline-block", ...gradText(redGrad), transform: `translateY(${fall * 900}px) rotate(${fall * 28}deg)`, opacity: 1 - fall * 0.6 }}>FALL.</span>
        </div>
      </AbsoluteFill>
      {t >= logo - 0.05 ? (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: interpolate(t, [end - 0.4, end], [1, 0], clamp) }}>
          <div style={{ transform: `scale(${0.6 + 0.4 * pl}) translateY(-80px)`, opacity: pl, textAlign: "center" }}>
            <Img src={staticFile("logo.png")} style={{ width: 380, height: 380, borderRadius: "50%",
              boxShadow: "0 0 80px rgba(242,193,78,0.45)", WebkitMaskImage: "radial-gradient(circle, #000 66%, transparent 71%)" }} />
            <div style={{ fontFamily: "Cinzel", fontWeight: 900, fontSize: 104, letterSpacing: 8, marginTop: 10 }}>
              <span style={gradText(goldGrad)}>ASCEND</span><span style={gradText(redGrad)}>FALL</span>
            </div>
            <div style={{ marginTop: 40, display: "inline-block", transform: `scale(${pulse})`, background: RED, color: "#fff", fontFamily: "Inter",
              fontWeight: 800, fontSize: 44, letterSpacing: 4, padding: "22px 54px", borderRadius: 60, boxShadow: "0 10px 40px rgba(224,49,43,0.5)" }}>
              FOLLOW FOR THE NEXT STORY
            </div>
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

export const Watermark: React.FC<{ until: number }> = ({ until }) => {
  const { t } = useT();
  const o = interpolate(t, [0.2, 0.8, until - 0.4, until], [0, 0.85, 0.85, 0], clamp);
  return (
    <AbsoluteFill style={{ alignItems: "center", opacity: o }}>
      <div style={{ position: "absolute", top: 150, display: "flex", alignItems: "center", gap: 14 }}>
        <Img src={staticFile("logo.png")} style={{ width: 54, height: 54, borderRadius: "50%" }} />
        <span style={{ fontFamily: "Cinzel", fontWeight: 900, fontSize: 34, letterSpacing: 6, color: "#F3E6C4", textShadow: "0 2px 10px #000" }}>ASCENDFALL</span>
      </div>
    </AbsoluteFill>
  );
};

export const ProgressBar: React.FC<{ total: number }> = ({ total }) => {
  const { t } = useT();
  return (
    <div style={{ position: "absolute", top: 0, left: 0, height: 8, width: `${Math.min(1, t / total) * 100}%`,
      background: `linear-gradient(90deg, ${GOLD}, ${RED})`, boxShadow: `0 0 16px ${GOLD}` }} />
  );
};
