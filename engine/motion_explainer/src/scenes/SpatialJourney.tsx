import React, { useMemo } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { SingleLineCaption, TimedCaption } from "../components/SingleLineCaption";

export interface SpatialJourneyProps {
  title: string;
  regionLabel: string;
  subtitle?: string;
  caption?: string;
  captions?: TimedCaption[];
}

/**
 * Scene 3: SpatialJourney
 * Deterministic 3D spatial brain/hippocampus camera orbit & push-in rendered on pure-dark
 * canvas (works reliably in both headless CPU CI and GPU environments, ready to swap in
 * Three.js GLTF meshes whenever custom models are supplied).
 */
export const SpatialJourney: React.FC<SpatialJourneyProps> = ({
  title,
  regionLabel,
  subtitle = "",
  caption = "",
  captions = [],
}) => {
  const frame = useCurrentFrame();

  // Deterministic 3D cortical shell + C-shaped hippocampus points
  const points = useMemo(() => {
    const pts: Array<{ x: number; y: number; z: number; core: boolean }> = [];
    // Cortical shell ellipsoid
    for (let i = 0; i < 160; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / 160);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      pts.push({
        x: Math.sin(phi) * Math.cos(theta) * 260,
        y: Math.cos(phi) * 190,
        z: Math.sin(phi) * Math.sin(theta) * 210,
        core: false,
      });
    }
    // Glowing C-shaped hippocampus / entorhinal core
    for (let j = 0; j < 44; j++) {
      const t = (j / 43) * Math.PI * 1.15 - 0.3;
      pts.push({
        x: Math.cos(t) * 95 - 15,
        y: Math.sin(t) * 70 + 25,
        z: Math.sin(t * 2) * 35,
        core: true,
      });
    }
    return pts;
  }, []);

  const yaw = interpolate(frame, [0, 180], [-0.45, 0.55], { extrapolateRight: "extend" });
  const zoom = interpolate(frame, [0, 120], [1.0, 1.55], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const labelOpacity = interpolate(frame, [35, 60], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const projected = points
    .map((p) => {
      const rx = p.x * Math.cos(yaw) - p.z * Math.sin(yaw);
      const rz = p.x * Math.sin(yaw) + p.z * Math.cos(yaw);
      const perspective = (680 / (680 - rz)) * zoom;
      return {
        sx: 960 + rx * perspective,
        sy: 530 + p.y * perspective,
        depth: rz,
        r: (p.core ? 7.5 : 3.2) * perspective,
        core: p.core,
      };
    })
    .sort((a, b) => a.depth - b.depth);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#07080B",
        fontFamily: '"Noto Sans TC", "Microsoft JhengHei", sans-serif',
        color: "#F8FAFC",
        overflow: "hidden",
      }}
    >
      <div style={{ position: "absolute", top: 46, left: 72, right: 72, zIndex: 10 }}>
        <div style={{ fontSize: 48, fontWeight: 900 }}>{title}</div>
        {subtitle ? <div style={{ fontSize: 24, color: "#94A3B8", marginTop: 6, fontWeight: 700 }}>{subtitle}</div> : null}
      </div>

      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <defs>
          <radialGradient id="coreGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(249,115,22,0.34)" />
            <stop offset="100%" stopColor="rgba(7,8,11,0)" />
          </radialGradient>
        </defs>
        <circle cx={960} cy={530} r={340 * zoom} fill="url(#coreGlow)" />

        {projected.map((pt, idx) => (
          <circle
            key={idx}
            cx={pt.sx}
            cy={pt.sy}
            r={pt.r}
            fill={pt.core ? "#F97316" : "#38BDF8"}
            opacity={pt.core ? 0.92 : interpolate(pt.depth, [-260, 260], [0.18, 0.72])}
          />
        ))}

        {/* Target anatomical callout */}
        <g opacity={labelOpacity}>
          <line x1={1035} y1={520} x2={1280} y2={380} stroke="#F97316" strokeWidth={3.5} />
          <circle cx={1035} cy={520} r={10} fill="#F97316" />
          <rect x={1280} y={335} width={440} height={88} rx={16} fill="rgba(15,23,42,0.92)" stroke="#F97316" strokeWidth={3} />
          <text x={1500} y={390} textAnchor="middle" fill="#FFFBEB" fontSize={32} fontWeight={900}>
            {regionLabel}
          </text>
        </g>
      </svg>

      <SingleLineCaption captions={captions} frame={frame} fallbackText={caption} />
    </AbsoluteFill>
  );
};
