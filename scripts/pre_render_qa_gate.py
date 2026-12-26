"""Cross-platform Pre-Render Quality Gate for Motion Graphics Explainers.

Prevents common AI video production pitfalls before rendering MP4s:
  1. Pronunciation Dictionary & Heteronym Pre-Check
  2. OpenStreetMap Road-Snap Geometric Validation (max_dist <= 3.5 map units)
  3. Webpage / Paper Highlight Pixel Bounds, Ink Density (>= 2%), and Whisper [t0, t1] Sync
  4. Bilateral / Paired Bilingual Label Symmetry Check (LEFT X vs RIGHT X)
"""
from __future__ import annotations

import argparse
import json
import math
from pathlib import Path
from typing import Any


def seg_point_dist(px: float, py: float, ax: float, ay: float, bx: float, by: float) -> float:
    dx, dy = bx - ax, by - ay
    l2 = dx * dx + dy * dy
    if l2 <= 1e-12:
        return math.hypot(px - ax, py - ay)
    t = max(0.0, min(1.0, ((px - ax) * dx + (py - ay) * dy) / l2))
    return math.hypot(px - (ax + t * dx), py - (ay + t * dy))


def check_pronunciation_entries(
    beats: list[dict[str, Any]], entries: list[dict[str, Any]], engine: str = "edge"
) -> list[str]:
    """Return warnings if a beat's spoken 'say' text missed a configured pronunciation rule."""
    subs = [
        (e["src"], e["say"])
        for e in entries
        if e.get("kind", "sub") == "sub" and ("all" in e.get("engines", ["all"]) or engine in e.get("engines", []))
    ]
    subs.sort(key=lambda x: -len(x[0]))
    warnings: list[str] = []
    for b in beats:
        bid = str(b.get("id", "?"))
        txt = str(b.get("text", ""))
        say = str(b.get("say", txt))
        for src, rep in subs:
            if src in txt and rep not in say:
                warnings.append(f"{bid}: '{src}' -> '{rep}' missing in 'say'")
    return warnings


def check_osm_routes(
    routes: dict[str, list[list[float]]], streets: list[dict[str, Any]], max_allowed: float = 3.5
) -> dict[str, float]:
    """Assert every vertex and midpoint of every route lies within max_allowed of real OSM streets."""
    all_segs: list[tuple[float, float, float, float]] = []
    for s in streets:
        fp = s.get("p", [])
        for i in range(0, len(fp) - 2, 2):
            all_segs.append((float(fp[i]), float(fp[i + 1]), float(fp[i + 2]), float(fp[i + 3])))
    if not all_segs:
        raise AssertionError("No street segments found in map data")

    max_dists: dict[str, float] = {}
    for rname, pts in routes.items():
        if len(pts) < 2:
            raise AssertionError(f"Route '{rname}' has fewer than 2 points")
        max_d = 0.0
        for i, pt in enumerate(pts):
            x, y = float(pt[0]), float(pt[1])
            d_v = min(seg_point_dist(x, y, *seg) for seg in all_segs)
            max_d = max(max_d, d_v)
            if i + 1 < len(pts):
                nx, ny = float(pts[i + 1][0]), float(pts[i + 1][1])
                mx, my = 0.5 * (x + nx), 0.5 * (y + ny)
                d_m = min(seg_point_dist(mx, my, *seg) for seg in all_segs)
                max_d = max(max_d, d_m)
        if max_d > max_allowed:
            raise AssertionError(f"Route '{rname}' deviated from OSM streets: max_dist={max_d:.3f} > {max_allowed}")
        max_dists[rname] = round(max_d, 4)
    return max_dists


def check_highlights(
    highlights: list[dict[str, Any]], img_w: int, img_h: int, dur: float, gray_arr: Any = None
) -> None:
    """Validate pixel-exact [x, y, w, h] bounds, Whisper [t0, t1] sync, and optional ink density >= 2%."""
    for idx, hl in enumerate(highlights):
        if "px" not in hl or len(hl["px"]) != 4:
            raise AssertionError(f"Highlight #{idx} missing pixel box 'px: [x,y,w,h]'")
        x, y, w, h = [int(v) for v in hl["px"]]
        t0, t1 = float(hl["t0"]), float(hl["t1"])
        if not (0 <= x and 0 <= y and w > 0 and h > 0 and x + w <= img_w and y + h <= img_h):
            raise AssertionError(f"Highlight #{idx} out of image bounds ({img_w}x{img_h}): {hl['px']}")
        if not (0.0 <= t0 < t1 <= dur + 0.25):
            raise AssertionError(f"Highlight #{idx} invalid spoken timing [{t0}, {t1}] vs dur={dur}")
        if gray_arr is not None and hl.get("kind", "mark") == "mark":
            patch = gray_arr[y : y + h, x : x + w]
            ink_ratio = float((patch < 195).mean())
            if ink_ratio < 0.02:
                raise AssertionError(f"Highlight #{idx} ({hl.get('label', '')}) landed on blank margin (ink={ink_ratio:.3f})")


def check_label_symmetry(pairs: list[tuple[str, str]]) -> None:
    """Ensure paired labels use symmetrical side + structure names (e.g. LEFT X vs RIGHT X)."""
    for left_en, right_en in pairs:
        l_up = left_en.strip().upper()
        r_up = right_en.strip().upper()
        if not l_up.startswith("LEFT ") or not r_up.startswith("RIGHT "):
            raise AssertionError(f"Asymmetric paired labels: '{left_en}' vs '{right_en}'")
        if l_up.replace("LEFT ", "", 1) != r_up.replace("RIGHT ", "", 1):
            raise AssertionError(f"Mismatched paired structure names: '{left_en}' vs '{right_en}'")


def run_selftest() -> int:
    entries = [{"src": "lead", "say": "led", "engines": ["all"], "kind": "sub"}]
    assert check_pronunciation_entries([{"id": "b1", "text": "lead poisoning", "say": "led poisoning"}], entries) == []
    assert len(check_pronunciation_entries([{"id": "b1", "text": "lead poisoning", "say": "lead poisoning"}], entries)) == 1

    streets = [{"m": 1, "p": [0, 0, 100, 0, 100, 100]}]
    d = check_osm_routes({"bus_route": [[0, 0], [50, 0], [100, 0], [100, 80]]}, streets)
    assert d["bus_route"] == 0.0
    try:
        check_osm_routes({"bad": [[0, 0], [50, 50]]}, streets)
        raise RuntimeError("Should have failed off-road check")
    except AssertionError:
        pass

    check_highlights([{"px": [40, 100, 220, 30], "t0": 1.2, "t1": 3.8, "kind": "mark"}], 1280, 760, 10.0)
    check_label_symmetry([("LEFT HEMISPHERE", "RIGHT HEMISPHERE")])
    try:
        check_label_symmetry([("LEFT", "HEMISPHERE")])
        raise RuntimeError("Should have failed asymmetric label check")
    except AssertionError:
        pass

    print("pre_render_qa_gate selftest OK (all gates verified)")
    return 0


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--selftest", action="store_true", help="Run built-in unit tests for all QA gates")
    ap.add_argument("--routes-json", type=Path, help="Path to routes_osm.json")
    ap.add_argument("--map-json", type=Path, help="Path to map.json")
    args = ap.parse_args()

    if args.selftest:
        return run_selftest()

    if args.routes_json and args.map_json:
        routes = json.loads(args.routes_json.read_text(encoding="utf-8"))
        streets = json.loads(args.map_json.read_text(encoding="utf-8"))["streets"]
        res = check_osm_routes(routes, streets)
        print(f"[OSM Road-Snap PASS] {res}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
