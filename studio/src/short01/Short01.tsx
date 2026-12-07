import React from "react";
import { AbsoluteFill, Html5Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { noise2D } from "@remotion/noise";
import dataV1 from "../data/short01-words.json";
import dataV2 from "../data/short01-v2-words.json";
import { SceneStack, Scene, Trans, Move } from "../fx/SceneStack";
import { Captions, Word } from "../fx/Captions";
import { FilmGrain, Vignette, ReadabilityGradients, LightLeak, Flash, Dust } from "../fx/Overlays";
import { YearStamp, MoneyCounter, StatChips, BigReveal, Timeline, Stamp, RiseChart, LocationPin, EndCard, Watermark, ProgressBar } from "../fx/Callouts";
import { RED, clamp } from "../theme";

export const FPS = 30;
export type Variant = "v1" | "v2";
export const durationOf = (v: Variant) => (v === "v1" ? 51.5 : dataV2.duration + 0.3);
export const SHORT01_DURATION = 51.5;

const build = (variant: Variant) => {
  const data = variant === "v1" ? dataV1 : dataV2;
  const OFF = variant === "v1" ? 0 : 2;
  const DUR = durationOf(variant);
  const words = data.words as Word[];
  const seg = data.segments as [number, number][];
  const pStart = (i: number) => seg[i + OFF][0];
  const wordAt = (re: RegExp, after = 0) => words.find((w) => w.start >= after && re.test(w.text))?.start ?? after;
  const boundary = (i: number) => (seg[i + OFF - 1][1] + seg[i + OFF][0]) / 2;
  const PLAN: [number, string, Move, Scene["tint"], Trans][] = [
    [0, "s01.jpg", "in", "gold", variant === "v1" ? "cut" : "whipL"],
    [2, "s02.jpg", "in", "gold", "whipL"],
    [3, "s03.jpg", "left", "none", "punch"],
    [4, "s04.jpg", "up", "blue", "flash"],
    [8, "s05.jpg", "in", "red", "dissolve"],
    [10, "s06.jpg", "right", "none", "glitch"],
    [12, "s07.jpg", "out", "blue", "whipR"],
    [13, "s08.jpg", "in", "red", "punch"],
    [15, "s09.jpg", "up", "red", "glitch"],
    [17, "s10.jpg", "out", "gold", "dissolve"],
    [20, "s11.jpg", "in", "none", "flash"],
  ];
  const main: Scene[] = PLAN.map(([p, src, move, tint, transIn], i) => ({
    src: `scenes/${src}`, move, tint, transIn,
    start: i === 0 && variant === "v1" ? 0 : boundary(p),
    end: i < PLAN.length - 1 ? boundary(PLAN[i + 1][0]) : DUR,
  }));
  const hookCut = variant === "v2" ? (seg[0][1] + seg[1][0]) / 2 : 0;
  const hook: Scene[] = variant === "v2" ? [
    { src: "scenes/s03.jpg", move: "in", tint: "gold", transIn: "cut", start: 0, end: hookCut },
    { src: "scenes/s08.jpg", move: "out", tint: "red", transIn: "glitch", start: hookCut, end: main[0].start },
  ] : [];
  const SCENES = [...hook, ...main];
  const S = (i: number) => main[i];
  const T = {
    hook2: variant === "v2" ? seg[1][0] : -10,
    offer: pStart(2),
    noDeal: wordAt(/room/i, pStart(3)),
    stores: pStart(5), customers: pStart(6), fees: pStart(7),
    calledStart: pStart(8), netflix: pStart(9),
    dvd: pStart(10), streaming: wordAt(/streaming/i, pStart(11)),
    tenYears: pStart(13), bankrupt: wordAt(/bankruptcy/i, pStart(14)),
    today: pStart(15), worth: pStart(16),
    andBB: pStart(17), oneStore: wordAt(/^one$/i, pStart(18)), oregon: pStart(19),
    rises: pStart(20), fall: pStart(21), follow: pStart(22),
  };
  const IMPACTS = [T.noDeal, T.netflix, T.bankrupt, T.oneStore, T.follow, ...(variant === "v2" ? [0.05, T.hook2] : [])];
  return { variant, DUR, words, SCENES, S, T, IMPACTS };
};
type Cfg = ReturnType<typeof build>;

const useShake = (IMPACTS: number[]) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  let amp = 0;
  for (const at of IMPACTS) if (t >= at && t < at + 0.6) amp = Math.max(amp, 26 * Math.exp(-7 * (t - at)));
  return { x: amp * noise2D("sx", f / 2.2, 0), y: amp * noise2D("sy", 0, f / 2.2), r: amp * 0.04 * noise2D("sr", f / 3, 1) };
};

const Leaks: React.FC<{ c: Cfg }> = ({ c }) => {
  const { SCENES, S, T, DUR } = c;
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const win = (a: number, b: number, peak: number) => interpolate(t, [a, a + 0.4, b - 0.4, b], [0, peak, peak, 0], clamp);
  const gold = Math.max(win(SCENES[0].start, SCENES[0].start + 2.2, 0.55), win(S(4).start - 0.6, S(4).start + 0.8, 0.5), win(S(9).start - 0.6, S(9).start + 1, 0.55), win(T.rises - 0.3, DUR + 1, 0.45), win(T.worth, T.worth + 2.5, 0.35));
  const red = Math.max(win(T.tenYears, T.today, 0.18), win(T.netflix - 0.1, T.netflix + 1, 0.5), win(T.hook2 - 0.1, T.hook2 + 1.6, 0.35));
  return (<><LightLeak intensity={gold} hue="gold" /><LightLeak intensity={red} hue="red" /></>);
};

const sfx = (name: string, at: number, volume = 1, key?: string) => (
  <Sequence key={key ?? `${name}${at}`} from={Math.max(0, Math.round(at * FPS))} layout="none">
    <Html5Audio src={staticFile(`audio/sfx/${name}.wav`)} volume={volume} />
  </Sequence>
);

const SoundDesign: React.FC<{ c: Cfg }> = ({ c }) => {
  const { SCENES, T, IMPACTS, variant } = c;
  return (
    <>
      <Html5Audio src={staticFile(variant === "v1" ? "audio/vo-short01.mp3" : "audio/vo-short01-v2.mp3")} volume={1} />
      <Html5Audio src={staticFile("audio/sfx/drone.wav")} volume={0.32} />
      {SCENES.slice(1).map((s) =>
        s.transIn === "glitch" ? sfx("glitch", s.start - 0.1, 0.5)
        : s.transIn === "flash" ? sfx("impact", s.start - 0.02, 0.45)
        : sfx("whoosh", s.start - 0.4, s.transIn === "dissolve" ? 0.3 : 0.6))}
      {sfx("click", T.offer + 1.4, 0.5)}
      {[T.stores, T.customers, T.fees, T.dvd, T.streaming].map((a) => sfx("click", a, 0.45))}
      {sfx("riser", T.netflix - 1.8, 0.55)}
      {[0, 0.85].map((d) => sfx("heartbeat", T.calledStart + d, 0.8, `hb${d}`))}
      {IMPACTS.map((a) => sfx("impact", a, 0.85))}
      {sfx("glitch", T.netflix, 0.6, "gnet")}
      {sfx("whoosh", T.fall + 0.55, 0.5, "wfall")}
    </>
  );
};

export const Short01: React.FC<{ variant?: Variant }> = ({ variant = "v1" }) => {
  const c = React.useMemo(() => build(variant), [variant]);
  const { S, T, words, DUR, SCENES } = c;
  const s = useShake(c.IMPACTS);
  const v2 = variant === "v2";
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `translate(${s.x}px,${s.y}px) rotate(${s.r}deg) scale(1.03)` }}>
        <SceneStack scenes={SCENES} />
        <Leaks c={c} />
        <Dust count={22} opacity={0.4} />
        <ReadabilityGradients />
        <Vignette strength={0.7} />
        {v2 ? <MoneyCounter to={50000000} from={0} instant until={SCENES[1].start} label="THEY LAUGHED AT" /> : null}
        <YearStamp year="2000" label="BLOCKBUSTER HQ · DALLAS" from={S(0).start + 0.15} to={S(1).start - 0.1} />
        <MoneyCounter to={50000000} from={T.offer + 0.1} until={S(2).start} label="THE OFFER" />
        <Stamp text="NO DEAL" at={T.noDeal} until={S(3).start} top={520} />
        <StatChips until={S(4).start - 0.1} items={[
          { at: T.stores, big: "1000s", small: "OF STORES" },
          { at: T.customers, big: "MILLIONS", small: "OF CUSTOMERS" },
          { at: T.fees, big: "BILLIONS", small: "FROM LATE FEES" },
        ]} />
        <BigReveal word="NETFLIX" at={T.netflix} until={S(5).start + 0.05} color="red" top={700} />
        <Timeline a="DVD BY MAIL" b="STREAMING" atA={T.dvd + 0.1} atB={T.streaming} until={S(6).start - 0.05} />
        <YearStamp year="2010" label="10 YEARS LATER" from={T.tenYears + 0.6} to={T.bankrupt - 0.3} red top={320} />
        <Stamp text="BANKRUPT" at={T.bankrupt} until={S(8).start} top={560} />
        <RiseChart at={T.worth} until={S(9).start} label="100s OF BILLIONS" sub="WHAT NETFLIX IS WORTH TODAY" />
        <LocationPin at={T.oneStore} until={S(10).start - 0.1} big="1 STORE LEFT" place="BEND, OREGON" />
        <EndCard l1={T.rises} l2={T.fall} logo={T.follow} end={v2 ? DUR + 5 : DUR} />
        <Captions words={words} hidePhrases={v2 ? [11, 22, 23] : [9, 20, 21, 22]} />
        <Flash at={S(3).start} color="#FFF3D0" />
        <Flash at={T.netflix} color={RED} peak={0.6} dur={0.45} />
        <Flash at={T.bankrupt} color={RED} peak={0.25} dur={0.25} />
        <Flash at={S(10).start} color="#FFE7A3" />
        <Flash at={T.follow} color="#FFE7A3" peak={0.7} />
        {v2 ? <Flash at={T.hook2} color={RED} peak={0.5} dur={0.35} /> : null}
      </AbsoluteFill>
      <FilmGrain opacity={0.1} />
      <Watermark until={T.rises} />
      <ProgressBar total={DUR} />
      <SoundDesign c={c} />
    </AbsoluteFill>
  );
};
