import React from "react";
import { Composition } from "remotion";
import { MotionExplainerVideo, PlannedScene } from "./compositions/MotionExplainerVideo";
import { DataStory } from "./scenes/DataStory";
import { DynamicTimeline } from "./scenes/DynamicTimeline";
import { EvidenceZoom } from "./scenes/EvidenceZoom";
import { MechanismFlow } from "./scenes/MechanismFlow";
import { ObjectAssembly } from "./scenes/ObjectAssembly";
import { SpatialJourney } from "./scenes/SpatialJourney";

const GENERIC_DEMO_SCENES: PlannedScene[] = [
  {
    id: "d01_spatial",
    scene: "SpatialJourney",
    durationInFrames: 300,
    props: {
      title: "為什麼手機導航離不開相對論？",
      regionLabel: "軌道原子鐘時間校正",
      subtitle: "Motion Explainer Factory · 3D 空間運鏡示範",
      caption: "如果 GPS 衛星不做相對論校正，每天定位會偏差超過 10 公里",
    },
  },
  {
    id: "d02_timeline",
    scene: "DynamicTimeline",
    durationInFrames: 300,
    props: {
      title: "從理論物理到口袋裡的衛星定位",
      events: [
        { year: "1905", title: "狹義相對論", detail: "高速運動會讓時間流逝略微變慢", active: false },
        { year: "1915", title: "廣義相對論", detail: "重力場較弱的高空時間流逝較快", active: false },
        { year: "1978", title: "首顆 GPS 衛星", detail: "發射前內建相對論頻率補償機制", active: true },
      ],
      caption: "百年物理公式，每天都在你打開地圖時默默運作",
    },
  },
  {
    id: "d03_evidence",
    scene: "EvidenceZoom",
    durationInFrames: 300,
    props: {
      keyword: "真實官方文件與文獻聚光放大",
      sourceLabel: "Official Documentation / Paper Slot",
      focusX: 50,
      focusY: 56,
      focusW: 74,
      focusH: 22,
      caption: "用聚光燈暗化非重點區域，讓觀眾一眼看見關鍵證據",
    },
  },
  {
    id: "d04_assembly",
    scene: "ObjectAssembly",
    durationInFrames: 300,
    props: {
      title: "定位系統四大核心模組組裝",
      subtitle: "各元件隨旁白逐步進場連線",
      mode: "assemble",
      parts: [
        { label: "軌道衛星群", sublabel: "發射精準時間訊號", highlight: true },
        { label: "星載原子鐘", sublabel: "奈秒級時間基準", highlight: true },
        { label: "地面控制站", sublabel: "持續同步軌道參數", highlight: false },
        { label: "手機接收器", sublabel: "三角定位反推座標", highlight: false },
      ],
      caption: "四個模組精密協作，才能把定位誤差壓在數公尺內",
    },
  },
  {
    id: "d05_data",
    scene: "DataStory",
    durationInFrames: 300,
    props: {
      title: "概念比較示範圖表（未附來源自動加註）",
      source: "",
      bars: [
        { label: "組別 A", value: 35, highlight: false },
        { label: "組別 B", value: 52, highlight: false },
        { label: "組別 C", value: 88, highlight: true },
      ],
      caption: "數據隨旁白逐步長出，並強制標示來源或示範警語",
    },
  },
  {
    id: "d06_mechanism",
    scene: "MechanismFlow",
    durationInFrames: 300,
    props: {
      title: "因果推演流程示範",
      nodes: [
        { id: "n1", label: "高空弱重力", sublabel: "衛星時鐘每天快 45 微秒", alert: true },
        { id: "n2", label: "高速繞行", sublabel: "衛星時鐘每天慢 7 微秒", alert: false },
        { id: "n3", label: "淨效應 +38 微秒", sublabel: "必須校正才能精準導航", alert: true },
      ],
      caption: "畫面本身負責解釋因果，旁白只需輕鬆帶領觀眾理解",
    },
  },
];

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Demo60s"
        component={MotionExplainerVideo}
        durationInFrames={1800}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ scenes: GENERIC_DEMO_SCENES }}
      />
      <Composition id="EvidenceZoom" component={EvidenceZoom} durationInFrames={300} fps={30} width={1920} height={1080} defaultProps={GENERIC_DEMO_SCENES[2].props as any} />
      <Composition id="ObjectAssembly" component={ObjectAssembly} durationInFrames={300} fps={30} width={1920} height={1080} defaultProps={GENERIC_DEMO_SCENES[3].props as any} />
      <Composition id="SpatialJourney" component={SpatialJourney} durationInFrames={300} fps={30} width={1920} height={1080} defaultProps={GENERIC_DEMO_SCENES[0].props as any} />
      <Composition id="DynamicTimeline" component={DynamicTimeline} durationInFrames={300} fps={30} width={1920} height={1080} defaultProps={GENERIC_DEMO_SCENES[1].props as any} />
      <Composition id="DataStory" component={DataStory} durationInFrames={300} fps={30} width={1920} height={1080} defaultProps={GENERIC_DEMO_SCENES[4].props as any} />
      <Composition id="MechanismFlow" component={MechanismFlow} durationInFrames={300} fps={30} width={1920} height={1080} defaultProps={GENERIC_DEMO_SCENES[5].props as any} />
    </>
  );
};
