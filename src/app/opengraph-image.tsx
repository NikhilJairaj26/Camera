import { ImageResponse } from "next/og";

export const alt = "Aperture & Co. — Camera gear, chosen by people who shoot.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Static typographic card in the darkroom palette (no imagery, so nothing can look generated).
export default function OG() {
  const corner = (pos: Record<string, number>, b: Record<string, string>) => (
    <div style={{ position: "absolute", width: 36, height: 36, ...pos, ...b }} />
  );
  const line = "2px solid rgba(233,230,223,0.5)";
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-end",
        background: "#0B0B0C",
        color: "#E9E6DF",
        padding: 80,
        position: "relative",
      }}
    >
      {corner({ top: 32, left: 32 }, { borderTop: line, borderLeft: line })}
      {corner({ top: 32, right: 32 }, { borderTop: line, borderRight: line })}
      {corner({ bottom: 32, left: 32 }, { borderBottom: line, borderLeft: line })}
      {corner({ bottom: 32, right: 32 }, { borderBottom: line, borderRight: line })}
      <div
        style={{
          display: "flex",
          fontSize: 22,
          letterSpacing: 3,
          color: "#8A8F98",
          textTransform: "uppercase",
        }}
      >
        Kochi / Authorised dealer
      </div>
      <div
        style={{
          display: "flex",
          fontSize: 96,
          lineHeight: 0.95,
          letterSpacing: -3,
          fontWeight: 700,
          marginTop: 24,
          maxWidth: 900,
        }}
      >
        Camera gear, chosen by people who shoot.
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 40, fontSize: 26 }}>
        <div style={{ width: 14, height: 14, borderRadius: 7, background: "#E5432F" }} />
        Aperture &amp; Co.
      </div>
    </div>,
    size,
  );
}
