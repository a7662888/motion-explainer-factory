"""Independent Voiceover Auditor & Single-Line Caption Aligner (faster-whisper CPU int8).

1. Independently transcribes every beat's MP3 using local faster-whisper (zero API cost).
2. Computes Character Error Rate (CER) and speaking rate vs intended script to flag
   mispronunciations, dropped words, garbled English terms, or audio glitches.
3. Splits each beat's display text into clean single-line caption chunks (max 24 chars for 16:9,
   max 15 chars for 9:16) and aligns each line to actual spoken audio timestamps!
"""
from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
from pathlib import Path
from typing import Any

from faster_whisper import WhisperModel

S2T = str.maketrans(
    "两点万个为这时说们会过还对后发现应该经学书长门问间关东车让给头从进连运远动脑神经医学图线网质记区体龄岁讲边听见错转弯带走",
    "兩點萬個為這時說們會過還對後發現應該經學書長門問間關東車讓給頭從進連運遠動腦神經醫學圖線網質記區體齡歲講邊聽見錯轉彎帶走",
)


def clean_zh(s: str) -> str:
    s = s.translate(S2T).lower()
    return re.sub(r"[^\w]", "", s)


def cer(ref: str, hyp: str) -> float:
    r, h = clean_zh(ref), clean_zh(hyp)
    if not r:
        return 0.0
    d = list(range(len(h) + 1))
    for i in range(1, len(r) + 1):
        prev, d[0] = d[0], i
        for j in range(1, len(h) + 1):
            cur = d[j]
            d[j] = min(d[j] + 1, d[j - 1] + 1, prev + (r[i - 1] != h[j - 1]))
            prev = cur
    return d[len(h)] / len(r)


def ffprobe_dur(path: Path) -> float:
    r = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(path)],
        capture_output=True, text=True, check=True,
    )
    return float(r.stdout.strip())


def split_single_lines(text: str, max_chars: int = 24) -> list[str]:
    """Split Traditional Chinese narration into balanced single-line chunks without orphaned quotes or 2-char tails."""
    text = text.strip()
    if not text:
        return []
    # Split on natural punctuation
    raw_clauses = [c.strip() for c in re.split(r"(?<=[。！？；：，、])", text) if c.strip()]
    lines: list[str] = []
    buf = ""
    for cl in raw_clauses:
        cl_clean = cl.strip()
        if not cl_clean:
            continue
        if len(buf) + len(cl_clean) <= max_chars:
            buf += cl_clean
        else:
            if buf:
                lines.append(buf.rstrip("，、"))
                buf = ""
            if len(cl_clean) <= max_chars:
                buf = cl_clean
            else:
                # Balanced split into equal-length parts <= max_chars (never 15 + 2 orphan, never split inside 「」)
                n_parts = (len(cl_clean) + max_chars - 1) // max_chars
                target = (len(cl_clean) + n_parts - 1) // n_parts
                rem = cl_clean
                while len(rem) > max_chars:
                    cut = target
                    # Avoid leaving stray closing quote/bracket at start of next line
                    while cut < len(rem) and rem[cut] in "」』）》】、，。！？":
                        cut += 1
                    # Avoid leaving opening quote at end of current line
                    if cut > 2 and rem[cut - 1] in "「『（《【":
                        cut -= 1
                    lines.append(rem[:cut].rstrip("，、"))
                    rem = rem[cut:].lstrip("，、")
                buf = rem
    if buf:
        lines.append(buf.rstrip("，、"))
    # Merge tiny trailing orphan (<= 6 chars) into previous line
    if len(lines) >= 2 and len(lines[-1]) <= 6 and len(lines[-2]) + len(lines[-1]) <= max_chars + 6:
        lines[-2] = lines[-2] + lines[-1]
        lines.pop()
    return [ln.strip() for ln in lines if ln.strip()]


def align_lines_to_words(lines: list[str], words: list[dict[str, Any]], total_dur: float) -> list[dict[str, Any]]:
    """Map single-line display chunks onto actual Whisper word-level timestamps (or proportional fallback)."""
    if not lines:
        return []
    total_chars = sum(max(1, len(clean_zh(ln))) for ln in lines)
    if not words or total_chars == 0:
        # Proportional fallback
        out = []
        cur = 0.0
        for ln in lines:
            span = total_dur * (max(1, len(clean_zh(ln))) / total_chars)
            out.append({"text": ln, "start": round(cur, 2), "end": round(min(total_dur, cur + span), 2)})
            cur += span
        if out:
            out[-1]["end"] = round(total_dur, 2)
        return out

    # Flatten Whisper words into per-char time lookup across speech span
    char_times: list[tuple[float, float]] = []
    for w in words:
        wtxt = clean_zh(str(w.get("word", "")))
        if not wtxt:
            continue
        ws, we = float(w["start"]), float(w["end"])
        step = (we - ws) / len(wtxt)
        for k in range(len(wtxt)):
            char_times.append((ws + k * step, ws + (k + 1) * step))

    if len(char_times) < 4:
        return align_lines_to_words(lines, [], total_dur)

    out = []
    n_ct = len(char_times)
    acc = 0
    for idx, ln in enumerate(lines):
        ln_len = max(1, len(clean_zh(ln)))
        c_start = int(round((acc / total_chars) * (n_ct - 1)))
        acc += ln_len
        c_end = int(round((acc / total_chars) * (n_ct - 1)))
        c_start = max(0, min(n_ct - 1, c_start))
        c_end = max(c_start, min(n_ct - 1, c_end))
        st = 0.0 if idx == 0 else char_times[c_start][0]
        en = total_dur if idx == len(lines) - 1 else char_times[c_end][1]
        if out and st < out[-1]["end"]:
            st = out[-1]["end"]
        if en <= st + 0.25:
            en = min(total_dur, st + 0.5)
        out.append({"text": ln, "start": round(st, 2), "end": round(en, 2)})
    if out:
        out[-1]["end"] = round(total_dur, 2)
    return out


def audit_dir(
    script_beats: list[dict[str, Any]],
    audio_dir: Path,
    out_json: Path,
    max_line_chars: int = 24,
    model: WhisperModel | None = None,
) -> dict[str, Any]:
    if model is None:
        model = WhisperModel("small", device="cpu", compute_type="int8")

    results = []
    flagged = []
    for b in script_beats:
        bid = str(b["id"])
        mp3 = audio_dir / f"{bid}.mp3"
        if not mp3.exists():
            continue
        dur = ffprobe_dur(mp3)
        ref_txt = str(b.get("say") or b.get("text") or "").strip()
        disp_txt = str(b.get("text") or "").strip()
        segs, _ = model.transcribe(
            str(mp3),
            language="zh",
            beam_size=1,
            word_timestamps=True,
            initial_prompt="以下是繁體中文知識科普解說旁白，含專有名詞與數字。",
        )
        hyp_parts = []
        words = []
        for seg in segs:
            hyp_parts.append(seg.text)
            if seg.words:
                for w in seg.words:
                    words.append({"word": w.word, "start": w.start, "end": w.end})
        hyp = "".join(hyp_parts).strip()
        c_score = cer(ref_txt, hyp)
        rate = len(clean_zh(ref_txt)) / dur if dur > 0 else 0.0
        # Flag if high CER (>0.38) or abnormal speed (<2.5 or >7.5 chars/s)
        is_flag = c_score > 0.38 or rate < 2.5 or rate > 7.5
        lines = split_single_lines(disp_txt, max_chars=max_line_chars)
        timed_lines = align_lines_to_words(lines, words, dur)
        item = {
            "id": bid,
            "duration": round(dur, 2),
            "chars_per_sec": round(rate, 2),
            "cer": round(c_score, 3),
            "flagged": is_flag,
            "ref": ref_txt,
            "asr": hyp,
            "captions": timed_lines,
        }
        results.append(item)
        status = "FLAG" if is_flag else "OK  "
        print(f"  [{status}] {bid} | dur={dur:5.2f}s | rate={rate:4.2f}/s | CER={c_score:.3f} | lines={len(timed_lines)} | ASR={hyp[:48]}", flush=True)
        if is_flag:
            flagged.append(item)

    report = {
        "total_beats": len(results),
        "flagged_count": len(flagged),
        "flagged_ids": [x["id"] for x in flagged],
        "beats": {x["id"]: x for x in results},
    }
    out_json.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    return report


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--week-id", default="2027-W01")
    ap.add_argument("--target", choices=["longform", "short", "both"], default="both")
    ap.add_argument("--model", default="small")
    args = ap.parse_args()

    repo = Path(__file__).resolve().parent.parent
    print(f"[audit] Loading faster-whisper ({args.model}, cpu int8)...", flush=True)
    m = WhisperModel(args.model, device="cpu", compute_type="int8")

    if args.target in ("longform", "both"):
        lf_script = json.loads((repo / "weeks" / args.week_id / "longform" / "script.json").read_text(encoding="utf-8-sig"))
        lf_out = repo / "output" / "longform" / args.week_id
        print(f"[audit] Auditing LONGFORM {args.week_id}...", flush=True)
        rep = audit_dir(lf_script["beats"], lf_out / "audio", lf_out / "voiceover_audit.json", max_line_chars=24, model=m)
        print(f"[audit] LONGFORM done: {rep['total_beats']} beats, flagged={rep['flagged_ids']}", flush=True)

    if args.target in ("short", "both"):
        sh_beats = json.loads((repo / "weeks" / args.week_id / "short_proposal" / "narration.json").read_text(encoding="utf-8-sig"))
        sh_out = repo / "output" / "shorts" / args.week_id
        print(f"[audit] Auditing SHORT {args.week_id}...", flush=True)
        rep = audit_dir(sh_beats, sh_out / "audio", sh_out / "voiceover_audit.json", max_line_chars=15, model=m)
        print(f"[audit] SHORT done: {rep['total_beats']} beats, flagged={rep['flagged_ids']}", flush=True)

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
