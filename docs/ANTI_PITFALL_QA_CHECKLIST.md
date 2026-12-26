# Anti-Pitfall QA Checklist & Minimalist Cinema Standard

To prevent Motion Graphics Explainer videos from slipping back into static slide decks or shipping visual/audio bugs, enforce these **6 automated pre-render & visual QA gates** on every episode:

| # | Common Pitfall | Mandatory Standard & Automated Gate |
| :--- | :--- | :--- |
| **1** | **TTS Heteronym / Term Mispronunciation** | Maintain a single pronunciation dictionary (`say` vs display `text`). Re-audit every modified beat with local `faster-whisper` ASR (`audit_voiceover.py`) and inspect the transcript before rendering. |
| **2** | **Map Routes Cutting Across Buildings** | Never hand-type arbitrary polyline points on a city map. Extract continuous polylines directly from real OpenStreetMap `streets` geometry and assert `max_dist <= 3.5` map units for every vertex and segment midpoint (`pre_render_qa_gate.py`). |
| **3** | **Flat 2D Overlays Pasted on 3D Scenes** | Build spatial networks, lattices, and projections as true Three.js 3D meshes sharing the same `PerspectiveCamera`, lighting, and depth buffer as the 3D anatomy/object. |
| **4** | **Guessed or Desynced Paper Highlights** | Never guess normalized `[0.1, 0.3, ...]` boxes or reuse timings from an earlier draft. Measure exact pixel coordinates `px: [x, y, w, h]`, assert ink coverage `>= 2%`, sync `[t0, t1]` to Whisper spoken seconds, and visually verify a proof sheet (`qa_highlights_verify.jpg`) before full MP4 rendering. |
| **5** | **Asymmetric Bilingual Labels** | Paired left/right or bilateral callouts must be symmetric in both languages (e.g., `LEFT HIPPOCAMPUS` + `RIGHT HIPPOCAMPUS`, never bare `LEFT` vs `HIPPOCAMPUS`). Also check portrait `9:16` margins so labels never clip off the right edge. |
| **6** | **Slide-Deck Look (Boxes, Black Dips, Static Zoom)** | Use a pure-dark `#080B10` canvas, borderless hairline elbow leaders, borderless floating single-line captions, and seamless `0.45s` `xfade` cross-dissolves between beats (no fade-to-black dips between scenes). |
