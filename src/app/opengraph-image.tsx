import { ImageResponse } from "next/og";

export const alt = "Elliptic Curve Labs — Elliptic Curves on Solana";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

function ECLMark() {
 return <svg width="80" height="80" viewBox="0 0 64 64" fill="none">
<g transform="rotate(-38 32 32)"><path fill="#64efc0" d="M3 32C3 16 16 3 32 3C44 3 55 11 59 22C52 12 43 8 32 8C17 8 7 18 3 32Z"/><ellipse cx="32" cy="32" rx="24" ry="11" fill="none" stroke="#c2ffed" strokeWidth="3.2"/><path fill="#23b7ae" d="M61 32C61 48 48 61 32 61C20 61 9 53 5 42C12 52 21 56 32 56C47 56 57 46 61 32Z"/></g></svg>;
}

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        alignItems: "stretch",
        background: "#080d0e",
        color: "#effbf7",
        display: "flex",
        flexDirection: "column",
        fontFamily: "Arial, sans-serif",
        height: "100%",
        justifyContent: "space-between",
        overflow: "hidden",
        padding: "58px 68px",
        position: "relative",
        width: "100%",
      }}
    >
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 70% 45%, rgba(35,183,174,.30), transparent 38%), linear-gradient(rgba(100,239,192,.08) 1px, transparent 1px), linear-gradient(90deg, rgba(100,239,192,.08) 1px, transparent 1px)", backgroundSize: "auto, 52px 52px, 52px 52px" }} />
      <div style={{ alignItems: "center", display: "flex", gap: 18 }}>
        <ECLMark />
        <div style={{ display: "flex", fontSize: 48, fontWeight: 700, letterSpacing: "-2.8px" }}>
          Elliptic Curve<span style={{ color: "#64efc0", marginLeft: 10 }}>Labs</span>
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 24, maxWidth: 920 }}>
        <div style={{ color: "#64efc0", display: "flex", fontSize: 19, letterSpacing: "4px", textTransform: "uppercase" }}>Solana · Post-quantum research</div>
        <div style={{ display: "flex", fontSize: 76, fontWeight: 700, letterSpacing: "-4px", lineHeight: 1.02 }}>Elliptic Curves on Solana.</div>
      </div>
      <div style={{ color: "#adc5bf", display: "flex", fontSize: 20, justifyContent: "space-between" }}>
        <span>Ed25519 · ML-DSA · Signature verification</span>
        <span>Elliptic Curve Labs · Independent research</span>
      </div>
    </div>,
    size,
  );
}


