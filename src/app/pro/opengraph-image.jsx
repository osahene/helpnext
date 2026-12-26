import { ImageResponse } from "next/og";

// The picture shown when helpoohelp.com/pro is shared (WhatsApp, Facebook,
// X…). No prices: they're set in the admin portal and can change.
export const alt = "Help OO Help Pro — pay with Mobile Money";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  const lines = [
    "Start a journey with a duress PIN",
    "Daily check-in",
    "Recordings when an alert goes out",
    "More trusted contacts",
  ];
  return new ImageResponse(
    (
      <div style={{
        width: "100%", height: "100%", display: "flex", flexDirection: "column",
        background: "#0F1B3E", color: "#fff", padding: "64px 72px", fontFamily: "sans-serif",
      }}>
        <div style={{ fontSize: 76, fontWeight: 800, letterSpacing: 1 }}>HELP OO HELP PRO</div>
        <div style={{ fontSize: 36, color: "#F5A623", fontWeight: 700, marginTop: 8 }}>
          Safety Companion for every trip
        </div>
        <div style={{ display: "flex", flexDirection: "column", marginTop: 40 }}>
          {lines.map((line) => (
            <div key={line} style={{ display: "flex", fontSize: 34, marginBottom: 14 }}>
              <span style={{ color: "#F5A623", marginRight: 16 }}>✓</span>
              {line}
            </div>
          ))}
        </div>
        <div style={{
          display: "flex", marginTop: "auto", fontSize: 32, fontWeight: 700,
          background: "#F5A623", color: "#0F1B3E", padding: "14px 28px", borderRadius: 16, alignSelf: "flex-start",
        }}>
          Pay with Mobile Money · helpoohelp.com/pro
        </div>
      </div>
    ),
    size,
  );
}
