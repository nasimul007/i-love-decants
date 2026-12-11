import { ImageResponse } from "next/og";

/** PNG copy of app/icon.svg for iPhone home screens and browsers that skip SVG icons. */
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg, #9f5f73, #795060)", color: "#fff", fontSize: 112, fontFamily: "serif", paddingBottom: 8 }}>i</div>,
    size,
  );
}
