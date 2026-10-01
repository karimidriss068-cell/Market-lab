import { ImageResponse } from "next/og";

export const alt = "Market Lab — learn to read the market with real data";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Link-preview card (LinkedIn, Slack, etc.): same near-black / navy / off-white palette as the app.
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "linear-gradient(135deg, #05070B 0%, #0A1220 55%, #0F1A2E 100%)",
          color: "#C7D0E0",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 30, color: "#7C8AA0", letterSpacing: 4 }}>
          MARKET RESEARCH · LEARNING · PLANNING
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 132, fontWeight: 600, color: "#FFFFFF", letterSpacing: -3, lineHeight: 1 }}>Market Lab</div>
          <div style={{ marginTop: 28, fontSize: 44, lineHeight: 1.25, maxWidth: 940 }}>
            Learn to read the market with real data — and see the reasoning behind every signal.
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 28, color: "#7C8AA0" }}>
          <span>Charts · Backtests · Portfolio risk · Planning</span>
          <span>Not investment advice</span>
        </div>
      </div>
    ),
    size
  );
}
