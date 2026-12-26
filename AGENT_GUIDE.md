# 🤖 AGENT_GUIDE.md｜給 AI Agent 的通用執行指南

如果你是剛接手本專案的 AI Agent（Claude Code / Codex / Antigravity / OpenCode），請依以下 6 步協助使用者從零完成一支「程式化動態知識影片（Motion Graphics Explainer）」：

1. **環境初始化**：執行 `python scripts/bootstrap.py --install`，並於 `engine/motion_explainer/` 執行 `npm install`。
2. **主題與證據登錄**：與使用者確認主題、目標片長（60 秒短片或 8–10 分鐘長片）與來源清單，先寫成 `projects/<slug>/EVIDENCE_REGISTRY.md`；絕不捏造未查核的數字或引用。
3. **腳本與動效分鏡**：寫出 `projects/<slug>/script.json`，每拍指定 `motion_scene`（`EvidenceZoom` / `ObjectAssembly` / `SpatialJourney` / `DynamicTimeline` / `DataStory` / `MechanismFlow`）與簡短口語旁白。
4. **配音與獨立 Whisper 校閱**：先以免費 Edge-TTS（或使用者指定的 ElevenLabs）生成各拍 MP3，接著執行 `python scripts/audit_voiceover.py` 檢查誤讀與取得詞級單行字幕時間軸。
5. **開算前品質關卡與編譯渲染**：先執行 `python scripts/pre_render_qa_gate.py --selftest` 並依 [`docs/ANTI_PITFALL_QA_CHECKLIST.md`](./docs/ANTI_PITFALL_QA_CHECKLIST.md) 確認無簡報框感、地圖路線貼合真實道路、論文螢光筆對齊實測像素與 Whisper 時間軸、雙側中英標註對稱；再執行 `python scripts/compile_motion_plan.py --script projects/<slug>/script.json` 用 Remotion 渲染 1080p MP4 並抽格做視覺 QA。
6. **預覽交付**：預設將成片留在本機或以「不公開（Unlisted）」上傳供使用者審閱；若使用者啟用 `portal_template/`，同步更新 `data/episodes.json` 推送至其 GitHub Pages。
