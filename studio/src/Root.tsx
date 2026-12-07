import React from "react";
import { Composition } from "remotion";
import { Short01, durationOf, FPS } from "./short01/Short01";
import "@fontsource/anton/400.css";
import "@fontsource/cinzel/700.css";
import "@fontsource/cinzel/900.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/800.css";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Short01" component={Short01} durationInFrames={Math.round(durationOf("v1") * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ variant: "v1" as const }} />
    <Composition id="Short01v2" component={Short01} durationInFrames={Math.round(durationOf("v2") * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ variant: "v2" as const }} />
  </>
);
