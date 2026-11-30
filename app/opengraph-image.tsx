import { ImageResponse } from "next/og";

/** The picture Facebook, Messenger and WhatsApp show when someone shares a link to the shop (pages without their own). */
export const alt = "I Love Decants: authentic perfume decants in Bangladesh";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 90, background: "linear-gradient(145deg, #ead2d4, #fbf8f3)", color: "#352e30" }}>
      <div style={{ fontSize: 92, fontWeight: 700 }}>I Love Decants</div>
      <div style={{ fontSize: 40, color: "#9f5f73", marginTop: 12, letterSpacing: 4 }}>PAY LESS, HAVE MORE!</div>
      <div style={{ fontSize: 34, color: "#746b6d", marginTop: 56 }}>Authentic perfume decants from 3 ml · Cash on delivery across Bangladesh</div>
    </div>,
    size,
  );
}
