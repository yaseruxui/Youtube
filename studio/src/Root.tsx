import React from "react";
import { Composition } from "remotion";
import { Short01, durationOf, FPS } from "./short01/Short01";
import { Short02, SHORT02_DURATION } from "./short02/Short02";
import { Thumb02 } from "./short02/Thumb02";
import { Short03, SHORT03_DURATION } from "./short03/Short03";
import { Thumb03 } from "./short03/Thumb03";
import { Short03Gemini, GEMINI_DURATION } from "./short03/Short03Gemini";
import "@fontsource/anton/400.css";
import "@fontsource/cinzel/700.css";
import "@fontsource/cinzel/900.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/800.css";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Short01" component={Short01} durationInFrames={Math.round(durationOf("v1") * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ variant: "v1" as const }} />
    <Composition id="Short01v2" component={Short01} durationInFrames={Math.round(durationOf("v2") * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ variant: "v2" as const }} />
    <Composition id="Short02" component={Short02} durationInFrames={Math.round(SHORT02_DURATION * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Short03" component={Short03} durationInFrames={Math.round(SHORT03_DURATION * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Short03Gemini" component={Short03Gemini} durationInFrames={Math.round(GEMINI_DURATION * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Short03GeminiCaptions" component={Short03Gemini} durationInFrames={Math.round(GEMINI_DURATION * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ captions: true }} />
    <Composition id="Thumb03" component={Thumb03} durationInFrames={1} fps={FPS} width={1080} height={1920} />
    <Composition id="Thumb02" component={Thumb02} durationInFrames={1} fps={FPS} width={1080} height={1920} defaultProps={{ bg: "eagle" as const }} />
  </>
);
