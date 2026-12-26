"""Single-Line Timed Caption Renderer (Pillow -> transparent PNGs + FFmpeg overlay filter).

Supports both 16:9 (1920x1080) Long-Form and 9:16 (1080x1920) Shorts.
Uses word-aligned timestamps from voiceover_audit.json when available, or proportional
punctuation-aware single-line splitting as automatic fallback.
"""
from __future__ import annotations

import json
from pathlib import Path
from typing import Any
from PIL import Image, ImageDraw, ImageFont

import audit_voiceover as av


def _load_font(size: int) -> ImageFont.FreeTypeFont:
    for p in (
        r"C:\Windows\Fonts\msjhbd.ttc",
        r"C:\Windows\Fonts\msjh.ttc",
        r"C:\Windows\Fonts\arialbd.ttf",
    ):
        if Path(p).exists():
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def load_beat_captions(
    audit_json: Path,
    beat_id: str,
    display_text: str,
    duration: float,
    max_chars: int = 24,
) -> list[dict[str, Any]]:
    if audit_json.exists():
        try:
            data = json.loads(audit_json.read_text(encoding="utf-8"))
            b = data.get("beats", {}).get(beat_id)
            if b and b.get("captions"):
                return list(b["captions"])
        except Exception:
            pass
    lines = av.split_single_lines(display_text, max_chars=max_chars)
    return av.align_lines_to_words(lines, [], duration)


def render_single_line_png(
    text: str,
    out_png: Path,
    width: int = 1920,
    height: int = 1080,
    bar_bottom_margin: int = 38,
    font_size: int = 44,
    accent_color: tuple[int, int, int] = (251, 191, 36),
) -> Path:
    """Render a crisp single-line subtitle strip on a transparent canvas (width x height)."""
    im = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    dr = ImageDraw.Draw(im)

    # Auto-fit font size so text NEVER wraps to a second line
    max_text_w = width - 140
    fs = font_size
    font = _load_font(fs)
    bbox = dr.textbbox((0, 0), text, font=font)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    while tw > max_text_w and fs > 24:
        fs -= 2
        font = _load_font(fs)
        bbox = dr.textbbox((0, 0), text, font=font)
        tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]

    pad_x = 34
    pad_y = 14
    pill_w = min(width - 64, tw + pad_x * 2 + 12)
    pill_h = th + pad_y * 2 + 8
    x0 = (width - pill_w) // 2
    y1 = height - bar_bottom_margin
    y0 = y1 - pill_h

    # Dark broadcast pill with warm gold left accent bar
    dr.rounded_rectangle([x0, y0, x0 + pill_w, y1], radius=16, fill=(20, 18, 17, 232), outline=(68, 64, 60, 220), width=2)
    dr.rounded_rectangle([x0 + 2, y0 + 2, x0 + 12, y1 - 2], radius=6, fill=(*accent_color, 255))

    tx = x0 + (pill_w - tw) // 2 + 4
    ty = y0 + (pill_h - th) // 2 - bbox[1]
    # Subtle drop shadow for maximum legibility
    dr.text((tx + 2, ty + 2), text, font=font, fill=(0, 0, 0, 190))
    dr.text((tx, ty), text, font=font, fill=(255, 251, 235, 255))

    out_png.parent.mkdir(parents=True, exist_ok=True)
    im.save(out_png, "PNG")
    return out_png


def build_caption_overlay_inputs_and_filter(
    captions: list[dict[str, Any]],
    work_dir: Path,
    beat_id: str,
    base_video_label: str,
    start_input_idx: int,
    width: int = 1920,
    height: int = 1080,
    bar_bottom_margin: int = 38,
    font_size: int = 44,
    accent_color: tuple[int, int, int] = (251, 191, 36),
) -> tuple[list[str], list[str], str]:
    """Return (ffmpeg_extra_inputs, filter_steps, final_video_label)."""
    extra_inputs: list[str] = []
    fsteps: list[str] = []
    cur_lbl = base_video_label
    inp_idx = start_input_idx

    for i, cap in enumerate(captions):
        txt = str(cap.get("text", "")).strip()
        if not txt:
            continue
        st = float(cap.get("start", 0.0))
        en = float(cap.get("end", st + 1.0))
        png = work_dir / f"cap_{beat_id}_{i:02d}.png"
        render_single_line_png(
            txt,
            png,
            width=width,
            height=height,
            bar_bottom_margin=bar_bottom_margin,
            font_size=font_size,
            accent_color=accent_color,
        )
        extra_inputs += ["-loop", "1", "-i", str(png)]
        nxt_lbl = f"vc{i}"
        fsteps.append(f"[{cur_lbl}][{inp_idx}:v]overlay=0:0:enable='between(t,{st:.2f},{en:.2f})':format=auto[{nxt_lbl}]")
        cur_lbl = nxt_lbl
        inp_idx += 1

    return extra_inputs, fsteps, cur_lbl
