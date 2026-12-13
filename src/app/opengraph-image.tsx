import { ImageResponse } from "next/og";

export const alt = "Ilaria Ferrari, giornalista e divulgatrice";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 90, background: "linear-gradient(120deg,#dcebdd,#e2eef4)", color: "#1c2a26", fontFamily: "serif" }}>
        <div style={{ fontSize: 110, fontWeight: 700 }}>Ilaria Ferrari</div>
        <div style={{ fontSize: 48, fontStyle: "italic", marginTop: 10 }}>Giornalista e divulgatrice</div>
        <div style={{ fontSize: 30, marginTop: 40, color: "#2f6b55" }}>Articoli · Podcast · Progetti di divulgazione</div>
      </div>
    ),
    size,
  );
}
