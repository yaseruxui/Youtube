import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { GOLD, RED, goldGrad, redGrad } from "../theme";

const grad = (g: string): React.CSSProperties => ({ backgroundImage: g, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" });

export const Thumb02: React.FC<{ bg: "eagle" | "blond" }> = ({ bg }) => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Img src={staticFile(`thumb/${bg}.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover",
      filter: "contrast(1.15) saturate(1.15) brightness(0.95)", transform: bg === "eagle" ? "scale(1.05)" : "scale(1.12) translateY(150px)" }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 30%, rgba(0,0,0,0.75) 100%)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.25) 30%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.3) 62%, rgba(0,0,0,0.92) 100%)" }} />
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top: 170, textAlign: "center", width: 1000 }}>
        <div style={{ display: "inline-block", background: RED, color: "#fff", fontFamily: "Inter", fontWeight: 800, fontSize: 40, letterSpacing: 6,
          padding: "12px 30px", borderRadius: 10, boxShadow: "0 8px 30px rgba(224,49,43,0.5)" }}>THE FED · WEDNESDAY</div>
        <div style={{ marginTop: 34, fontFamily: "Anton", fontSize: 124, lineHeight: 1.04, whiteSpace: "nowrap", color: "#fff", textTransform: "uppercase",
          WebkitTextStroke: "3px rgba(0,0,0,0.8)", textShadow: "0 8px 0 rgba(0,0,0,0.6), 0 0 40px rgba(0,0,0,0.8)" }}>
          Trump picked him<br />to <span style={{ color: GOLD }}>cut</span> rates.
        </div>
      </div>
      <div style={{ position: "absolute", bottom: 230, textAlign: "center", width: 1040 }}>
        <div style={{ fontFamily: "Anton", fontSize: 100, lineHeight: 1, color: "#EDE3CF", textShadow: "0 6px 20px #000" }}>HE'S ABOUT TO</div>
        <div style={{ fontFamily: "Anton", fontSize: 212, lineHeight: 1, whiteSpace: "nowrap", ...grad(redGrad), transform: "rotate(-3deg)",
          filter: "drop-shadow(0 0 40px rgba(224,49,43,0.75)) drop-shadow(0 10px 0 rgba(0,0,0,0.7))" }}>RAISE THEM</div>
      </div>
      <div style={{ position: "absolute", bottom: 120, display: "flex", alignItems: "center", gap: 16 }}>
        <Img src={staticFile("logo.png")} style={{ width: 64, height: 64, borderRadius: "50%" }} />
        <span style={{ fontFamily: "Cinzel", fontWeight: 900, fontSize: 42, letterSpacing: 8, color: GOLD }}>ASCENDFALL</span>
      </div>
    </AbsoluteFill>
  </AbsoluteFill>
);
