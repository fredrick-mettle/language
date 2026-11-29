import { ImageResponse } from "next/og";

export const alt = "Lingua — learn a language, one small win at a time";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const GLOBE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="18" fill="#d6f45f"/><g fill="none" stroke="#0c0f04" stroke-width="3.4"><circle cx="32" cy="32" r="18"/><ellipse cx="32" cy="32" rx="8.4" ry="18"/><path d="M14.6 25.5h34.8M14.6 38.5h34.8" stroke-linecap="round"/></g></svg>`;
const GLOBE_URL = `data:image/svg+xml;base64,${Buffer.from(GLOBE).toString("base64")}`;

const LANGS = [
  { code: "Es", from: "#ffb020", to: "#ff5a3c" },
  { code: "Fr", from: "#4f8dff", to: "#8b5cf6" },
  { code: "Ja", from: "#ff6fae", to: "#ff4d6d" },
  { code: "Ar", from: "#22c55e", to: "#0ea5a4" },
  { code: "Sw", from: "#fb923c", to: "#f59e0b" },
  { code: "Tw", from: "#eab308", to: "#22c55e" },
];

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0a0b0f",
          color: "#f6f4ee",
          padding: "64px 72px",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: -160,
            right: -120,
            width: 520,
            height: 520,
            borderRadius: 999,
            background: "rgba(214,244,95,0.12)",
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: -200,
            left: 260,
            width: 480,
            height: 480,
            borderRadius: 999,
            background: "rgba(79,141,255,0.10)",
            display: "flex",
          }}
        />

        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={GLOBE_URL} width={58} height={58} alt="" style={{ borderRadius: 18 }} />
          <div style={{ display: "flex", fontSize: 40, fontWeight: 600, letterSpacing: -1 }}>
            lingua<span style={{ color: "#d6f45f" }}>.</span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", maxWidth: 760 }}>
          <div
            style={{
              display: "flex",
              alignSelf: "flex-start",
              fontSize: 22,
              color: "#d6f45f",
              border: "1px solid rgba(214,244,95,0.35)",
              background: "rgba(214,244,95,0.08)",
              borderRadius: 999,
              padding: "8px 20px",
              marginBottom: 26,
            }}
          >
            6 languages · 36 lessons · free forever
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: 80,
              fontWeight: 600,
              lineHeight: 1.03,
              letterSpacing: -3,
            }}
          >
            <span>The whole world</span>
            <span style={{ display: "flex" }}>
              <span>is a&nbsp;</span>
              <span style={{ color: "#d6f45f" }}>conversation.</span>
            </span>
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 22,
              fontSize: 25,
              lineHeight: 1.4,
              color: "#9b9dac",
              maxWidth: 720,
            }}
          >
            Short, audio-rich lessons in six languages — with reviews that
            make words stick.
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", gap: 14 }}>
            {LANGS.map((language) => (
              <div
                key={language.code}
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 18,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#12140a",
                  fontSize: 23,
                  fontWeight: 700,
                  background: `linear-gradient(140deg, ${language.from}, ${language.to})`,
                }}
              >
                {language.code}
              </div>
            ))}
          </div>
          <div style={{ display: "flex", fontSize: 24, color: "#6d7080" }}>
            Start with one small win.
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
