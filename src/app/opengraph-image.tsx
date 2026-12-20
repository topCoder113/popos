import { ImageResponse } from "next/og";
import BrandMark from "@/components/BrandMark";

export const alt = "clinIQ — Production-Grade AI/ML & Medical Informatics Infrastructure";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px",
          background: "#0B0F19",
          color: "#FAFAFB",
          fontFamily: "Arial",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            right: "-100px",
            top: "-180px",
            width: "520px",
            height: "520px",
            borderRadius: "260px",
            background: "#4F46E5",
            opacity: 0.14,
          }}
        />
        <BrandMark variant="dark" iconSize={54} wordmarkSize={34} />

        <div style={{ maxWidth: "980px", display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: "58px",
              lineHeight: 1.05,
              fontWeight: 700,
              letterSpacing: "-3px",
            }}
          >
            <div style={{ display: "flex" }}>Production-Grade AI/ML &amp;</div>
            <div style={{ display: "flex" }}>Medical Informatics Infrastructure</div>
          </div>
          <div style={{ display: "flex", fontSize: "22px", lineHeight: 1.5, color: "#94A3B8" }}>
            Engineered for accuracy, auditability, and regulated scale.
          </div>
        </div>

        <div style={{ display: "flex", gap: "12px" }}>
          {["HL7 FHIR R4", "Standards-based workflows", "Deployment review"].map((badge) => (
            <div
              key={badge}
              style={{
                display: "flex",
                border: "1px solid #334155",
                borderRadius: "999px",
                padding: "10px 16px",
                fontSize: "17px",
                color: "#67D8F0",
                background: "#111827",
              }}
            >
              {badge}
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
