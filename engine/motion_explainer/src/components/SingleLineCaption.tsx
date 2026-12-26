import React from "react";

export interface TimedCaption {
  text: string;
  startFrame: number;
  endFrame: number;
}

export const SingleLineCaption: React.FC<{
  captions: TimedCaption[];
  frame: number;
  fallbackText?: string;
}> = ({ captions, frame, fallbackText = "" }) => {
  const active = captions.find((c) => frame >= c.startFrame && frame <= c.endFrame);
  const text = active ? active.text : fallbackText;
  if (!text) return null;

  return (
    <div
      style={{
        position: "absolute",
        bottom: 54,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 40,
      }}
    >
      <div
        style={{
          backgroundColor: "rgba(12, 14, 20, 0.92)",
          border: "1.5px solid rgba(255, 255, 255, 0.12)",
          borderLeft: "8px solid #F97316",
          borderRadius: 14,
          padding: "13px 32px",
          fontSize: 38,
          fontWeight: 900,
          color: "#FFFBEB",
          letterSpacing: 0.5,
          boxShadow: "0 14px 36px rgba(0, 0, 0, 0.55)",
          maxWidth: 1680,
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
        }}
      >
        {text}
      </div>
    </div>
  );
};
