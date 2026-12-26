# 🎬 Motion Explainer Factory｜通用程式化動態知識影片工作流

一套開源、零門檻、可由人類創作者或 **AI Agent（Claude Code / Codex / Antigravity / OpenCode）** 共同執行的**「程式化動態知識影片（Motion Graphics Explainer）」**製作框架。

核心理念：**告別「滿版條列文字＋逐頁翻頁＋靜圖慢放」的無聊簡報感**，改以**純黑極簡畫布（`#07080B`）＋ 程式動效（Remotion / Three.js / GSAP）＋ 真實網頁與文獻截圖聚光放大（`#F97316` 橘色強調）＋ 單行逐句動態字幕＋ 獨立 Whisper 配音校閱**，用極低（甚至 **\$0**）的成本做出高質感科普與知識解說影片。

---

## 一、完整 7 步驟工作流（從選題到發布）

```text
Step 1 選題與事實查核  ──▶ 建立 EVIDENCE_REGISTRY.md（每筆數據與日期皆附真實出處）
Step 2 結構化腳本撰寫  ──▶ 撰寫 script.json（精簡口語旁白＋具體畫面物件動作）
Step 3 真實素材擷取    ──▶ 用 Playwright 擷取真實網頁／論文／地圖／操作介面截圖
Step 4 配音與獨立校閱  ──▶ Edge-TTS（免費）或 ElevenLabs 配音 → 本機 faster-whisper 自動回聽抓錯字並產生詞級時間軸
Step 5 分鏡編譯與動效  ──▶ compile_motion_plan.py 自動對齊旁白 → 套用 6 大 Remotion 全螢幕動效場景
Step 6 單行字幕與視覺QA ──▶ 渲染 16:9 長片（8–10 分鐘）與 9:16 精華短片，抽格檢查無遮字、無錯位
Step 7 多平台與預覽站  ──▶ 先以「不公開（Unlisted）」上傳審閱，並同步更新自己的 GitHub Pages 預覽入口站
```

---

## 二、需要安裝哪些程式？（Windows / macOS / Linux）

### 必裝基礎工具（全部免費開源）
| 工具 | 用途 | 安裝方式 |
| :--- | :--- | :--- |
| **Python 3.11+** | 腳本編排、Whisper 配音校閱、字幕生成、自動化 | Windows: `winget install Python.Python.3.12`<br>macOS: `brew install python@3.12` |
| **FFmpeg / FFprobe** | 影片轉碼、音訊對齊、剪輯拼接與抽格 QA | Windows: `winget install Gyan.FFmpeg`<br>macOS: `brew install ffmpeg` |
| **Node.js 20+ & npm** | 執行 Remotion / Three.js / GSAP 程式化動畫引擎 | Windows: `winget install OpenJS.NodeJS.LTS`<br>macOS: `brew install node` |
| **Git** | 版本控管與推送 GitHub Pages | Windows: `winget install Git.Git`<br>macOS: `brew install git` |

### 一鍵安裝本專案套件
```bash
git clone https://github.com/a7662888/motion-explainer-factory.git
cd motion-explainer-factory

# 1. 檢查系統工具並安裝 Python 套件（Playwright / Pillow / qrcode / edge-tts / faster-whisper）
python scripts/bootstrap.py --install

# 2. 安裝 Remotion + Three.js + GSAP 動效引擎依賴
cd engine/motion_explainer
npm install
npm run dev   # 開啟即時視覺預覽工作台（Remotion Studio）
```

### 選配雲端服務（完全可選，不買也能免費跑完全程）
- **配音**：預設使用免費 **Microsoft Edge-TTS**；若需客製自然人聲，可選配 **ElevenLabs**（設定 `.env` 的 `ELEVENLABS_API_KEY`）。
- **真人出鏡**：建議用手機實拍 30–45 秒開場與結尾（最真實、\$0 成本）；若需 AI 對嘴輔助，務必先試算額度並於平台誠實勾選 AI 揭露。

---

## 三、6 大可重複使用的全螢幕程式動效場景

位於 [`engine/motion_explainer/src/scenes/`](./engine/motion_explainer/src/scenes/)，所有場景均遵循**純黑底色＋高對比橘色強調＋單行逐句動態字幕**：

| 場景元件 | 適用情境 | 動態效果 |
| :--- | :--- | :--- |
| **`EvidenceZoom.tsx`** | 論文原文、官方網站、新聞截圖 | 截圖進場 → 非重點區域暗化 → `#F97316` 橘色框鎖定並平滑局部放大 |
| **`ObjectAssembly.tsx`** | 概念拆解、系統架構、分子／模組組裝 | 各元件自四周彈入組裝或拆解，動態連線至核心節點 |
| **`SpatialJourney.tsx`** | 3D 空間運鏡、立體結構與解剖推進 | 確定性 3D 點雲／立體軌道運鏡＋鏡頭平滑推近目標區域 |
| **`DynamicTimeline.tsx`** | 歷史沿革、技術演進、疾病／事件進程 | 橫向攝影機平滑追蹤，依序點亮關鍵年份節點 |
| **`DataStory.tsx`** | 統計數據、實驗對照、趨勢比較 | 數值條隨旁白逐步長出；**未填來源時自動標註「示範數值，非研究數據」** |
| **`MechanismFlow.tsx`** | 因果推演、系統流程、機制傳導 | 節點逐段浮現，光點沿連線脈衝傳遞 |

---

## 四、重要注意事項與避坑指南（必讀！）

1. **事實查核與因果措辭**：
   - 所有年份、數據與專有名詞都應先寫入 `EVIDENCE_REGISTRY.md` 附可靠來源（官方文件、期刊 DOI/PMID 等）；
   - 引用觀察性研究或相關性統計時，避免寫成「證明／導致」，改用「研究顯示…與…高度相關」。
   - 概念示意圖表若沒有真實數據來源，務必保留 `DataStory` 的「示範數值，非研究數據」標示。
2. **YouTube 營利規範（YPP Inauthentic Content）**：
   - 避免純套版靜態投影片量產；加入**真實口說觀點／案例解說**、**真實網頁／文件截圖**、**程式動態視覺**，並依平台規定在有使用擬真 AI 畫面／聲音時誠實勾選「經修改或合成的內容（Altered or synthetic content）」。
   - 若目標開啟 YouTube 片中插播廣告（mid-roll），成片長度須超過 **8 分鐘（480 秒）**。
3. **配音自動校閱不可省**：
   - TTS 模型常把年份（如「2000 年」）、英文縮寫或破音字唸錯；務必在渲染前跑 `scripts/audit_voiceover.py`（本機 `faster-whisper`），只重配被標記異常的單一拍點即可省時省額度。
4. **開算前 6 大品質關卡（避免簡報感與常見視覺錯誤）**：
   - 完整清單見 [`docs/ANTI_PITFALL_QA_CHECKLIST.md`](./docs/ANTI_PITFALL_QA_CHECKLIST.md)，並於渲染前執行 `python scripts/pre_render_qa_gate.py --selftest`（含讀音字典、OSM 真實路網 `<= 3.5` 誤差、Three.js 3D 結構、論文螢光筆像素框與 Whisper 時間同步、雙側中英文對稱標註、純黑 `#080B10` 無框連續轉場）。
5. **資安、隱私與法規紅線**：
   - **API 金鑰與 OAuth Token 絕對不要 commit 進 git**（使用 `.env` 或作業系統環境變數）。
   - **不要繞過網站 CAPTCHA**：若網站擋爬蟲，改用官方公開 API 或人工擷取。
   - **先不公開（Unlisted）再公開**：自動化上傳一律預設 `unlisted` 或 `private`，人工完整播完確認無誤後再手動切換公開。
   - 涉及醫療、法律、金融投資等專業領域時，務必附上明確免責聲明並遵守當地法規。

---

## 五、專案結構

```text
motion-explainer-factory/
├── README.md                      # 總覽、安裝清單、7 步流程與避坑指南
├── AGENT_GUIDE.md                 # 給 AI Agent 的標準化執行手冊
├── LICENSE                        # MIT 開源授權
├── requirements.txt               # Python 套件清單
├── .env.example                   # 環境變數範本
├── engine/motion_explainer/       # Remotion + Three.js + GSAP 6 大動效場景與 60 秒示範片
├── scripts/
│   ├── bootstrap.py               # 環境檢測與一鍵安裝
│   ├── audit_voiceover.py         # 本機 faster-whisper 獨立配音校閱＋詞級字幕對齊
│   ├── caption_burner.py          # 單行逐句動態字幕透明 PNG 燒錄工具
│   └── compile_motion_plan.py     # script.json + Whisper 時間軸 → Remotion 分鏡 JSON
├── portal_template/               # 可部署至 GitHub Pages 的靜態影音預覽＋電子報訂閱站範本
└── examples/demo-topic/           # 通用知識主題示範腳本與證據登錄表範本
```
