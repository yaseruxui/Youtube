import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { GOLD, RED, goldGrad, redGrad } from "../theme";

const grad = (g: string): React.CSSProperties => ({ backgroundImage: g, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" });

export const Thumb03: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Img src={staticFile("thumb/gold-crack.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover",
      filter: "contrast(1.15) saturate(1.2) brightness(1.0)", transform: "scale(1.15) translateY(60px)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.3) 32%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.35) 62%, rgba(0,0,0,0.92) 100%)" }} />
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top: 170, textAlign: "center", width: 1000 }}>
        <div style={{ display: "inline-block", background: RED, color: "#fff", fontFamily: "Inter", fontWeight: 800, fontSize: 40, letterSpacing: 6,
          padding: "12px 30px", borderRadius: 10, boxShadow: "0 8px 30px rgba(224,49,43,0.5)" }}>FED DECISION · WEDNESDAY</div>
        <div style={{ marginTop: 26, fontFamily: "Anton", fontSize: 150, lineHeight: 1, color: "#fff",
          WebkitTextStroke: "3px rgba(0,0,0,0.8)", textShadow: "0 8px 0 rgba(0,0,0,0.6), 0 0 40px rgba(0,0,0,0.8)" }}>
          GOLD <span style={{ color: RED, WebkitTextStroke: "3px rgba(40,0,0,0.9)", textShadow: "0 8px 0 rgba(0,0,0,0.6), 0 0 40px rgba(224,49,43,0.8)" }}>-37%</span>
        </div>
      </div>
      <div style={{ position: "absolute", bottom: 230, textAlign: "center", width: 1040 }}>
        <div style={{ fontFamily: "Anton", fontSize: 100, lineHeight: 1, color: "#EDE3CF", textShadow: "0 6px 20px #000" }}>ONE DECISION COULD</div>
        <div style={{ fontFamily: "Anton", fontSize: 230, lineHeight: 1, whiteSpace: "nowrap", ...grad(goldGrad), transform: "rotate(-3deg)",
          filter: "drop-shadow(0 0 40px rgba(242,193,78,0.75)) drop-shadow(0 10px 0 rgba(0,0,0,0.7))" }}>FLIP IT</div>
      </div>
      <div style={{ position: "absolute", bottom: 120, display: "flex", alignItems: "center", gap: 16 }}>
        <Img src={staticFile("logo.png")} style={{ width: 64, height: 64, borderRadius: "50%" }} />
        <span style={{ fontFamily: "Cinzel", fontWeight: 900, fontSize: 42, letterSpacing: 8, color: GOLD }}>ASCENDFALL</span>
      </div>
    </AbsoluteFill>
  </AbsoluteFill>
);
