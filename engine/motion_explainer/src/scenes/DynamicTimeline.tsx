import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SingleLineCaption, TimedCaption } from "../components/SingleLineCaption";

export interface TimelineEvent {
  year: string;
  title: string;
  detail: string;
  active?: boolean;
}

export interface DynamicTimelineProps {
  title: string;
  events: TimelineEvent[];
  caption?: string;
  captions?: TimedCaption[];
}

/**
 * Scene 4: DynamicTimeline
 * Smooth horizontal camera pan across medical history or disease progression milestones,
 * lighting up each node sequentially in #F97316 orange while keeping past milestones crisp.
 */
export const DynamicTimeline: React.FC<DynamicTimelineProps> = ({
  title,
  events,
  caption = "",
  captions = [],
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const stepW = 430;
  const totalW = Math.max(1, events.length - 1) * stepW;
  const panX = interpolate(frame, [20, 180], [0, Math.max(0, totalW - 960)], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const lineW = interpolate(frame, [0, 140], [0, totalW + 240], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#07080B",
        fontFamily: '"Noto Sans TC", "Microsoft JhengHei", sans-serif',
        color: "#F8FAFC",
        overflow: "hidden",
      }}
    >
      <div style={{ position: "absolute", top: 48, left: 72, fontSize: 48, fontWeight: 900 }}>{title}</div>

      <div
        style={{
          position: "absolute",
          top: 320,
          left: 220,
          transform: `translateX(${-panX}px)`,
        }}
      >
        {/* Glowing horizontal timeline spine */}
        <div
          style={{
            position: "absolute",
            top: 170,
            left: 0,
            width: lineW,
            height: 6,
            background: "linear-gradient(90deg, #334155 0%, #F97316 80%, #FBBF24 100%)",
            borderRadius: 99,
          }}
        />

        {events.map((ev, i) => {
          const prog = spring({ frame: frame - i * 24, fps, config: { damping: 16, stiffness: 100 } });
          const x = i * stepW;
          const isHot = Boolean(ev.active) || i === events.length - 1;
          return (
            <div
              key={`${ev.year}-${i}`}
              style={{
                position: "absolute",
                left: x,
                top: 0,
                width: 370,
                opacity: prog,
                transform: `translateY(${(1 - prog) * 32}px)`,
              }}
            >
              <div
                style={{
                  display: "inline-block",
                  backgroundColor: isHot ? "#F97316" : "#1E293B",
                  color: isHot ? "#07080B" : "#FDE68A",
                  fontSize: 28,
                  fontWeight: 900,
                  padding: "6px 20px",
                  borderRadius: 999,
                  marginBottom: 16,
                }}
              >
                {ev.year}
              </div>
              <div
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: "50%",
                  backgroundColor: isHot ? "#F97316" : "#64748B",
                  border: "4px solid #07080B",
                  boxShadow: isHot ? "0 0 24px #F97316" : "none",
                  marginTop: 94,
                  marginBottom: 24,
                }}
              />
              <div
                style={{
                  backgroundColor: "rgba(15,23,42,0.92)",
                  border: `2.5px solid ${isHot ? "#F97316" : "#334155"}`,
                  borderRadius: 18,
                  padding: "20px 24px",
                }}
              >
                <div style={{ fontSize: 30, fontWeight: 900, color: "#FFFBEB", marginBottom: 8 }}>{ev.title}</div>
                <div style={{ fontSize: 22, color: "#CBD5E1", lineHeight: 1.45, fontWeight: 700 }}>{ev.detail}</div>
              </div>
            </div>
          );
        })}
      </div>

      <SingleLineCaption captions={captions} frame={frame} fallbackText={caption} />
    </AbsoluteFill>
  );
};
