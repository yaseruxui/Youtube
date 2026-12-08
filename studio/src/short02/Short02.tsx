import React from "react";
import { AbsoluteFill, Html5Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";
import { noise2D } from "@remotion/noise";
import data from "../data/short02-words.json";
import { SceneStack, Scene, Trans, Move } from "../fx/SceneStack";
import { Captions, Word } from "../fx/Captions";
import { FilmGrain, Vignette, ReadabilityGradients, LightLeak, Flash, Dust } from "../fx/Overlays";
import { YearStamp, BigReveal, Stamp, RiseChart, Watermark, ProgressBar } from "../fx/Callouts";
import { GOLD, RED, goldGrad, clamp } from "../theme";

export const FPS = 30;
export const SHORT02_DURATION = data.duration + 0.15;

const words = data.words as Word[];
const ph = (re: RegExp) => { const w = words.find((x) => re.test(x.text)); if (!w) throw new Error("no word " + re); return w.phrase; };
const segs = data.segments as [number, number][];
const pS = (i: number) => segs[i][0];
const pE = (i: number) => segs[i][1];
const wordAt = (re: RegExp, after = 0) => words.find((w) => w.start >= after - 0.01 && re.test(w.text))?.start ?? after;
const gap = (i: number) => (pE(i - 1) + pS(i)) / 2; // midpoint before phrase i

const P = {
  wed1: ph(/^Wednesday…$/), defy: ph(/^defy/), may: ph(/^May,$/), whiteHouse: ph(/^House\.$/), pres: ph(/^President$/),
  boom: ph(/^boom\.$/), instead: ph(/^Instead,$/), sept: ph(/^September,$/), raised: ph(/^raised$/), answer: ph(/^answer\?$/),
  q1: ph(/^"We$/), q2: ph(/^giant$/), markets: ph(/^markets$/), before: ph(/^before\.$/), y1971: ph(/^1971,$/), gave: ph(/^gave$/),
  followed: ph(/^followed$/), wed2: ph(/^Wednesday,$/), man: ph(/^appointed$/), numbers: ph(/^numbers\.$/), which: ph(/^Which$/),
};
const END = SHORT02_DURATION;
const T = {
  defy: wordAt(/^defy/, pS(P.defy)),
  may: pS(P.may), pres: pS(P.pres), instead: pS(P.instead), pct38: wordAt(/^3\.8%/, pS(P.instead)),
  sept: pS(P.sept), raised: pS(P.raised), answer: pS(P.answer), q1: pS(P.q1), markets: pS(P.markets),
  pct96: wordAt(/^odds/, pS(P.markets)), before: pS(P.before), y1971: pS(P.y1971), gave: pS(P.gave),
  followed: pS(P.followed), wed2: pS(P.wed2), numbers: pS(P.numbers), which: pS(P.which),
  decade: wordAt(/^decade/, pS(P.followed)),
};

// [startTime, clip, move, tint, transIn, extra]
const PLAN: [number, string, Move, Scene["tint"], Trans, Partial<Scene>?][] = [
  [0, "clips/h1.mp4", "in", "gold", "cut"],
  [gap(P.may), "clips/f2.mp4", "in", "gold", "whipL"],
  [gap(P.pres), "clips/f3.mp4", "up", "gold", "punch"],
  [gap(P.instead), "clips/f4.mp4", "in", "red", "glitch"],
  [gap(P.sept), "clips/f5.mp4", "in", "red", "flash"],
  [gap(P.answer), "clips/f6.mp4", "in", "none", "whipR"],
  [gap(P.markets), "clips/f7.mp4", "out", "none", "glitch"],
  [gap(P.before), "clips/f8.mp4", "in", "gold", "dissolve", { rate: 0.33 }],
  [gap(P.followed), "clips/f9.mp4", "left", "red", "whipL"],
  [gap(P.wed2), "clips/f10.mp4", "in", "gold", "punch"],
  [gap(P.which), "clips/h1.mp4", "in", "gold", "flash"],
];
const SCENES: Scene[] = PLAN.map(([start, src, move, tint, transIn, extra], i) => ({
  src, move, tint, transIn, start, end: i < PLAN.length - 1 ? PLAN[i + 1][0] : END, kb: 0.6, ...(extra ?? {}),
}));
const IMPACTS = [0.05, T.defy, T.raised, T.pct96, T.gave, T.numbers];

const useShake = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps;
  let amp = 0;
  for (const at of IMPACTS) if (t >= at && t < at + 0.6) amp = Math.max(amp, 24 * Math.exp(-7 * (t - at)));
  return { x: amp * noise2D("sx", f / 2.2, 0), y: amp * noise2D("sy", 0, f / 2.2), r: amp * 0.04 * noise2D("sr", f / 3, 1) };
};

/** Quote card for the President's post. */
const QuoteCard: React.FC<{ at: number; until: number }> = ({ at, until }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps;
  const o = interpolate(t, [at - 0.1, at + 0.1, until, until + 0.25], [0, 1, 1, 0], clamp);
  if (o <= 0) return null;
  const p = spring({ frame: f - Math.round(at * fps), fps, config: { damping: 15, stiffness: 160 } });
  const giant = spring({ frame: f - Math.round(wordAt(/^giant/, at) * fps), fps, config: { damping: 9, stiffness: 240 } });
  return (
    <AbsoluteFill style={{ alignItems: "center", opacity: o }}>
      <div style={{ position: "absolute", top: 330, width: 900, padding: "44px 50px", borderRadius: 28,
        background: "rgba(10,8,10,0.78)", border: `2px solid rgba(242,193,78,0.55)`, boxShadow: "0 30px 80px rgba(0,0,0,0.7)",
        transform: `translateY(${(1 - p) * 120}px) scale(${0.9 + 0.1 * p})` }}>
        <div style={{ fontFamily: "Cinzel", fontWeight: 900, fontSize: 150, lineHeight: 0.6, color: GOLD, height: 70 }}>“</div>
        <div style={{ fontFamily: "Anton", fontSize: 92, lineHeight: 1.08, color: "#fff", textTransform: "uppercase" }}>
          We don't need a little rate cut. We need a{" "}
          <span style={{ display: "inline-block", color: RED, transform: `scale(${0.6 + 0.4 * giant})`, textShadow: "0 0 30px rgba(224,49,43,0.6)" }}>giant</span> one.
        </div>
        <div style={{ marginTop: 26, fontFamily: "Inter", fontWeight: 600, fontSize: 32, letterSpacing: 4, color: "#D9CBA8" }}>
          — PRESIDENT TRUMP · TRUTH SOCIAL · DEC 6, 2026
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Dark panel that hides the clip's own on-screen number, with the real figure on top. */
const OddsPanel: React.FC<{ at: number; from: number; until: number }> = ({ at, from, until }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps;
  const o = interpolate(t, [from - 0.25, from + 0.1, until, until + 0.25], [0, 1, 1, 0], clamp);
  if (o <= 0) return null;
  const p = spring({ frame: f - Math.round(at * fps), fps, config: { damping: 10, stiffness: 220 } });
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <div style={{ position: "absolute", left: -40, right: -40, top: 250, height: 720, backdropFilter: "blur(38px)",
        background: "rgba(4,6,4,0.88)", WebkitMaskImage: "linear-gradient(180deg, transparent 0%, #000 14%, #000 86%, transparent 100%)" }} />
      <div style={{ position: "absolute", top: 380, left: 0, right: 0, textAlign: "center", opacity: t >= at - 0.05 ? 1 : 0,
        transform: `scale(${0.5 + 0.5 * p})` }}>
        <div style={{ fontFamily: "Anton", fontSize: 330, lineHeight: 1, backgroundImage: goldGrad, WebkitBackgroundClip: "text", color: "transparent",
          filter: "drop-shadow(0 0 50px rgba(242,193,78,0.6))" }}>96%</div>
        <div style={{ fontFamily: "Inter", fontWeight: 800, fontSize: 40, letterSpacing: 8, color: "#EDE3CF", marginTop: 10 }}>ODDS OF A RATE HIKE</div>
        <div style={{ fontFamily: "Inter", fontWeight: 600, fontSize: 26, letterSpacing: 4, color: "#A99F8A", marginTop: 12 }}>CME FEDWATCH · DEC 7, 2026</div>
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
    <Html5Audio src={staticFile("audio/vo-short02.mp3")} volume={1} />
    <Html5Audio src={staticFile("audio/sfx/drone.wav")} volume={0.32} />
    {SCENES.slice(1).map((s) =>
      s.transIn === "glitch" ? sfx("glitch", s.start - 0.1, 0.5)
      : s.transIn === "flash" ? sfx("impact", s.start - 0.02, 0.45)
      : sfx("whoosh", s.start - 0.4, s.transIn === "dissolve" ? 0.3 : 0.6))}
    {IMPACTS.map((a) => sfx("impact", a, 0.85))}
    {sfx("riser", T.defy - 1.6, 0.5)}
    {sfx("riser", T.numbers - 1.8, 0.55, "r2")}
    {[0, 0.85].map((d) => sfx("heartbeat", T.wed2 + 0.3 + d, 0.8, `hb${d}`))}
    {sfx("click", T.pct38, 0.5)}
    {sfx("click", T.q1, 0.5, "cq")}
  </>
);

export const Short02: React.FC = () => {
  const s = useShake();
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps;
  const win = (a: number, b: number, peak: number) => interpolate(t, [a, a + 0.4, b - 0.4, b], [0, peak, peak, 0], clamp);
  const gold = Math.max(win(0, T.defy, 0.45), win(T.may, T.pres, 0.35), win(T.wed2, T.which, 0.3));
  const red = Math.max(win(T.defy - 0.1, T.defy + 1.2, 0.45), win(T.followed, T.wed2, 0.25), win(T.instead, T.sept, 0.2));
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `translate(${s.x}px,${s.y}px) rotate(${s.r}deg) scale(1.03)` }}>
        <SceneStack scenes={SCENES} />
        <LightLeak intensity={gold} hue="gold" />
        <LightLeak intensity={red} hue="red" />
        <Dust count={22} opacity={0.4} />
        <ReadabilityGradients />
        <Vignette strength={0.7} />
        <BigReveal word="DEFY" at={T.defy} until={SCENES[1].start - 0.05} color="red" top={560} />
        <YearStamp year="2026" label="WARSH SWORN IN · FED CHAIR" from={T.may + 0.1} to={T.pres - 0.2} top={300} />
        <BigReveal word="3.8%" at={T.pct38} until={T.sept - 0.1} color="red" top={520} />
        <Stamp text="RATE HIKE" at={T.raised} until={T.answer - 0.1} top={560} />
        <QuoteCard at={T.q1} until={T.markets - 0.15} />
        <OddsPanel from={SCENES[6].start} at={T.pct96} until={T.before - 0.15} />
        <YearStamp year="1971" label="NIXON VS. THE FED" from={T.y1971 + 0.1} to={T.followed - 0.2} top={300} />
        <RiseChart at={T.decade} until={T.wed2 - 0.1} label="13.5%" sub="US INFLATION BY 1980" />
        <YearStamp year="2 PM" label="WEDNESDAY · EASTERN" from={T.wed2 + 0.1} to={T.numbers - 0.1} top={300} />
        <Captions words={words} hidePhrases={[P.defy, P.q1, P.q2]}
          red={/^(defy|raised|rates|hike|inflation|runaway|gave|giant|unthinkable)/i}
          gold={/^(obey|warsh|federal|reserve|white|house|96%|3\.8%|1971|wednesday|numbers|president|boom|cheap|2)/i} />
        <Flash at={T.defy} color={RED} peak={0.5} dur={0.35} />
        <Flash at={T.pct96} color="#FFE7A3" peak={0.4} />
        <Flash at={T.numbers} color="#FFF3D0" peak={0.45} />
        <Flash at={T.which} color="#FFE7A3" peak={0.5} />
      </AbsoluteFill>
      <FilmGrain opacity={0.1} />
      <Watermark until={END} />
      <ProgressBar total={END} />
      <SoundDesign />
    </AbsoluteFill>
  );
};
