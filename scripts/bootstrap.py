"""Stage 0: Zero-assumption environment bootstrap for any fresh AI agent.

Usage:
  python scripts/bootstrap.py --check     # Read-only readiness check
  python scripts/bootstrap.py --install   # Install Python deps + Playwright Chromium
"""
from __future__ import annotations

import argparse
import os
import shutil
import subprocess
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent


def check_bin(name: str) -> str:
    p = shutil.which(name)
    return p or "MISSING"


def check_mod(mod: str) -> bool:
    try:
        __import__(mod)
        return True
    except Exception:
        return False


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--check", action="store_true", help="Check binaries, Python packages, and env vars")
    ap.add_argument("--install", action="store_true", help="Install Python requirements and Playwright Chromium")
    args = ap.parse_args()

    if not args.check and not args.install:
        args.check = True

    print(f"=== Motion Explainer Factory Bootstrap ({sys.platform}) ===")
    print(f"Python: {sys.version.split()[0]} ({sys.executable})")

    if args.install:
        req = REPO / "requirements.txt"
        print(f"[install] pip install -r {req}")
        subprocess.run([sys.executable, "-m", "pip", "install", "-r", str(req)], check=True)
        print("[install] playwright install chromium")
        subprocess.run([sys.executable, "-m", "playwright", "install", "chromium"], check=True)

    print("\n--- System Binaries ---")
    bins = ["ffmpeg", "ffprobe", "node", "npm", "git", "gh"]
    missing_req = []
    for b in bins:
        loc = check_bin(b)
        print(f"  {b:10s}: {loc}")
        if b in ("ffmpeg", "ffprobe", "git") and loc == "MISSING":
            missing_req.append(b)

    print("\n--- Python Packages ---")
    mods = ["playwright", "PIL", "qrcode", "edge_tts", "faster_whisper", "googleapiclient"]
    for m in mods:
        print(f"  {m:18s}: {'OK' if check_mod(m) else 'MISSING'}")

    print("\n--- Optional API / Upload Credentials (Presence Only, Never Printed) ---")
    envs = [
        ("ELEVENLABS_API_KEY", "ElevenLabs TTS (falls back to free Edge-TTS if unset)"),
        ("KIE_API_KEY", "Kie.ai talking-head / 3D CGI (optional; Three.js/Remotion is $0)"),
        ("YOUTUBE_CLIENT_ID", "YouTube Data API v3 upload (optional)"),
        ("YOUTUBE_REFRESH_TOKEN", "YouTube OAuth refresh token (optional)"),
    ]
    for k, desc in envs:
        present = bool(os.environ.get(k, "").strip())
        if not present and sys.platform == "win32":
            try:
                import winreg
                with winreg.OpenKey(winreg.HKEY_CURRENT_USER, "Environment") as reg:
                    val, _ = winreg.QueryValueEx(reg, k)
                    present = bool(str(val).strip())
            except Exception:
                pass
        print(f"  {k:22s}: {'SET' if present else 'UNSET':5s} — {desc}")

    if missing_req:
        print(f"\n[WARN] Missing required system binaries: {', '.join(missing_req)}")
        print("       Install FFmpeg & Git first (Windows: winget install Gyan.FFmpeg Git.Git).")
        return 1
    print("\n[OK] Environment check finished.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
