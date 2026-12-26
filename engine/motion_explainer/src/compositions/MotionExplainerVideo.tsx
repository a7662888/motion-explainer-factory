import React from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from "remotion";
import { DataStory } from "../scenes/DataStory";
import { DynamicTimeline } from "../scenes/DynamicTimeline";
import { EvidenceZoom } from "../scenes/EvidenceZoom";
import { MechanismFlow } from "../scenes/MechanismFlow";
import { ObjectAssembly } from "../scenes/ObjectAssembly";
import { SpatialJourney } from "../scenes/SpatialJourney";

export type SceneType =
  | "EvidenceZoom"
  | "ObjectAssembly"
  | "SpatialJourney"
  | "DynamicTimeline"
  | "DataStory"
  | "MechanismFlow";

export interface PlannedScene {
  id: string;
  scene: SceneType;
  durationInFrames: number;
  props: Record<string, unknown>;
}

const CameraTransitionWrap: React.FC<{ durationInFrames: number; children: React.ReactNode }> = ({
  durationInFrames,
  children,
}) => {
  const frame = useCurrentFrame();
  const fadeIn = interpolate(frame, [0, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const fadeOut = interpolate(frame, [durationInFrames - 12, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const scaleIn = interpolate(frame, [0, 14], [1.03, 1.0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ opacity: Math.min(fadeIn, fadeOut), transform: `scale(${scaleIn})` }}>
      {children}
    </AbsoluteFill>
  );
};

/**
 * Master Neuro Video Factory 2.0 Composition:
 * Chains any sequence of the 6 full-screen programmatic scenes with smooth cross-scene camera continuity.
 */
export const MotionExplainerVideo: React.FC<{ scenes: PlannedScene[] }> = ({ scenes }) => {
  let cursor = 0;

  return (
    <AbsoluteFill style={{ backgroundColor: "#07080B" }}>
      {scenes.map((s) => {
        const from = cursor;
        cursor += s.durationInFrames;
        const p = s.props as any;
        let inner: React.ReactNode = null;
        if (s.scene === "EvidenceZoom") inner = <EvidenceZoom {...p} />;
        else if (s.scene === "ObjectAssembly") inner = <ObjectAssembly {...p} />;
        else if (s.scene === "SpatialJourney") inner = <SpatialJourney {...p} />;
        else if (s.scene === "DynamicTimeline") inner = <DynamicTimeline {...p} />;
        else if (s.scene === "DataStory") inner = <DataStory {...p} />;
        else if (s.scene === "MechanismFlow") inner = <MechanismFlow {...p} />;

        return (
          <Sequence key={s.id} from={from} durationInFrames={s.durationInFrames}>
            <CameraTransitionWrap durationInFrames={s.durationInFrames}>{inner}</CameraTransitionWrap>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
