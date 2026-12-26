"""Compile any generic `script.json` (+ optional Whisper `voiceover_audit.json`) into a Remotion `motion_plan.json`.

Usage:
  python scripts/compile_motion_plan.py --script examples/demo-topic/script.json --out output/motion_plan.json
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path
from typing import Any


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--script", required=True, help="Path to script.json")
    ap.add_argument("--audit", default="", help="Optional path to voiceover_audit.json")
    ap.add_argument("--out", default="output/motion_plan.json", help="Output motion_plan.json path")
    ap.add_argument("--fps", type=int, default=30)
    args = ap.parse_args()

    script_p = Path(args.script)
    data = json.loads(script_p.read_text(encoding="utf-8-sig"))
    audit_beats: dict[str, Any] = {}
    if args.audit and Path(args.audit).exists():
        audit_beats = json.loads(Path(args.audit).read_text(encoding="utf-8")).get("beats", {})

    scenes = []
    for b in data.get("beats", []):
        bid = str(b["id"])
        aud = audit_beats.get(bid, {})
        dur = float(aud.get("duration") or max(6.0, len(str(b.get("text", ""))) / 4.8))
        frames = max(90, int(round(dur * args.fps)))
        caps = [
            {
                "text": str(c.get("text", "")),
                "startFrame": int(round(float(c.get("start", 0.0)) * args.fps)),
                "endFrame": int(round(float(c.get("end", dur)) * args.fps)),
            }
            for c in aud.get("captions", [])
        ]
        scenes.append({
            "id": bid,
            "scene": str(b.get("motion_scene") or "MechanismFlow"),
            "durationInFrames": frames,
            "props": {
                **dict(b.get("scene_props") or {}),
                "title": str(b.get("headline", "")),
                "keyword": str(b.get("headline", "")),
                "caption": str(b.get("text", ""))[:26],
                "captions": caps,
            },
        })

    out_p = Path(args.out)
    out_p.parent.mkdir(parents=True, exist_ok=True)
    out_p.write_text(json.dumps({"title": data.get("title", ""), "fps": args.fps, "scenes": scenes}, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"[ok] Compiled {len(scenes)} motion scenes -> {out_p} ({sum(s['durationInFrames'] for s in scenes)/args.fps:.1f}s)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
