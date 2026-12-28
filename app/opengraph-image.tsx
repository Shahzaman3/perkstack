import { ImageResponse } from "next/og";
export const size = { width: 1200, height: 630 };
export default function Image() {
  return new ImageResponse(
    <div
      style={{
        height: "100%",
        width: "100%",
        background: "#2053f5",
        color: "white",
        padding: 80,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <div style={{ fontSize: 56 }}>PerkStack</div>
      <div style={{ fontSize: 83, lineHeight: 1.08, letterSpacing: "-4px" }}>
        You’re probably paying for things you can get for free.
      </div>
    </div>,
    size,
  );
}
