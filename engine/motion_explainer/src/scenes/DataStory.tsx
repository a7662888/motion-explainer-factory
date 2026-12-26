import React from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SingleLineCaption, TimedCaption } from "../components/SingleLineCaption";

export interface DataBar {
  label: string;
  value: number;
  unit?: string;
  highlight?: boolean;
}

export interface DataStoryProps {
  title: string;
  source?: string;
  bars: DataBar[];
  caption?: string;
  captions?: TimedCaption[];
}

/**
 * Scene 5: DataStory
 * Progressive animated statistical comparison chart.
 * Anti-hallucination guard: if `source` is omitted, automatically displays
 * "示範數值，非研究數據" so illustrative numbers can never be mistaken for real study data.
 */
export const DataStory: React.FC<DataStoryProps> = ({
  title,
  source = "",
  bars,
  caption = "",
  captions = [],
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const maxVal = Math.max(100, ...bars.map((b) => b.value));
  const sourceBadge = source.trim() || "示範數值，非研究數據";
  const isDemo = !source.trim();

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#07080B",
        fontFamily: '"Noto Sans TC", "Microsoft JhengHei", sans-serif',
        color: "#F8FAFC",
        padding: "64px 110px 150px",
        justifyContent: "space-between",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 20 }}>
        <div style={{ fontSize: 48, fontWeight: 900 }}>{title}</div>
        <div
          style={{
            fontSize: 21,
            fontWeight: 800,
            padding: "8px 18px",
            borderRadius: 999,
            color: isDemo ? "#FDE68A" : "#38BDF8",
            backgroundColor: isDemo ? "rgba(245,158,11,0.14)" : "rgba(56,189,248,0.12)",
            border: `2px solid ${isDemo ? "rgba(245,158,11,0.45)" : "rgba(56,189,248,0.4)"}`,
          }}
        >
          {sourceBadge}
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 36 }}>
        {bars.map((b, i) => {
          const prog = spring({ frame: frame - i * 24, fps, config: { damping: 16, stiffness: 95 } });
          const curVal = Math.max(0, b.value * prog);
          const pct = Math.min(100, (curVal / maxVal) * 100);
          return (
            <div key={b.label} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 34, fontWeight: 800 }}>
                <span style={{ color: b.highlight ? "#F97316" : "#CBD5E1" }}>{b.label}</span>
                <span style={{ color: b.highlight ? "#FDE68A" : "#94A3B8" }}>
                  {Math.round(curVal)}
                  {b.unit || ""}
                </span>
              </div>
              <div style={{ width: "100%", height: 44, backgroundColor: "#141924", borderRadius: 12, overflow: "hidden" }}>
                <div
                  style={{
                    width: `${pct}%`,
                    height: "100%",
                    background: b.highlight
                      ? "linear-gradient(90deg, #EA580C 0%, #F97316 65%, #FBBF24 100%)"
                      : "#334155",
                    borderRadius: 12,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <SingleLineCaption captions={captions} frame={frame} fallbackText={caption} />
    </AbsoluteFill>
  );
};
