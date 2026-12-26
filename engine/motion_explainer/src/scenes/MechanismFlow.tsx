import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SingleLineCaption, TimedCaption } from "../components/SingleLineCaption";

export interface MechanismNode {
  id: string;
  label: string;
  sublabel?: string;
  alert?: boolean;
}

export interface MechanismFlowProps {
  title: string;
  nodes: MechanismNode[];
  caption?: string;
  captions?: TimedCaption[];
}

/**
 * Scene 6: MechanismFlow
 * Progressive causal/pathological cascade (e.g. Entorhinal Cortex -> Hippocampus -> Neocortex)
 * with animated glowing signal pulses traveling sequentially along connecting paths.
 */
export const MechanismFlow: React.FC<MechanismFlowProps> = ({
  title,
  nodes,
  caption = "",
  captions = [],
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const count = Math.max(1, nodes.length);
  const startX = 240;
  const endX = 1680;
  const stepX = count > 1 ? (endX - startX) / (count - 1) : 0;
  const cy = 520;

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

      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        {nodes.map((node, i) => {
          const x = startX + i * stepX;
          const prog = spring({ frame: frame - i * 28, fps, config: { damping: 16, stiffness: 95 } });
          const nextX = startX + (i + 1) * stepX;
          const edgeP = interpolate(frame, [i * 28 + 16, i * 28 + 44], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const pulseT = ((frame - i * 20) % 45) / 45;
          const pulseX = x + 155 + (nextX - x - 310) * Math.max(0, pulseT);
          const borderCol = node.alert ? "#F97316" : "#38BDF8";

          return (
            <g key={node.id}>
              {i < count - 1 ? (
                <>
                  <line
                    x1={x + 155}
                    y1={cy}
                    x2={x + 155 + (nextX - x - 310) * edgeP}
                    y2={cy}
                    stroke="#F97316"
                    strokeWidth={6}
                    strokeLinecap="round"
                  />
                  {edgeP >= 0.95 ? <circle cx={pulseX} cy={cy} r={10} fill="#FDE68A" /> : null}
                </>
              ) : null}

              <g opacity={prog} transform={`translate(0, ${(1 - prog) * 30})`}>
                <rect
                  x={x - 155}
                  y={cy - 110}
                  width={310}
                  height={220}
                  rx={24}
                  fill={node.alert ? "rgba(249,115,22,0.16)" : "rgba(15,23,42,0.92)"}
                  stroke={borderCol}
                  strokeWidth={node.alert ? 4.5 : 3}
                />
                <text x={x} y={cy - 44} textAnchor="middle" fill={borderCol} fontSize={22} fontWeight={900}>
                  STAGE {i + 1}
                </text>
                <text x={x} y={cy + 8} textAnchor="middle" fill="#FFFBEB" fontSize={34} fontWeight={900}>
                  {node.label}
                </text>
                {node.sublabel ? (
                  <text x={x} y={cy + 56} textAnchor="middle" fill="#CBD5E1" fontSize={22} fontWeight={700}>
                    {node.sublabel}
                  </text>
                ) : null}
              </g>
            </g>
          );
        })}
      </svg>

      <SingleLineCaption captions={captions} frame={frame} fallbackText={caption} />
    </AbsoluteFill>
  );
};
