import React from "react";
import { AbsoluteFill, Html5Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate, spring, Easing } from "remotion";
import { noise2D } from "@remotion/noise";
import { evolvePath } from "@remotion/paths";
import data from "../data/short03-words.json";
import { SceneStack, Scene, Trans, Move } from "../fx/SceneStack";
import { Captions, Word } from "../fx/Captions";
import { FilmGrain, Vignette, ReadabilityGradients, LightLeak, Flash, Dust } from "../fx/Overlays";
import { YearStamp, BigReveal, RiseChart, Watermark, ProgressBar } from "../fx/Callouts";
import { GOLD, RED, goldGrad, redGrad, clamp } from "../theme";

export const FPS = 30;
export const SHORT03_DURATION = data.duration + 0.15;
const END = SHORT03_DURATION;

const words = data.words as Word[];
const segs = data.segments as [number, number][];
const ph = (re: RegExp) => { const w = words.find((x) => re.test(x.text)); if (!w) throw new Error("no word " + re); return w.phrase; };
const pS = (i: number) => segs[i][0];
const pE = (i: number) => segs[i][1];
const gap = (i: number) => (pE(i - 1) + pS(i)) / 2;
const wordAt = (re: RegExp, after = 0) => words.find((w) => w.start >= after - 0.01 && re.test(w.text))?.start ?? after;

const P = {
  third: ph(/^third$/), tomorrow: ph(/^tomorrow,$/), jan: ph(/^January,$/), price: ph(/^\$5,589$/), fed: ph(/^raising$/),
  nov: ph(/^crashed$/), now: ph(/^clawing$/), wed: ph(/^Wednesday,$/), three: ph(/^paths\.$/), one: ph(/^One:$/),
  markets: ph(/^Markets$/), history: ph(/^history$/), dec: ph(/^2015,$/), jumped: ph(/^jumped$/), two: ph(/^Two:$/),
  dollar: ph(/^dollar$/), threeNo: ph(/^Three:$/), surprise: ph(/^surprise$/), whatever: ph(/^Whatever$/),
};
const T = {
  third: wordAt(/^third/, pS(P.third)), flip: wordAt(/^flip/, pS(P.tomorrow)), record: pS(P.price),
  fed: pS(P.fed), crashed: wordAt(/^37%/, pS(P.nov)), now: pS(P.now), price3780: wordAt(/^\$3,780/, pS(P.now)),
  wed: pS(P.wed), three: pS(P.three), one: pS(P.one), pct95: wordAt(/^95%/, pS(P.markets)), history: pS(P.history),
  dec: pS(P.dec), jumped: pS(P.jumped), two: pS(P.two), dollar: pS(P.dollar), threeNo: pS(P.threeNo),
  surprise: pS(P.surprise), whatever: pS(P.whatever),
};

const CLIP_LEN: Record<string, number> = { a: 10, b: 4.5, c: 5.45, c_rev: 5.45, d: 10, e: 9.95 };
// [start, clip, trim, move, tint, transIn]
const PLAN: [number, string, number, Move, Scene["tint"], Trans][] = [
  [0, "a", 0.6, "in", "gold", "cut"],
  [gap(P.jan), "b", 0, "up", "gold", "whipL"],
  [gap(P.fed), "d", 0, "in", "none", "punch"],
  [gap(P.nov), "c", 0, "down", "red", "glitch"],
  [gap(P.now), "c_rev", 0.3, "up", "gold", "dissolve"],
  [gap(P.wed), "d", 3.5, "in", "none", "whipR"],
  [gap(P.one), "e", 0, "in", "gold", "punch"],
  [gap(P.history), "b", 0, "in", "gold", "dissolve"],
  [gap(P.two), "a", 3.5, "out", "red", "glitch"],
  [gap(P.threeNo), "e", 4.5, "right", "gold", "whipL"],
  [gap(P.surprise), "b", 1.0, "out", "gold", "flash"],
  [gap(P.whatever), "a", 0, "in", "gold", "flash"],
];
const SCENES: Scene[] = PLAN.map(([start, clip, trim, move, tint, transIn], i) => {
  const end = i < PLAN.length - 1 ? PLAN[i + 1][0] : END;
  const need = end - start + 0.8; // scene + transition margins
  const rate = Math.min(1, Math.max(0.3, (CLIP_LEN[clip] - trim - 0.1) / need));
  return { src: `clips/s03/${clip}.mp4`, trim, move, tint, transIn, start, end, rate, kb: 0.7 };
});
const IMPACTS = [0.05, T.third, T.crashed, T.three, T.two, T.whatever];

const useT = () => { const f = useCurrentFrame(); const { fps } = useVideoConfig(); return { f, fps, t: f / fps }; };
const fadeWin = (t: number, a: number, b: number, fi = 0.15, fo = 0.25) => interpolate(t, [a - fi, a, b, b + fo], [0, 1, 1, 0], clamp);
const sp = (f: number, fps: number, at: number, cfg = {}) => spring({ frame: f - Math.round(at * fps), fps, config: { damping: 13, stiffness: 180, ...cfg } });
const gradText = (g: string): React.CSSProperties => ({ backgroundImage: g, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" });

const useShake = () => {
  const { f, t } = useT();
  let amp = 0;
  for (const at of IMPACTS) if (t >= at && t < at + 0.6) amp = Math.max(amp, 22 * Math.exp(-7 * (t - at)));
  return { x: amp * noise2D("sx", f / 2.2, 0), y: amp * noise2D("sy", 0, f / 2.2), r: amp * 0.04 * noise2D("sr", f / 3, 1) };
};

/** Gold price path: record (Jan) → crash (Nov) → bounce (now). */
const GoldChart: React.FC<{ from: number; until: number }> = ({ from, until }) => {
  const { f, fps, t } = useT();
  const o = fadeWin(t, from, until, 0.2, 0.3);
  if (o <= 0) return null;
  // viewBox 0..900 x 0..520 ; y = price scale 3300 (bottom) .. 5800 (top)
  const Y = (p: number) => 500 - ((p - 3300) / 2500) * 480;
  const up = `M 0 ${Y(4300)} C 80 ${Y(4500)}, 120 ${Y(4900)}, 190 ${Y(5589)}`;
  const down = `M 190 ${Y(5589)} C 260 ${Y(5100)}, 330 ${Y(4700)}, 420 ${Y(4500)} S 560 ${Y(4000)}, 640 ${Y(3513)}`;
  const bounce = `M 640 ${Y(3513)} C 700 ${Y(3600)}, 760 ${Y(3700)}, 860 ${Y(3780)}`;
  const pu = interpolate(t, [from, T.record + 0.3], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const pd = interpolate(t, [T.fed + 0.3, T.crashed + 0.1], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const pb = interpolate(t, [T.now + 0.2, T.price3780 + 0.3], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const ev = (p: number, d: string) => evolvePath(p, d);
  const e1 = ev(pu, up), e2 = ev(pd, down), e3 = ev(pb, bounce);
  const label = (at: number, x: number, y: number, big: string, small: string, red: boolean, anchor: "l" | "r" = "l") => {
    const p = sp(f, fps, at, { damping: 10, stiffness: 240 });
    if (t < at - 0.05) return null;
    return (
      <div style={{ position: "absolute", left: anchor === "l" ? x : undefined, right: anchor === "r" ? 1080 - x : undefined, top: y,
        transform: `scale(${p})`, transformOrigin: anchor === "l" ? "left center" : "right center", textAlign: anchor === "l" ? "left" : "right" }}>
        <div style={{ fontFamily: "Anton", fontSize: 92, lineHeight: 1, ...gradText(red ? redGrad : goldGrad), filter: "drop-shadow(0 6px 16px #000)" }}>{big}</div>
        <div style={{ fontFamily: "Inter", fontWeight: 800, fontSize: 28, letterSpacing: 6, color: "#F3EAD7", textShadow: "0 2px 10px #000" }}>{small}</div>
      </div>
    );
  };
  // map viewBox → screen: svg at left 90, top 300, width 900 → scale 1
  const sx = (x: number) => 90 + x; const sy = (y: number) => 300 + y;
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.55) 10%, rgba(0,0,0,0.2) 55%, rgba(0,0,0,0) 70%)" }} />
      <svg width={900} height={520} style={{ position: "absolute", left: 90, top: 300, overflow: "visible" }} viewBox="0 0 900 520">
        <defs>
          <linearGradient id="gu" x1="0" x2="1"><stop offset="0" stopColor="#8a6420" /><stop offset="1" stopColor="#FFE39A" /></linearGradient>
          <linearGradient id="gd" x1="0" x2="1"><stop offset="0" stopColor="#FFB199" /><stop offset="1" stopColor={RED} /></linearGradient>
        </defs>
        {[3500, 4000, 4500, 5000, 5500].map((p) => <line key={p} x1={0} x2={900} y1={Y(p)} y2={Y(p)} stroke="rgba(255,255,255,0.1)" strokeWidth={2} strokeDasharray="6 10" />)}
        <path d={up} fill="none" stroke="url(#gu)" strokeWidth={12} strokeLinecap="round" strokeDasharray={e1.strokeDasharray} strokeDashoffset={e1.strokeDashoffset} style={{ filter: "drop-shadow(0 0 16px rgba(242,193,78,0.8))" }} />
        {pd > 0 && <path d={down} fill="none" stroke="url(#gd)" strokeWidth={12} strokeLinecap="round" strokeDasharray={e2.strokeDasharray} strokeDashoffset={e2.strokeDashoffset} style={{ filter: "drop-shadow(0 0 16px rgba(224,49,43,0.8))" }} />}
        {pb > 0 && <path d={bounce} fill="none" stroke="url(#gu)" strokeWidth={12} strokeLinecap="round" strokeDasharray={e3.strokeDasharray} strokeDashoffset={e3.strokeDashoffset} style={{ filter: "drop-shadow(0 0 16px rgba(242,193,78,0.8))" }} />}
        {pu >= 1 && <circle cx={190} cy={Y(5589)} r={14 + 6 * Math.sin(t * 8)} fill={GOLD} />}
        {pd >= 1 && <circle cx={640} cy={Y(3513)} r={12} fill={RED} />}
        {pb >= 1 && <circle cx={860} cy={Y(3780)} r={12 + 5 * Math.sin(t * 8)} fill={GOLD} />}
      </svg>
      {label(T.record, sx(230), sy(Y(5589)) - 60, "$5,589", "RECORD · JAN 2026", false)}
      {label(T.crashed, sx(600), sy(Y(3513)) + 20, "-37%", "LOW · NOV 20", true, "r")}
      {label(T.price3780, sx(880), sy(Y(3780)) - 200, "~$3,780", "NOW · DEC 8", false, "r")}
    </AbsoluteFill>
  );
};

/** Three scenario cards overview. */
const PATHS = [
  { n: "1", big: "+0.25% HIKE", small: "95% ODDS · PRICED IN", red: false },
  { n: "2", big: "+0.50% SHOCK", small: "DOLLAR UP · GOLD DOWN?", red: true },
  { n: "3", big: "NO HIKE", small: "THE LONG SHOT", red: false },
];
const PathCards: React.FC<{ at: number; until: number }> = ({ at, until }) => {
  const { f, fps, t } = useT();
  const o = fadeWin(t, at, until, 0.1, 0.25);
  if (o <= 0) return null;
  return (
    <AbsoluteFill style={{ opacity: o, alignItems: "center" }}>
      <AbsoluteFill style={{ background: "rgba(0,0,0,0.45)" }} />
      <div style={{ position: "absolute", top: 330, display: "flex", flexDirection: "column", gap: 34 }}>
        {PATHS.map((p, i) => {
          const s = sp(f, fps, at + i * 0.18, { damping: 14, stiffness: 200 });
          return <Card key={i} p={p} s={s} />;
        })}
      </div>
    </AbsoluteFill>
  );
};
const Card: React.FC<{ p: (typeof PATHS)[number]; s: number; scale?: number }> = ({ p, s, scale = 1 }) => (
  <div style={{ width: 860, display: "flex", alignItems: "center", gap: 34, padding: "26px 36px", borderRadius: 22,
    background: "rgba(10,8,10,0.8)", border: `3px solid ${p.red ? "rgba(224,49,43,0.8)" : "rgba(242,193,78,0.7)"}`,
    boxShadow: `0 20px 60px rgba(0,0,0,0.7), 0 0 40px ${p.red ? "rgba(224,49,43,0.3)" : "rgba(242,193,78,0.25)"}`,
    transform: `translateX(${(1 - s) * -900}px) scale(${scale})`, opacity: Math.min(1, s * 1.4) }}>
    <div style={{ fontFamily: "Cinzel", fontWeight: 900, fontSize: 120, lineHeight: 1, ...gradText(p.red ? redGrad : goldGrad) }}>{p.n}</div>
    <div>
      <div style={{ fontFamily: "Anton", fontSize: 78, lineHeight: 1.05, color: p.red ? RED : "#FFF" }}>{p.big}</div>
      <div style={{ fontFamily: "Inter", fontWeight: 800, fontSize: 30, letterSpacing: 5, color: "#E9DFC9" }}>{p.small}</div>
    </div>
  </div>
);
/** Single active scenario card at top. */
const ActivePath: React.FC<{ i: number; at: number; until: number }> = ({ i, at, until }) => {
  const { f, fps, t } = useT();
  const o = fadeWin(t, at, until, 0.05, 0.25);
  if (o <= 0) return null;
  const s = sp(f, fps, at, { damping: 12, stiffness: 220 });
  return (
    <AbsoluteFill style={{ opacity: o, alignItems: "center" }}>
      <div style={{ position: "absolute", top: 260 }}><Card p={PATHS[i]} s={s} /></div>
    </AbsoluteFill>
  );
};

/** Fed decision countdown chip. */
const DecisionChip: React.FC<{ until: number }> = ({ until }) => {
  const { t } = useT();
  const o = fadeWin(t, 0.2, until, 0.2, 0.3);
  if (o <= 0) return null;
  return (
    <AbsoluteFill style={{ alignItems: "center", opacity: o }}>
      <div style={{ position: "absolute", top: 240, padding: "12px 30px", borderRadius: 40, background: "rgba(150,16,14,0.85)",
        fontFamily: "Inter", fontWeight: 800, fontSize: 34, letterSpacing: 6, color: "#fff", boxShadow: "0 0 30px rgba(224,49,43,0.5)" }}>
        <span style={{ display: "inline-block", width: 16, height: 16, borderRadius: 8, background: "#fff", marginRight: 16, opacity: 0.5 + 0.5 * Math.sin(t * 7), verticalAlign: "middle" }} />
        FED DECISION · WED 2 PM ET
      </div>
    </AbsoluteFill>
  );
};

const sfx = (name: string, at: number, volume = 1, key?: string) => (
  <Sequence key={key ?? `${name}${at}`} from={Math.max(0, Math.round(at * FPS))} layout="none">
    <Html5Audio src={staticFile(`audio/sfx/${name}.wav`)} volume={volume} />
  </Sequence>
);

const SoundDesign: React.FC = () => (
  <>
    <Html5Audio src={staticFile("audio/vo-short03.mp3")} volume={1} />
    <Html5Audio src={staticFile("audio/sfx/drone.wav")} volume={0.32} />
    {SCENES.slice(1).map((s) =>
      s.transIn === "glitch" ? sfx("glitch", s.start - 0.1, 0.5)
      : s.transIn === "flash" ? sfx("impact", s.start - 0.02, 0.45)
      : sfx("whoosh", s.start - 0.4, s.transIn === "dissolve" ? 0.3 : 0.6))}
    {IMPACTS.map((a) => sfx("impact", a, 0.85))}
    {sfx("riser", T.three - 1.6, 0.5)}
    {sfx("riser", T.whatever - 1.8, 0.55, "r2")}
    {[0, 0.85].map((d) => sfx("heartbeat", T.wed + 0.2 + d, 0.8, `hb${d}`))}
    {sfx("click", T.record, 0.5)}
    {sfx("click", T.price3780, 0.5, "c2")}
    {sfx("click", T.pct95, 0.5, "c3")}
  </>
);

export const Short03: React.FC = () => {
  const s = useShake();
  const { t } = useT();
  const win = (a: number, b: number, peak: number) => interpolate(t, [a, a + 0.4, b - 0.4, b], [0, peak, peak, 0], clamp);
  const gold = Math.max(win(0, T.third + 0.5, 0.45), win(T.record - 0.3, T.fed, 0.35), win(T.surprise, T.whatever, 0.4));
  const red = Math.max(win(T.third - 0.1, T.third + 1.0, 0.4), win(T.crashed - 0.2, T.now, 0.35), win(T.two, T.threeNo, 0.3));
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `translate(${s.x}px,${s.y}px) rotate(${s.r}deg) scale(1.03)` }}>
        <SceneStack scenes={SCENES} />
        <LightLeak intensity={gold} hue="gold" />
        <LightLeak intensity={red} hue="red" />
        <Dust count={24} opacity={0.45} />
        <ReadabilityGradients />
        <Vignette strength={0.7} />
        <DecisionChip until={pS(P.jan) - 0.2} />
        <BigReveal word="-1/3" at={T.third} until={T.flip + 0.6} color="red" top={520} />
        <GoldChart from={pS(P.jan)} until={T.wed - 0.15} />
        <YearStamp year="2 PM" label="WEDNESDAY · EASTERN" from={T.wed + 0.1} to={T.three - 0.1} top={300} />
        <PathCards at={T.three} until={T.one - 0.1} />
        <ActivePath i={0} at={T.one} until={T.history - 0.15} />
        <BigReveal word="95%" at={T.pct95} until={T.history - 0.15} color="gold" top={640} />
        <YearStamp year="2015" label="FED HIKES · GOLD BOTTOMS" from={T.dec + 0.05} to={T.jumped - 0.1} top={300} />
        <RiseChart at={T.jumped} until={T.two - 0.15} label="+27%" sub="IN SIX MONTHS" />
        <ActivePath i={1} at={T.two} until={T.threeNo - 0.15} />
        <ActivePath i={2} at={T.threeNo} until={T.whatever - 0.15} />
        <Captions words={words} hidePhrases={[P.three]}
          red={/^(lost|crashed|37%|shock|surges|low|raising|hike|hikes|third)/i}
          gold={/^(gold|gold's|record|\$5,589|\$3,780|95%|27%|2015|wednesday|warsh|dream|bottom|flip|tomorrow)/i} />
        <Flash at={T.third} color={RED} peak={0.5} dur={0.35} />
        <Flash at={T.record} color="#FFE7A3" peak={0.35} />
        <Flash at={T.whatever} color="#FFE7A3" peak={0.5} />
      </AbsoluteFill>
      <FilmGrain opacity={0.1} />
      <Watermark until={END} />
      <ProgressBar total={END} />
      <SoundDesign />
    </AbsoluteFill>
  );
};
