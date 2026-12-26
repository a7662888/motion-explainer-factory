import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SingleLineCaption, TimedCaption } from "../components/SingleLineCaption";

export interface EvidenceZoomProps {
  keyword: string;
  sourceLabel: string;
  imageUrl?: string;
  focusX: number;
  focusY: number;
  focusW: number;
  focusH: number;
  caption?: string;
  captions?: TimedCaption[];
}

/**
 * Scene 1: EvidenceZoom
 * Pure-dark (#07080B) canvas -> real webpage/PubMed screenshot enters ->
 * surrounding region dims -> #F97316 orange spotlight locks on and zooms smoothly.
 */
export const EvidenceZoom: React.FC<EvidenceZoomProps> = ({
  keyword,
  sourceLabel,
  imageUrl = "",
  focusX,
  focusY,
  focusW,
  focusH,
  caption = "",
  captions = [],
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 110 } });
  const zoomP = interpolate(frame, [32, 85], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const scale = interpolate(zoomP, [0, 1], [0.95, 1.26]);
  const dim = interpolate(zoomP, [0, 1], [0, 0.72]);
  const hdrOpacity = interpolate(frame, [10, 28], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#07080B",
        fontFamily: '"Noto Sans TC", "Microsoft JhengHei", sans-serif',
        color: "#F8FAFC",
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 42,
          left: 68,
          right: 68,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          opacity: hdrOpacity,
          zIndex: 15,
        }}
      >
        <div style={{ fontSize: 44, fontWeight: 900, letterSpacing: 0.8 }}>{keyword}</div>
        <div
          style={{
            fontSize: 22,
            fontWeight: 800,
            color: "#F97316",
            border: "2px solid rgba(249,115,22,0.55)",
            backgroundColor: "rgba(249,115,22,0.12)",
            padding: "8px 18px",
            borderRadius: 999,
          }}
        >
          {sourceLabel}
        </div>
      </div>

      <div
        style={{
          position: "relative",
          width: 1440,
          height: 780,
          borderRadius: 20,
          overflow: "hidden",
          border: "2px solid rgba(255,255,255,0.14)",
          transform: `translateY(${(1 - enter) * 44}px) scale(${scale})`,
          transformOrigin: `${focusX}% ${focusY}%`,
          boxShadow: "0 30px 90px rgba(0,0,0,0.75)",
          backgroundColor: "#0F172A",
        }}
      >
        {imageUrl ? (
          <img src={imageUrl} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
        ) : (
          <div
            style={{
              width: "100%",
              height: "100%",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 14,
              color: "#94A3B8",
              fontSize: 30,
              fontWeight: 700,
            }}
          >
            <div>真實 PubMed / 官網截圖插槽（Playwright 擷取）</div>
            <div style={{ fontSize: 22, color: "#64748B" }}>{sourceLabel}</div>
          </div>
        )}
        <div style={{ position: "absolute", inset: 0, backgroundColor: `rgba(7,8,11,${dim})` }} />
        <div
          style={{
            position: "absolute",
            left: `${focusX - focusW / 2}%`,
            top: `${focusY - focusH / 2}%`,
            width: `${focusW}%`,
            height: `${focusH}%`,
            border: "5px solid #F97316",
            borderRadius: 12,
            boxShadow: "0 0 40px rgba(249,115,22,0.6)",
            opacity: zoomP,
          }}
        />
      </div>

      <SingleLineCaption captions={captions} frame={frame} fallbackText={caption} />
    </AbsoluteFill>
  );
};
