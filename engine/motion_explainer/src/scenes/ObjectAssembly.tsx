import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SingleLineCaption, TimedCaption } from "../components/SingleLineCaption";

export interface AssemblyPart {
  label: string;
  sublabel?: string;
  highlight?: boolean;
}

export interface ObjectAssemblyProps {
  title: string;
  subtitle?: string;
  mode?: "assemble" | "disassemble";
  parts: AssemblyPart[];
  caption?: string;
  captions?: TimedCaption[];
}

/**
 * Scene 2: ObjectAssembly
 * Programmatic assembly/disassembly of neural/molecular components (neurons, receptors,
 * proteins, navigation modules) converging into a luminous central hub with spring physics.
 */
export const ObjectAssembly: React.FC<ObjectAssemblyProps> = ({
  title,
  subtitle = "",
  mode = "assemble",
  parts,
  caption = "",
  captions = [],
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cx = 960;
  const cy = 530;
  const count = Math.max(1, parts.length);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#07080B",
        fontFamily: '"Noto Sans TC", "Microsoft JhengHei", sans-serif',
        color: "#F8FAFC",
        overflow: "hidden",
      }}
    >
      <div style={{ position: "absolute", top: 46, left: 72, right: 72 }}>
        <div style={{ fontSize: 48, fontWeight: 900 }}>{title}</div>
        {subtitle ? <div style={{ fontSize: 24, color: "#94A3B8", marginTop: 6, fontWeight: 700 }}>{subtitle}</div> : null}
      </div>

      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        {/* Background subtle coordinate grid */}
        <circle cx={cx} cy={cy} r={280} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={2} strokeDasharray="8 10" />
        <circle cx={cx} cy={cy} r={160} fill="none" stroke="rgba(249,115,22,0.16)" strokeWidth={2} />

        {/* Central core node */}
        <circle
          cx={cx}
          cy={cy}
          r={68 + 6 * Math.sin(frame * 0.12)}
          fill="rgba(249,115,22,0.18)"
          stroke="#F97316"
          strokeWidth={4}
        />
        <text x={cx} y={cy + 10} textAnchor="middle" fill="#FFFBEB" fontSize={28} fontWeight={900}>
          核心迴路
        </text>

        {parts.map((part, i) => {
          const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
          const prog = spring({ frame: frame - i * 16, fps, config: { damping: 14, stiffness: 90 } });
          const startR = mode === "assemble" ? 470 : 185;
          const endR = mode === "assemble" ? 275 : 410;
          const r = interpolate(prog, [0, 1], [startR, endR]);
          const px = cx + Math.cos(angle) * r;
          const py = cy + Math.sin(angle) * r;
          const strokeCol = part.highlight ? "#F97316" : "#38BDF8";
          const lineProg = interpolate(frame, [i * 16 + 18, i * 16 + 42], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const lx = cx + (px - cx) * lineProg;
          const ly = cy + (py - cy) * lineProg;

          return (
            <g key={part.label} opacity={prog}>
              <line
                x1={cx}
                y1={cy}
                x2={lx}
                y2={ly}
                stroke={strokeCol}
                strokeWidth={part.highlight ? 5 : 3}
                strokeDasharray={part.highlight ? undefined : "8 8"}
                opacity={0.75}
              />
              <rect
                x={px - 170}
                y={py - 52}
                width={340}
                height={104}
                rx={18}
                fill={part.highlight ? "rgba(249,115,22,0.18)" : "rgba(15,23,42,0.92)"}
                stroke={strokeCol}
                strokeWidth={part.highlight ? 4 : 2.5}
              />
              <text x={px} y={py - 4} textAnchor="middle" fill="#FFFBEB" fontSize={30} fontWeight={900}>
                {part.label}
              </text>
              {part.sublabel ? (
                <text x={px} y={py + 30} textAnchor="middle" fill={part.highlight ? "#FDE68A" : "#94A3B8"} fontSize={21} fontWeight={700}>
                  {part.sublabel}
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>

      <SingleLineCaption captions={captions} frame={frame} fallbackText={caption} />
    </AbsoluteFill>
  );
};
