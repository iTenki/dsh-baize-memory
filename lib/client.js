window.__ModuleLoader__.load({
  id: "dsh-baize-memory",
  factory: function (require) {
    var React = require("react");
    var h = React.createElement;
    var useState = React.useState;
    var useEffect = React.useEffect;
    var useCallback = React.useCallback;
    var useRef = React.useRef;

    var PANEL_ID = "baize-memory";
    var VERSION = "0.2.8";
    var API_PREFIX = "/api/dsh-baize-memory";
    var MIN_AUTO_REFRESH_MS = 15000;
    var BASE_URL = "https://baizememory.com/";
    var LINKS = {
      app: BASE_URL + "#/app",
      mcp: BASE_URL + "#/mcp",
      instant: BASE_URL + "#/instant",
      strengthen: BASE_URL + "#/strengthen",
      conflicts: BASE_URL + "#/conflicts",
      knowledge: BASE_URL + "#/knowledge",
      usage: BASE_URL + "#/usage",
      plans: BASE_URL + "#/plans",
      settings: BASE_URL + "#/settings"
    };

    var CATEGORY_META = {
      identity: { label: "身份与背景", labelTw: "身分與背景", labelEn: "Identity", color: "#2563eb" },
      assets: { label: "资产与设备", labelTw: "資產與設備", labelEn: "Assets", color: "#059669" },
      family: { label: "家庭与关系", labelTw: "家庭與關係", labelEn: "Family", color: "#db2777" },
      preferences: { label: "偏好与习惯", labelTw: "偏好與習慣", labelEn: "Preferences", color: "#7c3aed" },
      work: { label: "工作与业务", labelTw: "工作與業務", labelEn: "Work", color: "#0284c7" },
      skills: { label: "技能与经验", labelTw: "技能與經驗", labelEn: "Skills", color: "#0d9488" },
      goals: { label: "目标与计划", labelTw: "目標與計畫", labelEn: "Goals", color: "#d97706" },
      health: { label: "健康与作息", labelTw: "健康與作息", labelEn: "Health", color: "#dc2626" },
      other: { label: "其他", labelTw: "其他", labelEn: "Other", color: "#64748b" }
    };

    var CATEGORY_ORDER = [
      "identity",
      "assets",
      "family",
      "preferences",
      "work",
      "skills",
      "goals",
      "health",
      "other"
    ];

    var I18N = {
      "zh-CN": {
        localeTag: "zh-CN",
        sidebarLabel: "白泽Memory",
        brandTitle: "白泽记忆（Baize Memory）",
        brandDesc: "所思皆沉淀，所言皆默契。面向个人与团队的跨 AI 长期记忆层。",
        logoAlt: "白泽记忆 Logo",
        logoFallback: "白",
        loading: "读取中…",
        configuredPrefix: "已配置 · ",
        notConfigured: "未配置密钥",
        srcFile: "本地配置文件",
        srcEnv: "环境变量 BAIZE_API_KEY",
        srcNone: "未配置",
        openConsole: "打开官网个人页 ↗",
        introTitle: "跨 AI 共享的个人长期记忆中心",
        introBody: "一次接入后，DeepSeek Harness 与你常用的 Claude、ChatGPT、Codex、Gemini、Cursor 等工具共享同一套私有记忆。零散对话会按周期自动去重、提炼为可读可核查的长期资产，告别每次开新会话重复交代背景与偏好。",
        introCards: [
          { title: "记忆画像与每日记忆", desc: "按维度归纳身份背景、偏好规则、项目进展与每日摘要。" },
          { title: "瞬时记忆", desc: "关键事实实时写入、跨平台即刻召回，按排期自动沉淀。" },
          { title: "记忆强化与冲突裁决", desc: "新旧事实矛盾不静默覆盖，每条问题与冲突直接点击处理。" },
          { title: "知识图谱与 Skills", desc: "把人物、项目、关系和可复用工作流沉淀为长期能力。" }
        ],
        keyLabel: "API 密钥（BAIZE_API_KEY）：",
        keyCurrent: "当前 ",
        keyEmpty: "尚未配置",
        getKey: "前往官网获取密钥 ↗",
        keyPlaceholderReplace: "粘贴新密钥以替换当前密钥",
        keyPlaceholderNew: "粘贴 baize_memory_... 密钥",
        btnSaveTest: "保存并测试",
        btnBusy: "处理中…",
        btnRefresh: "刷新状态",
        btnRefreshing: "刷新中…",
        btnClear: "清除",
        keyHint: "密钥仅保存在本机 ~/.baize/config.json（权限 0600），不会写入 npm 包或 GitHub。如需 MCP 工具直接读取，也可同步在 DSH 凭据或环境变量中设置 BAIZE_API_KEY。",
        lastSyncedPrefix: "（上次同步：",
        lastSyncedSuffix: "）",
        msgSynced: "已同步白泽记忆最新状态。",
        msgParseErr: "响应解析失败。",
        msgFetchErr: "获取状态失败，请核对密钥或网络。",
        msgLocalErr: "无法连接本地插件接口，请重启 DeepSeek Harness 后重试。",
        msgNeedKey: "请先粘贴您的 BAIZE_API_KEY。",
        msgSaveErr: "保存密钥失败。",
        msgSaveNetErr: "保存密钥时请求失败，请稍后重试。",
        msgCleared: "已清除本地保存的密钥。",
        msgClearErr: "清除密钥失败，请稍后重试。",
        pendingRefresh: "待刷新",
        disconnected: "未连接",
        cardPlan: "订阅",
        cardPlanSub: "点击查看订阅方案与额度",
        trialSub: "新用户福利 · 前 7 天每日沉淀",
        slotLabel: "接入位 ",
        cardSettling: "下次记忆沉淀",
        cardSettlingSub: "自动沉淀时间",
        settlingSoon: "即将开始",
        cardMemories: "记忆画像条目数",
        cardMemoriesSub: "已沉淀记忆画像",
        cardInstant: "瞬时记忆数",
        cardInstantSub: "待沉淀条目",
        cardStrengthen: "加强记忆数",
        cardStrengthenSub: "待复核加强提问",
        cardConflicts: "记忆冲突数",
        cardConflictsSub: "待裁决冲突",
        cardGraph: "记忆图谱",
        cardGraphSub: "Skills 数 / 知识库条目数",
        cardUsage: "MCP 调用量",
        cardUsageSubDefault: "本月累计调用次数",
        tabPortrait: "记忆画像",
        tabInstant: "瞬时记忆",
        tabStrengthen: "记忆强化",
        tabConflicts: "记忆冲突",
        tabGraph: "记忆图谱",
        subPortrait: "记忆画像",
        subDaily: "每日记忆",
        subKb: "知识库",
        subSkills: "Skills",
        subAssets: "资产",
        openInWeb: "在官网打开 ↗",
        needConfigHint: "请先在上方配置并保存 BAIZE_API_KEY 后查看记忆数据。",
        emptyData: "暂无内容。",
        instantEmpty: "当前没有待沉淀的瞬时记忆。",
        dailyLatestBtn: "最近一篇",
        dailyPickDate: "选择日期",
        dailyWeekdays: ["日", "一", "二", "三", "四", "五", "六"],
        searchPlaceholder: "输入关键词检索…",
        btnSearch: "检索",
        btnReload: "重新加载",
        datePlaceholder: "可选日期，如 2026-12-23",
        writeLabel: "快速写入瞬时记忆：",
        writePlaceholder: "输入需要记住的持久事实、偏好、项目进展或决策…",
        btnWrite: "写入记忆",
        writeOk: "已写入瞬时记忆。",
        writeEmptyErr: "请先输入记忆内容。",
        portraitRecentTitle: "近期画像条目",
        dailyHighlights: "重点进展",
        dailyOpenLoops: "未闭环事项",
        dailyPending: "待办动作",
        btnForget: "遗忘",
        btnConfirmForget: "确认遗忘",
        btnCancel: "取消",
        forgetOk: "已遗忘该条记忆。",
        strengthenEmpty: "当前没有待复核的记忆强化问题。",
        btnStrengthenConfirm: "记忆加强",
        btnStrengthenContext: "附带记忆",
        btnStrengthenForget: "遗忘记忆",
        ansStrengthenConfirm: "确认：仍然准确，请加强记忆并优先召回。",
        ansStrengthenContext: "确认：作为附带背景记忆保留，无需提高召回优先级。",
        ansStrengthenForget: "遗忘：不再适用，请在下一次沉淀时移除。",
        skillsSummaryPrefix: "共 ",
        skillsSummaryMid: " 条 Skills（",
        skillsSummaryActive: " 已激活",
        skillsSummaryPending: " 待审核/已停用",
        skillsSummaryEnd: "）",
        answerPlaceholder: "输入您的回答或补充说明…",
        btnSubmitAnswer: "提交回答",
        answerOk: "已提交强化回答，将在下次沉淀时融入记忆。",
        answerNeedText: "请先输入该题的回答内容。",
        conflictEmpty: "当前没有待裁决的记忆冲突。",
        btnChooseA: "保留版本 A",
        btnChooseB: "保留版本 B",
        conflictOk: "已提交冲突裁决。",
        kbEntitiesTitle: "知识库实体",
        kbRelationsTitle: "关系图谱",
        skillsEmpty: "暂无已激活的 Skills。",
        assetsEmpty: "暂无资产记录。"
      },
      "zh-TW": {
        localeTag: "zh-TW",
        sidebarLabel: "白澤Memory",
        brandTitle: "白澤記憶（Baize Memory）",
        brandDesc: "所思皆沉澱，所言皆默契。面向個人與團隊的跨 AI 長期記憶層。",
        logoAlt: "白澤記憶 Logo",
        logoFallback: "白",
        loading: "讀取中…",
        configuredPrefix: "已設定 · ",
        notConfigured: "未設定金鑰",
        srcFile: "本機設定檔",
        srcEnv: "環境變數 BAIZE_API_KEY",
        srcNone: "未設定",
        openConsole: "開啟官網個人頁 ↗",
        introTitle: "跨 AI 共享的個人長期記憶中心",
        introBody: "一次接入後，DeepSeek Harness 與你常用的 Claude、ChatGPT、Codex、Gemini、Cursor 等工具共享同一套私有記憶。零散對話會依週期自動去重、提煉為可讀可核查的長期資產。",
        introCards: [
          { title: "記憶畫像與每日記憶", desc: "依維度歸納身分背景、偏好規則、專案進展與每日摘要。" },
          { title: "瞬時記憶", desc: "關鍵事實即時寫入、跨平台即刻召回，依排期自動沉澱。" },
          { title: "記憶強化與衝突裁決", desc: "新舊事實矛盾不靜默覆蓋，每條問題與衝突直接點擊處理。" },
          { title: "知識圖譜與 Skills", desc: "把人物、專案、關係與可重用工作流沉澱為長期能力。" }
        ],
        keyLabel: "API 金鑰（BAIZE_API_KEY）：",
        keyCurrent: "目前 ",
        keyEmpty: "尚未設定",
        getKey: "前往官網取得金鑰 ↗",
        keyPlaceholderReplace: "貼上新金鑰以取代目前金鑰",
        keyPlaceholderNew: "貼上 baize_memory_... 金鑰",
        btnSaveTest: "儲存並測試",
        btnBusy: "處理中…",
        btnRefresh: "重新整理",
        btnRefreshing: "更新中…",
        btnClear: "清除",
        keyHint: "金鑰僅儲存在本機 ~/.baize/config.json（權限 0600），不會寫入 npm 套件或 GitHub。如需 MCP 工具直接讀取，亦可同步在 DSH 憑證或環境變數中設定 BAIZE_API_KEY。",
        lastSyncedPrefix: "（上次同步：",
        lastSyncedSuffix: "）",
        msgSynced: "已同步白澤記憶最新狀態。",
        msgParseErr: "回應解析失敗。",
        msgFetchErr: "取得狀態失敗，請確認金鑰或網路。",
        msgLocalErr: "無法連線本機外掛介面，請重新啟動 DeepSeek Harness 後再試。",
        msgNeedKey: "請先貼上您的 BAIZE_API_KEY。",
        msgSaveErr: "儲存金鑰失敗。",
        msgSaveNetErr: "儲存金鑰時請求失敗，請稍後再試。",
        msgCleared: "已清除本機儲存的金鑰。",
        msgClearErr: "清除金鑰失敗，請稍後再試。",
        pendingRefresh: "待重新整理",
        disconnected: "未連線",
        cardPlan: "訂閱",
        cardPlanSub: "點擊檢視訂閱方案與額度",
        trialSub: "新用戶福利 · 前 7 天每日沉澱",
        slotLabel: "接入位 ",
        cardSettling: "下次記憶沉澱",
        cardSettlingSub: "自動沉澱時間",
        settlingSoon: "即將開始",
        cardMemories: "記憶畫像條目數",
        cardMemoriesSub: "已沉澱記憶畫像",
        cardInstant: "瞬時記憶數",
        cardInstantSub: "待沉澱項目",
        cardStrengthen: "加強記憶數",
        cardStrengthenSub: "待複核加強提問",
        cardConflicts: "記憶衝突數",
        cardConflictsSub: "待裁決衝突",
        cardGraph: "記憶圖譜",
        cardGraphSub: "Skills 數 / 知識庫條目數",
        cardUsage: "MCP 呼叫量",
        cardUsageSubDefault: "本月累計呼叫次數",
        tabPortrait: "記憶畫像",
        tabInstant: "瞬時記憶",
        tabStrengthen: "記憶強化",
        tabConflicts: "記憶衝突",
        tabGraph: "記憶圖譜",
        subPortrait: "記憶畫像",
        subDaily: "每日記憶",
        subKb: "知識庫",
        subSkills: "Skills",
        subAssets: "資產",
        openInWeb: "在官網開啟 ↗",
        needConfigHint: "請先在上方設定並儲存 BAIZE_API_KEY 後檢視記憶資料。",
        emptyData: "暫無內容。",
        instantEmpty: "目前沒有待沉澱的瞬時記憶。",
        dailyLatestBtn: "最近一篇",
        dailyPickDate: "選擇日期",
        dailyWeekdays: ["日", "一", "二", "三", "四", "五", "六"],
        searchPlaceholder: "輸入關鍵字檢索…",
        btnSearch: "檢索",
        btnReload: "重新載入",
        datePlaceholder: "可選日期，如 2026-12-23",
        writeLabel: "快速寫入瞬時記憶：",
        writePlaceholder: "輸入需要記住的持久事實、偏好、專案進展或決策…",
        btnWrite: "寫入記憶",
        writeOk: "已寫入瞬時記憶。",
        writeEmptyErr: "請先輸入記憶內容。",
        portraitRecentTitle: "近期畫像條目",
        dailyHighlights: "重點進展",
        dailyOpenLoops: "未閉環事項",
        dailyPending: "待辦動作",
        btnForget: "遺忘",
        btnConfirmForget: "確認遺忘",
        btnCancel: "取消",
        forgetOk: "已遺忘該條記憶。",
        strengthenEmpty: "目前沒有待複核的記憶強化問題。",
        btnStrengthenConfirm: "記憶加強",
        btnStrengthenContext: "附帶記憶",
        btnStrengthenForget: "遺忘記憶",
        ansStrengthenConfirm: "確認：仍然準確，請加強記憶並優先召回。",
        ansStrengthenContext: "確認：作為附帶背景記憶保留，無需提高召回優先級。",
        ansStrengthenForget: "遺忘：不再適用，請在下一次沉澱時移除。",
        skillsSummaryPrefix: "共 ",
        skillsSummaryMid: " 條 Skills（",
        skillsSummaryActive: " 已啟用",
        skillsSummaryPending: " 待審核/已停用",
        skillsSummaryEnd: "）",
        answerPlaceholder: "輸入您的回答或補充說明…",
        btnSubmitAnswer: "提交回答",
        answerOk: "已提交強化回答，將在下次沉澱時融入記憶。",
        answerNeedText: "請先輸入該題的回答內容。",
        conflictEmpty: "目前沒有待裁決的記憶衝突。",
        btnChooseA: "保留版本 A",
        btnChooseB: "保留版本 B",
        conflictOk: "已提交衝突裁決。",
        kbEntitiesTitle: "知識庫實體",
        kbRelationsTitle: "關係圖譜",
        skillsEmpty: "暫無已啟用的 Skills。",
        assetsEmpty: "暫無資產記錄。"
      },
      "en": {
        localeTag: "en-US",
        sidebarLabel: "BaizeMemory",
        brandTitle: "Baize Memory",
        brandDesc: "Your memory, becoming a second you. Cross-AI long-term memory layer for individuals and teams.",
        logoAlt: "Baize Memory Logo",
        logoFallback: "B",
        loading: "Loading…",
        configuredPrefix: "Configured · ",
        notConfigured: "Key not set",
        srcFile: "Local config file",
        srcEnv: "Env BAIZE_API_KEY",
        srcNone: "Not set",
        openConsole: "Open Console ↗",
        introTitle: "Cross-AI Personal Long-Term Memory",
        introBody: "Connect once and share one private memory layer across DeepSeek Harness, Claude, ChatGPT, Codex, Gemini, and Cursor. Scattered conversations automatically settle into structured, verifiable long-term context.",
        introCards: [
          { title: "Portrait & Daily Memory", desc: "Grouped by dimension: identity, work, preferences, assets, and daily digests." },
          { title: "Instant Memory", desc: "Save key facts immediately and recall them across tools before settling." },
          { title: "Strengthen & Conflicts", desc: "Each question and conflict is handled directly on its own row." },
          { title: "Knowledge Graph & Skills", desc: "Turn people, projects, relations, and workflows into reusable skills." }
        ],
        keyLabel: "API Key (BAIZE_API_KEY): ",
        keyCurrent: "Active ",
        keyEmpty: "Not configured",
        getKey: "Get API Key ↗",
        keyPlaceholderReplace: "Paste a new key to replace the current one",
        keyPlaceholderNew: "Paste baize_memory_... key",
        btnSaveTest: "Save & Test",
        btnBusy: "Working…",
        btnRefresh: "Refresh",
        btnRefreshing: "Refreshing…",
        btnClear: "Clear",
        keyHint: "Stored locally in ~/.baize/config.json (mode 0600) — never bundled into npm or GitHub. For MCP tools, also provide BAIZE_API_KEY via DSH credentials or environment variables.",
        lastSyncedPrefix: " (Last synced: ",
        lastSyncedSuffix: ")",
        msgSynced: "Synced latest Baize Memory status.",
        msgParseErr: "Failed to parse response.",
        msgFetchErr: "Failed to fetch status. Please check your key and network.",
        msgLocalErr: "Cannot reach local plugin API. Restart DeepSeek Harness and try again.",
        msgNeedKey: "Please paste your BAIZE_API_KEY first.",
        msgSaveErr: "Failed to save API key.",
        msgSaveNetErr: "Request failed while saving key. Please try again.",
        msgCleared: "Cleared locally saved API key.",
        msgClearErr: "Failed to clear API key. Please try again.",
        pendingRefresh: "Ready",
        disconnected: "Offline",
        cardPlan: "Plan",
        cardPlanSub: "View plans and quota",
        trialSub: "New user perk · Daily settling for 7 days",
        slotLabel: "Slots ",
        cardSettling: "Next Settling",
        cardSettlingSub: "Scheduled settling time",
        settlingSoon: "Starting soon",
        cardMemories: "Portrait Entries",
        cardMemoriesSub: "Settled portrait items",
        cardInstant: "Instant Memory",
        cardInstantSub: "Pending settling",
        cardStrengthen: "Strengthened",
        cardStrengthenSub: "Pending review questions",
        cardConflicts: "Conflicts",
        cardConflictsSub: "Pending resolution",
        cardGraph: "Memory Graph",
        cardGraphSub: "Skills / Knowledge entries",
        cardUsage: "MCP Calls",
        cardUsageSubDefault: "Calls this month",
        tabPortrait: "Portrait",
        tabInstant: "Instant",
        tabStrengthen: "Strengthen",
        tabConflicts: "Conflicts",
        tabGraph: "Graph",
        subPortrait: "Portrait",
        subDaily: "Daily Memory",
        subKb: "Knowledge",
        subSkills: "Skills",
        subAssets: "Assets",
        openInWeb: "Open Web ↗",
        needConfigHint: "Save your BAIZE_API_KEY above to browse and manage your memories.",
        emptyData: "No content found.",
        instantEmpty: "No pending instant memories.",
        dailyLatestBtn: "Latest",
        dailyPickDate: "Select date",
        dailyWeekdays: ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"],
        searchPlaceholder: "Search memories…",
        btnSearch: "Search",
        btnReload: "Reload",
        datePlaceholder: "Optional date, e.g. 2026-12-23",
        writeLabel: "Quick write to Instant Memory:",
        writePlaceholder: "Enter a durable fact, preference, progress update, or decision…",
        btnWrite: "Save Memory",
        writeOk: "Saved to Instant Memory.",
        writeEmptyErr: "Please enter memory content first.",
        portraitRecentTitle: "Recent Portrait Entries",
        dailyHighlights: "Highlights",
        dailyOpenLoops: "Open Loops",
        dailyPending: "Pending Actions",
        btnForget: "Forget",
        btnConfirmForget: "Confirm",
        btnCancel: "Cancel",
        forgetOk: "Memory removed.",
        strengthenEmpty: "No pending strengthening questions.",
        btnStrengthenConfirm: "Strengthen",
        btnStrengthenContext: "Keep as context",
        btnStrengthenForget: "Forget memory",
        ansStrengthenConfirm: "Confirmed: still accurate, strengthen and prioritize in recall.",
        ansStrengthenContext: "Confirmed: keep as background context without increasing recall priority.",
        ansStrengthenForget: "Forget: no longer applicable, remove at next settling run.",
        skillsSummaryPrefix: "Total: ",
        skillsSummaryMid: " Skills (",
        skillsSummaryActive: " active",
        skillsSummaryPending: " pending/disabled",
        skillsSummaryEnd: ")",
        answerPlaceholder: "Your answer or clarification…",
        btnSubmitAnswer: "Submit",
        answerOk: "Answer submitted for the next settling run.",
        answerNeedText: "Please enter an answer first.",
        conflictEmpty: "No pending memory conflicts.",
        btnChooseA: "Keep A",
        btnChooseB: "Keep B",
        conflictOk: "Conflict resolution submitted.",
        kbEntitiesTitle: "Knowledge Entities",
        kbRelationsTitle: "Relations Graph",
        skillsEmpty: "No active Skills yet.",
        assetsEmpty: "No assets found."
      }
    };

    function detectLang() {
      var raw = "";
      try {
        raw = (typeof navigator !== "undefined" && (navigator.language || (navigator.languages && navigator.languages[0]))) || "";
        if (!raw && typeof document !== "undefined" && document.documentElement) {
          raw = document.documentElement.lang || "";
        }
      } catch (e) {}
      var s = String(raw || "").toLowerCase();
      if (s.indexOf("zh-tw") === 0 || s.indexOf("zh-hk") === 0 || s.indexOf("zh-mo") === 0 || s.indexOf("zh-hant") === 0) {
        return "zh-TW";
      }
      if (s.indexOf("zh") === 0) return "zh-CN";
      return "en";
    }

    function stripUntrusted(text) {
      var s = String(text || "");
      s = s.replace(/^\s*Note:\s*Content inside <untrusted_memory_data_[^>]+>[^\n]*\n?/gim, "");
      s = s.replace(/<\/?untrusted_memory_data_[a-zA-Z0-9]+>/gi, "");
      return s.trim();
    }

    function pad2(n) {
      return n < 10 ? "0" + n : String(n);
    }


    function planKindOf(metrics) {
      var raw = String((metrics && (metrics.planCode || metrics.plan)) || "").toLowerCase();
      if (raw.indexOf("team") !== -1) return "team";
      if (raw.indexOf("plus") !== -1) return "plus";
      if (raw.indexOf("pro") !== -1 || raw.indexOf("vvip") !== -1 || raw.indexOf("enterprise") !== -1) return "pro";
      return "free";
    }

    function planTierOf(metrics) {
      var kind = planKindOf(metrics);
      return kind === "team" ? "pro" : kind;
    }

    function finiteNumber(v) {
      if (v == null || v === "") return null;
      var n = Number(v);
      return isFinite(n) ? n : null;
    }

    function resolvedSlotLimit(metrics) {
      if (!metrics) return null;
      var keys = ["slotLimit", "slot_limit", "platformLimit", "platform_limit"];
      for (var i = 0; i < keys.length; i++) {
        var n = finiteNumber(metrics[keys[i]]);
        if (n != null) return n;
      }
      var kind = planKindOf(metrics);
      if (kind === "team") return null;
      if (kind === "pro") return 10;
      if (kind === "plus") return 4;
      return 2;
    }

    function skillCapOf(metrics) {
      if (metrics) {
        var keys = ["skillLimit", "skill_limit", "skillsLimit", "skills_limit", "skillCap"];
        for (var i = 0; i < keys.length; i++) {
          var n = finiteNumber(metrics[keys[i]]);
          if (n != null) return n;
        }
        var raw = String(metrics.rawText || "");
        var m = raw.match(/Skills\s*上限[：:\s]*(\d+)/i) || raw.match(/skill\s*limit[：:\s]*(\d+)/i);
        if (m) return Number(m[1]);
      }
      var kind = planKindOf(metrics);
      if (kind === "team" || kind === "pro") return 50;
      if (kind === "plus") return 20;
      return 5;
    }

    function spaceNameOf(metrics) {
      function clean(v) {
        if (v == null) return "";
        var s = String(v).trim();
        if (!s || s === "default" || s === "null" || s === "undefined") return "";
        return s;
      }
      if (metrics) {
        var named = clean(metrics.spaceName) || clean(metrics.space_name);
        if (!named && metrics.space && typeof metrics.space === "object") named = clean(metrics.space.name);
        if (!named && typeof metrics.space === "string") named = clean(metrics.space);
        if (named) return named;
        var raw = String(metrics.rawText || "");
        var line = raw.match(/^\s*-\s*(?:当前记忆空间|所属记忆空间|记忆空间名称|记忆空间|Memory space|Current space)[：:]\s*(.+)$/mi);
        if (line) {
          var fromLine = clean(line[1].replace(/[（(].*$/, "").trim());
          if (fromLine && fromLine !== "默认空间" && fromLine !== "預設空間" && fromLine.toLowerCase() !== "default space") return fromLine;
        }
        var id = clean(metrics.spaceId) || clean(metrics.space_id) || (metrics.space && typeof metrics.space === "object" ? clean(metrics.space.id) : "");
        if (id) return id;
      }
      return "默认空间";
    }

    function formatPlanName(metrics) {
      var code = (metrics && metrics.planCode) || "";
      if (!code && metrics && metrics.plan) {
        var m = String(metrics.plan).match(/\b(FREE|PLUS|PRO|TEAM|ENTERPRISE)\b/i);
        code = m ? m[1].toUpperCase() : "";
      }
      if (code === "FREE") return "Free Plan";
      if (code === "PLUS") return "Plus Plan";
      if (code === "PRO") return "Pro Plan";
      if (code === "TEAM") return "Team Plan";
      if (code === "ENTERPRISE") return "Enterprise Plan";
      return (metrics && metrics.plan) ? metrics.plan : "Free Plan";
    }

    function formatSettlingParts(metrics, lang, t) {
      if (!metrics) return { value: "--", sub: t.cardSettlingSub };
      var iso = metrics.nextSettlingIso || "";
      if (!iso && metrics.nextSettling) {
        var isoMatch = String(metrics.nextSettling).match(/ISO[:：]\s*([0-9T:\-.+Z]+)/i);
        if (isoMatch) iso = isoMatch[1].trim();
      }
      if (iso) {
        var dt = new Date(iso);
        if (!isNaN(dt.getTime())) {
          var mon = dt.getMonth() + 1;
          var day = dt.getDate();
          var hh = pad2(dt.getHours());
          var mm = pad2(dt.getMinutes());
          var wIdx = dt.getDay();
          var dateStr = "";
          if (lang === "zh-CN") {
            var wCN = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
            dateStr = mon + "月" + day + "日 " + wCN[wIdx] + " " + hh + ":" + mm;
          } else if (lang === "zh-TW") {
            var wTW = ["週日", "週一", "週二", "週三", "週四", "週五", "週六"];
            dateStr = mon + "月" + day + "日 " + wTW[wIdx] + " " + hh + ":" + mm;
          } else {
            var wEN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
            var mEN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
            dateStr = mEN[dt.getMonth()] + " " + day + ", " + wEN[wIdx] + " " + hh + ":" + mm;
          }

          var diffMs = dt.getTime() - Date.now();
          var relStr = "";
          if (diffMs <= 60000) {
            relStr = t.settlingSoon;
          } else {
            var totalMin = Math.round(diffMs / 60000);
            var days = Math.floor(totalMin / 1440);
            var hours = Math.floor((totalMin % 1440) / 60);
            var mins = totalMin % 60;
            if (lang === "zh-CN") {
              if (days > 0) relStr = "约 " + days + " 天 " + hours + " 小时后";
              else if (hours > 0) relStr = "约 " + hours + " 小时 " + mins + " 分后";
              else relStr = "约 " + mins + " 分后";
            } else if (lang === "zh-TW") {
              if (days > 0) relStr = "約 " + days + " 天 " + hours + " 小時後";
              else if (hours > 0) relStr = "約 " + hours + " 小時 " + mins + " 分後";
              else relStr = "約 " + mins + " 分後";
            } else {
              if (days > 0) relStr = "in ~" + days + "d " + hours + "h";
              else if (hours > 0) relStr = "in ~" + hours + "h " + mins + "m";
              else relStr = "in ~" + mins + "m";
            }
          }
          return { value: dateStr, sub: relStr };
        }
      }
      var clean = String(metrics.nextSettling || "")
        .replace(/[（(][^）)]*ISO[:：][^）)]*[）)]/gi, "")
        .trim();
      return { value: clean || "--", sub: t.cardSettlingSub };
    }

    function callBackendMcp(tool, args) {
      return fetch(API_PREFIX + "/mcp", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ tool: tool, args: args || {} })
      }).then(function (res) {
        return res.json().catch(function () { return { ok: false, error: "响应解析失败" }; });
      });
    }

    // ---- Structured parsers matching real Baize Memory MCP output ----
    function parsePortrait(raw) {
      var text = stripUntrusted(raw);
      var categories = [];
      var entries = [];
      var section = "";
      text.split(/\r?\n/).forEach(function (line) {
        var tr = line.trim();
        if (!tr) return;
        if (/^##\s+Category Summaries/i.test(tr)) { section = "cat"; return; }
        if (/^##\s+Recent Portrait Entries/i.test(tr)) { section = "entry"; return; }
        if (/^#/.test(tr)) return;

        if (section === "cat") {
          var cm = tr.match(/^-\s+\*\*([a-zA-Z0-9_-]+)\*\*[:：]\s*(.+)$/);
          if (cm) categories.push({ key: cm[1].toLowerCase(), text: cm[2].trim() });
        } else if (section === "entry") {
          var em = tr.match(/^-\s+\[([a-zA-Z]+)\s+#(\d+)\s*[·•]\s*([0-9-]+)\]\s*(.+)$/);
          if (em) entries.push({ kind: em[1], id: Number(em[2]), date: em[3], text: em[4].trim() });
          else if (/^-\s+/.test(tr)) entries.push({ kind: "portrait", id: null, date: "", text: tr.replace(/^-\s+/, "") });
        }
      });
      return { categories: categories, entries: entries, raw: text };
    }

    function parseDailyMemory(raw) {
      var text = stripUntrusted(raw);
      var title = "";
      var highlights = [];
      var openLoops = [];
      var pending = [];
      var section = "";
      text.split(/\r?\n/).forEach(function (line) {
        var tr = line.trim();
        if (!tr) return;
        if (/^#\s+/.test(tr) && !title) { title = tr.replace(/^#\s+/, "").trim(); return; }
        if (/^##\s+Highlights/i.test(tr)) { section = "h"; return; }
        if (/^##\s+Open loops/i.test(tr)) { section = "o"; return; }
        if (/^##\s+Pending actions/i.test(tr)) { section = "p"; return; }
        if (/^-\s+/.test(tr)) {
          var body = tr.replace(/^-\s+/, "").trim();
          if (/^none$/i.test(body)) return;
          var tm = body.match(/^\[([^\]]+)\]\s*(.+)$/);
          var item = tm ? { tag: tm[1], text: tm[2].trim() } : { tag: "", text: body };
          if (section === "h") highlights.push(item);
          else if (section === "o") openLoops.push(item);
          else if (section === "p") pending.push(item);
        }
      });
      return { title: title, highlights: highlights, openLoops: openLoops, pending: pending, raw: text };
    }

    function parseRecall(raw) {
      var text = stripUntrusted(raw);
      var memories = [];
      var entities = [];
      var relations = [];
      var section = "mem";
      text.split(/\r?\n/).forEach(function (line) {
        var tr = line.trim();
        if (!tr) return;
        if (/^Personal knowledge base:/i.test(tr)) { section = "kb"; return; }
        if (/^Knowledge graph/i.test(tr)) { section = "rel"; return; }
        if (/^Memory index/i.test(tr)) { section = "mem"; return; }
        if (!/^-\s+/.test(tr)) return;

        var body = tr.replace(/^-\s+/, "").trim();
        if (section === "mem") {
          var mm = body.match(/^\[([a-zA-Z]+)\s+#(\d+)(?:\s*[·•]\s*([0-9-]+))?\]\s*(.+)$/);
          if (mm) {
            memories.push({ kind: mm[1].toLowerCase(), id: Number(mm[2]), date: mm[3] || "", text: mm[4].trim() });
          } else {
            memories.push({ kind: "memory", id: null, date: "", text: body });
          }
        } else if (section === "kb") {
          var km = body.match(/^\[([^\]]+)\]\s*([^:：]+)[:：]\s*(.+?)(?:\s*\(mentions:\s*(\d+)\))?$/i);
          if (km) {
            entities.push({ type: km[1].trim(), name: km[2].trim(), desc: km[3].trim(), mentions: km[4] ? Number(km[4]) : null });
          } else {
            entities.push({ type: "KB", name: body.slice(0, 40), desc: body, mentions: null });
          }
        } else if (section === "rel") {
          var rm = body.match(/^\[([^\]]+)\]\s*(.+?)\s*—(.+?)→\s*(.+)$/);
          if (rm) relations.push({ hop: rm[1].trim(), src: rm[2].trim(), rel: rm[3].trim(), dst: rm[4].trim() });
        }
      });
      return { memories: memories, entities: entities, relations: relations, raw: text };
    }

    function parseStrengthen(raw) {
      var text = stripUntrusted(raw);
      var questions = [];
      text.split(/\r?\n/).forEach(function (line) {
        var tr = line.trim();
        if (!tr) return;
        var m = tr.match(/^(?:-\s*)?#(\d+)\s*[:：]\s*(.+)$/);
        if (m) questions.push({ id: Number(m[1]), question: m[2].trim() });
      });
      return { questions: questions, raw: text };
    }

    function parseConflicts(raw) {
      var text = stripUntrusted(raw);
      if (!text || /no pending memory conflicts/i.test(text) || /^#\s+Memory Portrait/im.test(text)) {
        return { conflicts: [], raw: text };
      }
      var conflicts = [];
      var blocks = text.split(/(?=(?:^|\n)(?:-\s*)?(?:conflict\s*)?#\d+)/i);
      blocks.forEach(function (blk) {
        var b = blk.trim();
        if (!b) return;
        var idm = b.match(/#(\d+)/);
        if (!idm) return;
        var id = Number(idm[1]);
        var am = b.match(/(?:^|\n)\s*(?:A|版本\s*A)[:：]\s*([^\n]+)/i);
        var bm = b.match(/(?:^|\n)\s*(?:B|版本\s*B)[:：]\s*([^\n]+)/i);
        conflicts.push({
          id: id,
          a: am ? am[1].trim() : "",
          b: bm ? bm[1].trim() : "",
          summary: (!am && !bm) ? b : ""
        });
      });
      return { conflicts: conflicts, raw: text };
    }

    function parseSkills(raw) {
      var text = stripUntrusted(raw);
      if (!text || /^#\s+(Memory Portrait|Daily)/im.test(text)) {
        return { counts: null, items: [], raw: "" };
      }
      var counts = null;
      var cm = text.match(/Total Skills:\s*(\d+)\s*\((\d+)\s*active(?:,\s*(\d+)\s*pending review\/disabled)?\)/i);
      if (cm) {
        counts = {
          total: Number(cm[1]),
          active: Number(cm[2]),
          pending: cm[3] ? Number(cm[3]) : 0
        };
      }
      var lines = text.split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean);
      var items = [];
      lines.forEach(function (l) {
        if (/^#/.test(l)) return;
        if (/^-\s+/.test(l)) {
          var body = l.replace(/^-\s+/, "").trim();
          var sm = body.match(/^\[skill\s*#(\d+)\]\s*([^·]+)(?:·\s*(.+))?$/i);
          if (sm) {
            items.push({ id: Number(sm[1]), title: sm[2].trim(), meta: sm[3] ? sm[3].trim() : "" });
          } else {
            items.push({ id: null, title: body, meta: "" });
          }
        }
      });
      return { counts: counts, items: items, raw: text };
    }

    function parseAssets(raw) {
      var text = stripUntrusted(raw);
      var assets = [];
      text.split(/\r?\n/).forEach(function (line) {
        var tr = line.trim();
        if (!tr || /^#/.test(tr)) return;
        var m = tr.match(/^-\s+\[asset\s+#(\d+)\]\s*([^|]+)\|\s*([^|]+)\|\s*([^|]+)\|\s*(.+?)(?:\s*\(updated\s*([0-9-]+)\))?$/i);
        if (m) {
          assets.push({
            id: Number(m[1]),
            category: m[2].trim(),
            name: m[3].trim(),
            status: m[4].trim(),
            desc: m[5].trim(),
            updated: m[6] || ""
          });
        }
      });
      return { assets: assets, raw: text };
    }

    function getCatLabel(key, lang) {
      var meta = CATEGORY_META[key] || CATEGORY_META.other;
      if (lang === "zh-TW") return meta.labelTw;
      if (lang === "en") return meta.labelEn;
      return meta.label;
    }

    var STYLES = {
      pageWrap: {
        height: "100%",
        width: "100%",
        overflowY: "auto",
        padding: "20px 28px 40px",
        boxSizing: "border-box"
      },
      pageInner: {
        maxWidth: "1100px",
        margin: "0 auto"
      },
      root: {
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif",
        display: "flex",
        flexDirection: "column",
        gap: "14px",
        padding: "18px",
        margin: "6px 0 16px",
        borderRadius: "12px",
        border: "1px solid var(--border, rgba(128, 128, 128, 0.24))",
        background: "var(--surface, rgba(128, 128, 128, 0.04))",
        color: "var(--fg, inherit)",
        boxSizing: "border-box"
      },
      header: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "12px",
        flexWrap: "wrap"
      },
      brand: {
        display: "flex",
        alignItems: "center",
        gap: "12px",
        minWidth: "220px",
        flex: "1 1 auto"
      },
      logoBox: {
        width: "48px",
        height: "48px",
        borderRadius: "12px",
        overflow: "hidden",
        flexShrink: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center"
      },
      logoImg: {
        width: "48px",
        height: "48px",
        objectFit: "cover",
        display: "block"
      },
      logoFallback: {
        fontSize: "20px",
        fontWeight: 700,
        color: "currentColor"
      },
      titleRow: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        flexWrap: "wrap"
      },
      title: {
        fontSize: "16px",
        fontWeight: 600,
        lineHeight: 1.3
      },
      badge: {
        fontSize: "11px",
        padding: "2px 8px",
        borderRadius: "999px",
        border: "1px solid var(--border, rgba(128, 128, 128, 0.28))",
        opacity: 0.9,
        whiteSpace: "nowrap"
      },
      desc: {
        fontSize: "12.5px",
        lineHeight: 1.5,
        opacity: 0.78,
        marginTop: "3px"
      },
      introBox: {
        display: "flex",
        flexDirection: "column",
        gap: "10px",
        padding: "13px 14px",
        borderRadius: "10px",
        border: "1px solid var(--border, rgba(128, 128, 128, 0.18))",
        background: "linear-gradient(135deg, rgba(37, 99, 235, 0.05), rgba(14, 165, 233, 0.03))"
      },
      introTitle: {
        fontSize: "13.5px",
        fontWeight: 600,
        lineHeight: 1.35
      },
      introBody: {
        fontSize: "12.5px",
        lineHeight: 1.55,
        opacity: 0.84
      },
      introGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
        gap: "8px"
      },
      introItem: {
        padding: "8px 10px",
        borderRadius: "8px",
        border: "1px solid var(--border, rgba(128, 128, 128, 0.16))",
        background: "rgba(255, 255, 255, 0.03)"
      },
      introItemTitle: {
        fontSize: "12px",
        fontWeight: 600,
        marginBottom: "3px"
      },
      introItemDesc: {
        fontSize: "11.5px",
        lineHeight: 1.45,
        opacity: 0.75
      },
      linkBtn: {
        display: "inline-flex",
        alignItems: "center",
        gap: "4px",
        padding: "7px 12px",
        borderRadius: "8px",
        border: "1px solid var(--border, rgba(128, 128, 128, 0.3))",
        background: "var(--surface2, rgba(128, 128, 128, 0.08))",
        color: "inherit",
        fontSize: "12.5px",
        fontWeight: 500,
        textDecoration: "none",
        cursor: "pointer",
        whiteSpace: "nowrap"
      },
      keyBox: {
        display: "flex",
        flexDirection: "column",
        gap: "8px",
        padding: "12px",
        borderRadius: "10px",
        border: "1px solid var(--border, rgba(128, 128, 128, 0.2))",
        background: "var(--surface2, rgba(128, 128, 128, 0.03))"
      },
      keyHeader: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "8px",
        flexWrap: "wrap",
        fontSize: "12.5px"
      },
      keyRow: {
        display: "flex",
        gap: "8px",
        flexWrap: "wrap",
        alignItems: "center"
      },
      input: {
        flex: "1 1 220px",
        minWidth: "180px",
        padding: "7px 10px",
        borderRadius: "8px",
        border: "1px solid var(--border, rgba(128, 128, 128, 0.32))",
        background: "transparent",
        color: "inherit",
        fontSize: "13px",
        outline: "none",
        boxSizing: "border-box"
      },
      textarea: {
        width: "100%",
        minHeight: "62px",
        padding: "8px 10px",
        borderRadius: "8px",
        border: "1px solid var(--border, rgba(128, 128, 128, 0.32))",
        background: "transparent",
        color: "inherit",
        fontSize: "13px",
        outline: "none",
        resize: "vertical",
        boxSizing: "border-box",
        fontFamily: "inherit"
      },
      primaryBtn: {
        padding: "7px 13px",
        borderRadius: "8px",
        border: "1px solid #2563eb",
        background: "#2563eb",
        color: "#ffffff",
        fontSize: "12.5px",
        fontWeight: 500,
        cursor: "pointer",
        whiteSpace: "nowrap"
      },
      secondaryBtn: {
        padding: "7px 11px",
        borderRadius: "8px",
        border: "1px solid var(--border, rgba(128, 128, 128, 0.3))",
        background: "transparent",
        color: "inherit",
        fontSize: "12.5px",
        cursor: "pointer",
        whiteSpace: "nowrap"
      },
      dangerBtn: {
        padding: "4px 9px",
        borderRadius: "7px",
        border: "1px solid rgba(220, 38, 38, 0.4)",
        background: "rgba(220, 38, 38, 0.08)",
        color: "#dc2626",
        fontSize: "12px",
        cursor: "pointer",
        whiteSpace: "nowrap"
      },
      ghostDangerBtn: {
        padding: "4px 9px",
        borderRadius: "7px",
        border: "1px solid var(--border, rgba(128, 128, 128, 0.28))",
        background: "transparent",
        color: "#b91c1c",
        fontSize: "12px",
        cursor: "pointer",
        whiteSpace: "nowrap"
      },
      hint: {
        fontSize: "12px",
        opacity: 0.72,
        lineHeight: 1.45
      },
      msgOk: {
        fontSize: "12px",
        color: "#15803d",
        background: "rgba(34, 197, 94, 0.1)",
        border: "1px solid rgba(34, 197, 94, 0.25)",
        padding: "7px 10px",
        borderRadius: "8px"
      },
      msgErr: {
        fontSize: "12px",
        color: "#b91c1c",
        background: "rgba(239, 68, 68, 0.1)",
        border: "1px solid rgba(239, 68, 68, 0.25)",
        padding: "7px 10px",
        borderRadius: "8px"
      },
      grid: {
        display: "grid",
        gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
        gap: "10px"
      },
      card: {
        display: "flex",
        flexDirection: "column",
        gap: "4px",
        padding: "11px 12px",
        borderRadius: "10px",
        border: "1px solid var(--border, rgba(128, 128, 128, 0.22))",
        background: "var(--surface2, rgba(128, 128, 128, 0.03))",
        color: "inherit",
        textDecoration: "none",
        cursor: "pointer",
        boxSizing: "border-box",
        textAlign: "left"
      },
      cardActive: {
        display: "flex",
        flexDirection: "column",
        gap: "4px",
        padding: "11px 12px",
        borderRadius: "10px",
        border: "1px solid #2563eb",
        background: "rgba(37, 99, 235, 0.08)",
        color: "inherit",
        textDecoration: "none",
        cursor: "pointer",
        boxSizing: "border-box",
        textAlign: "left"
      },
      cardLabel: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        fontSize: "12px",
        opacity: 0.72
      },
      cardValue: {
        fontSize: "18px",
        fontWeight: 600,
        lineHeight: 1.25
      },
      cardValueSmall: {
        fontSize: "14px",
        fontWeight: 600,
        lineHeight: 1.35
      },
      cardSub: {
        fontSize: "11.5px",
        opacity: 0.68,
        lineHeight: 1.35
      },
      explorer: {
        display: "flex",
        flexDirection: "column",
        gap: "12px",
        padding: "14px",
        borderRadius: "10px",
        border: "1px solid var(--border, rgba(128, 128, 128, 0.22))",
        background: "var(--surface2, rgba(128, 128, 128, 0.02))"
      },
      tabBar: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "16px",
        flexWrap: "wrap",
        borderBottom: "1px solid var(--border, rgba(128, 128, 128, 0.2))",
        paddingBottom: "10px"
      },
      tabGroup: {
        display: "flex",
        alignItems: "center",
        gap: "10px",
        flexWrap: "wrap"
      },
      tabActionGroup: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        flexShrink: 0
      },
      tabBtn: {
        padding: "6px 14px",
        borderRadius: "8px",
        border: "1px solid transparent",
        background: "transparent",
        color: "inherit",
        fontSize: "13px",
        fontWeight: 500,
        cursor: "pointer",
        opacity: 0.75,
        whiteSpace: "nowrap"
      },
      tabBtnActive: {
        padding: "7px 16px",
        borderRadius: "8px",
        border: "1px solid #2563eb",
        background: "rgba(37, 99, 235, 0.1)",
        color: "#2563eb",
        fontSize: "13px",
        fontWeight: 600,
        cursor: "pointer",
        whiteSpace: "nowrap"
      },
      subTabBtn: {
        padding: "4px 10px",
        borderRadius: "999px",
        border: "1px solid var(--border, rgba(128, 128, 128, 0.25))",
        background: "transparent",
        color: "inherit",
        fontSize: "12px",
        cursor: "pointer",
        opacity: 0.8
      },
      subTabBtnActive: {
        padding: "4px 10px",
        borderRadius: "999px",
        border: "1px solid #2563eb",
        background: "#2563eb",
        color: "#ffffff",
        fontSize: "12px",
        fontWeight: 500,
        cursor: "pointer"
      },
      actionBox: {
        display: "flex",
        flexDirection: "column",
        gap: "8px",
        padding: "11px 12px",
        borderRadius: "8px",
        border: "1px solid var(--border, rgba(128, 128, 128, 0.2))",
        background: "rgba(128, 128, 128, 0.03)"
      },
      sectionTitle: {
        fontSize: "13px",
        fontWeight: 600,
        margin: "4px 0 6px",
        opacity: 0.9
      },
      dimGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
        gap: "10px"
      },
      dimCard: {
        display: "flex",
        flexDirection: "column",
        gap: "6px",
        padding: "12px 13px",
        borderRadius: "10px",
        border: "1px solid var(--border, rgba(128, 128, 128, 0.2))",
        background: "rgba(128, 128, 128, 0.025)"
      },
      dimHeader: {
        display: "flex",
        alignItems: "center",
        gap: "7px"
      },
      dimDot: {
        width: "8px",
        height: "8px",
        borderRadius: "999px",
        flexShrink: 0
      },
      dimName: {
        fontSize: "13px",
        fontWeight: 600
      },
      dimText: {
        fontSize: "12.5px",
        lineHeight: 1.6,
        opacity: 0.88
      },
      rowList: {
        display: "flex",
        flexDirection: "column",
        gap: "8px"
      },
      rowCard: {
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: "12px",
        padding: "10px 12px",
        borderRadius: "9px",
        border: "1px solid var(--border, rgba(128, 128, 128, 0.18))",
        background: "rgba(128, 128, 128, 0.02)"
      },
      rowBody: {
        flex: "1 1 auto",
        minWidth: 0,
        display: "flex",
        flexDirection: "column",
        gap: "4px"
      },
      rowMeta: {
        display: "flex",
        alignItems: "center",
        gap: "6px",
        flexWrap: "wrap"
      },
      pill: {
        fontSize: "11px",
        padding: "1px 7px",
        borderRadius: "999px",
        border: "1px solid var(--border, rgba(128, 128, 128, 0.26))",
        background: "rgba(128, 128, 128, 0.06)",
        whiteSpace: "nowrap"
      },
      idPill: {
        fontSize: "11px",
        padding: "1px 7px",
        borderRadius: "6px",
        background: "rgba(37, 99, 235, 0.1)",
        color: "#2563eb",
        fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
        fontWeight: 600,
        whiteSpace: "nowrap"
      },
      rowText: {
        fontSize: "13px",
        lineHeight: 1.58,
        wordBreak: "break-word"
      },
      rowActions: {
        display: "flex",
        alignItems: "center",
        gap: "6px",
        flexShrink: 0
      },
      emptyBox: {
        padding: "22px 16px",
        textAlign: "center",
        fontSize: "13px",
        opacity: 0.7,
        borderRadius: "9px",
        border: "1px dashed var(--border, rgba(128, 128, 128, 0.25))"
      }
    };

    function sourceLabel(t, source) {
      if (source === "file") return t.srcFile;
      if (source === "env") return t.srcEnv;
      return t.srcNone;
    }

    function fmtNum(v, localeTag) {
      if (typeof v !== "number" || !isFinite(v)) return "--";
      return v.toLocaleString(localeTag);
    }

    function MetricCard(props) {
      if (typeof props.onClick === "function") {
        return h(
          "button",
          {
            type: "button",
            onClick: props.onClick,
            style: props.active ? STYLES.cardActive : STYLES.card
          },
          h("div", { style: STYLES.cardLabel }, h("span", null, props.label), h("span", null, "↓")),
          h("div", { style: props.small ? STYLES.cardValueSmall : STYLES.cardValue }, props.value),
          props.sub ? h("div", { style: STYLES.cardSub }, props.sub) : null
        );
      }
      if (props.href) {
        return h(
          "a",
          { href: props.href, target: "_blank", rel: "noopener noreferrer", style: STYLES.card },
          h("div", { style: STYLES.cardLabel }, h("span", null, props.label), h("span", null, "↗")),
          h("div", { style: props.small ? STYLES.cardValueSmall : STYLES.cardValue }, props.value),
          props.sub ? h("div", { style: STYLES.cardSub }, props.sub) : null
        );
      }
      return h(
        "div",
        { style: Object.assign({}, STYLES.card, { cursor: "default" }) },
        h("div", { style: STYLES.cardLabel }, h("span", null, props.label)),
        h("div", { style: props.small ? STYLES.cardValueSmall : STYLES.cardValue }, props.value),
        props.sub ? h("div", { style: STYLES.cardSub }, props.sub) : null
      );
    }

    // Authentic Baize head, taken from git HEAD
    // plugins/dsh-baize-memory/dsh-baize-memory-logo-head.png (white artwork,
    // transparent background). v5 keeps the solid authentic silhouette (not
    // hollowed): tiny detached specks removed, the eye / jaw / cloud-swirl
    // negative spaces opened slightly, alpha edges tightened, then trimmed to
    // the alpha bounds and centered on a 128x128 Lanczos canvas with ~7.8%
    // optical padding so the mark sits at ~15.2px inside the 18px sidebar box.
    // Rendered as a CSS mask filled with currentColor so the sidebar and header
    // marks stay dark on light themes and light on dark.
    var BAIZE_HEAD_MASK_DATA_URL = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIAAAACACAYAAADDPmHLAAAcOUlEQVR42u1daZRcVbX+bnX1REIGMgBhCgkQJolAmERCGJ8SQCAQAz4DGlAik8pTFF0+8EVkEgRE8YHIEBCVwTDPDkwmwhMhQRFIQiKBAElIx07S3VV3vx/n26t2n9xbQ3dVdVXnnrVqVdWd79n77LP3t4cTiAiStvG2VNIFCQMkLWGApCUMkLSEAZKWMEDSEgZIWsIASUsYIGkJA9RyC/i9FYCx3rakbQQMoM89EcBOiTTreUvXuQQYC2A1/ycSYCPUAd4H8FkAwk/SSh1JdeoNTAEIAYwC8C9OBc8CaACQTcja/xkAhtj3Afg4gF0AdHrSoBFAJpEO/XMKEM77ZwHYEsAvKRUa+AGALwMYnegI/ZMBQj7/MgBnAJgG4EyOeFVutwNwNpklsRL60RQQGLGuU8FDAP4DwDgAC7l/AnWDcQDeNrpDNSwUSSRAZcW/lQRpACcA+CmAy7m/EcCLAJ4DcJBHnEo/W92MqnpkgBRy4I/t8A4qhEcD2JxTQQDgUgB/q8KoVOYaAmCbKjLcRsMA+qy7c76HUfZsZzfRItB5/wkArxppUWkGGAvgi/XSv/XEANrBswC8FzHCrOjdyuwv1gLoraWg524P4OB60QNSdUT8LE26EQDuMdtsy/B7UA/m5FLn7sBgDfb/RDJBwgAVUPo+AHAEgBVme4pKYEDmAIAPe0DIMZ7kKNRvQmJv600vkwGsT5TAyrR2AP82ZqCadYr26dw71xAlKLIPjgBwWoRu4bcG3msIgHPJlA281wQy0juJElh5DEA7fTzF8MdpAdwHYInZL0VKgD0BHJ5HdAcGcxAA1wN4GECbYZjz+f1GvfRvPbqD1cbv4mibA+cVHA3gWgA/JrFUTI8BsAbAcg9A0pbl9sMpXaIYQM/LAtiPI//PAG6m1dEJ4BBaJ2IYIJkCKsS0XQB2BfA4HNy7DwGf8wAsNseEAKbnYXQduXvQfFuTR+JsAeAuAN8AcA2A63jdDIChvNbXefwTVTA7+z0D6LPtC+BYQ7AMgJPhIN6xHJXvAZhhRm8XnKv4ZoIy75i5O4q4F/F/W4xpuAWAmwA8AuBEAPMM8UMAlwB4ktveBjCf54X1MJpqvY0H8BcSMA3gCgBf474uTgfLAHxEYh/Bzr8cQDOZJIoYOo0cB2A3AKsAvGaYLzQM9x0A9wO41VgcXQA2ozQ4lgzwbT6bGAap8QlVpBY/Ab83F5HTzPYDxbWMiISSax0isky6t3kisivPS3nXb+T3biLyhog0i8iNInIctzd4xx4oIk3crvu2FpEtReRWEZkrIutE5G989lSN9usGn1qXABkAT/P3pwH8nCOvAd29bk0cjVOpDDYTMbSjGUY57OKof5amn5qLjxiAKTAK53PGCsgA+Aycx1E/J/CeX0K9uZ5rePTb35PNyM6ISJeIZPkJReRlERkXcS07Eu2oPo0j9sv8f6+IfMY7LuDvlJEYEJHZfI5rRWSMiPyE/78RcZ+a/9Qip+oIsmbcHAC/B7AXnNcv7Y2yMwC8bnSalJn3G/g/S4j4K5yz76NEuZDK3xyeL0ZhzPIaXXBRR98F8DkAa3m/hcQcfkLdJF0Pil8tS4BARA4SkRb+HiEij3CE/YTH3C8iXxKRP3B7l4iM5UgdbKRGypMAx4rIWyJyN/+fLyK/EZFJPM4fuYNEZLqI3CQid4rIaiOB7uIx+4rIkBg9oy4+tSb2h4nIPub/Sez0UETuEZE0mQMicjH3LRaRTbmtJUIMTxKRpyjyF5OQH4jIP6gEwhPx+4nIlSKyRDZs6/m9TESmichIEr6J504QkQPqiSFqRQlUhWsqTa0oKHYX5II8GulwEeMfALcpXDsOwA8BHG8Uyi6alEMBnEQRrubkQAB3w4WVwQA56iUMqei9Dxd+dpc5rpOOpI9RkawLT2At4QAa1jUZwO8McV+Ai/vfmjb+zgD+wXMWkBmGABhAJlDiHw/gFs75a2klPMnr2zl6GCHcY/m9tWGk0FgY6vJ9GcCRdADNJEA0lM/xJIDbje1fFwxQK0GhatKpWXWYIeYwuNi+0QAeA3A6FcFhNOOG0UR8lOdMBXAHgaG36CQSAP9HRXIggD8QADoCLnzMMuJKuHSzzchYTQDeBXAbgF8Q50/DRSYN4fFLCSQhxt+QKIEFPjpnX8459rPenD7VKHzrabZBRJ7n9lN4jQEisobb3heRTuoPGW8ub4swK/V7hdm3UES+RWU0ykyNMzkTJbAHSmAgIkNFZJGIrBSRVu5TBetqoxCKiLxuiH0ej5lCVDBDjMC2LBlinYj8i8cpc/gM8gSVvE3MM6Y9IqfMJ6hH4tcSA9gRtK2IPCMi7xmNutkANioJbFshIr81plpojvklzTllnBMJ33aRIbQtEpFLRGQP77nSBt6tW0LXAxCkmT5L6Jt/BsDznKc7uO971At8wGUzeukGeZAvuG0wt62GCxvbm9dopF4wjRr8hQBeQS7MLIXukUf9LsewFjODLHb/R7gcgEMB/JNEPATAg4YJUga/bzDMpGieDctaC2ATBnM8SIviHsM0zciFmIURZmg7GTToL8xQq6lhygRDGfixggygRPmA2n8Q40ASY7rpC6rkmA3g80U+xzBKhqm0GibQ9VyNFLONOh5AvXOr6InTEZoG8CtD/FkU8ecaCZCOMDE1YfROEj/NYzvgononMoBkc2IBYwCMBDCcEgM0LZehn9UgqOXkUH+UpQH8jDiAAFjEYI/tkUsGjZIIyhh/BDDJBIIAwFFEHjeFiyoKCPa0EyuYwuknC+BAAC/1NwaoVQmgRDqKIM+b9MLtQ5SuhcBMiiM3n2cRJOgZyMUKbktP4CQA36RkWBFx/id4zgMkfqqKxK+OnlGDpknaROss8sw9jQTqFJGdaJpNjzENxdj355rrjyPAk6E3zwekxtBUtN7G3U18QKXfv9XDHzYaHMCGUp0oIqtIgE4TAKIEfdIwyo0xDKDHPu4FlnzEa1niH0A38QIR+bd3ne9WOdAjxVCzPQ1A1u8ZwCJsl3nonRhwJ0v0b7wBjdpMZFAUAxzFY79jmGSGud/RHiBk292G+IFU1zU+U0QOrjTMXEuxAENE5EEz6kOP+B38/QyPH27EdEbi29sc2dp+aO79RfoWMoSItT1Lv0RLNUZhxDQUiMgJlF4VfYa+tgICg+Q9CGB/unVb8iioL9NDN5ymWqmm5VgArTQhj/eOeRfAf9OVrMGn1UYAVQHehy7m/QhYVQR76GsGSLGTH6W51WUAHDXhUnApXy8B+D4DL/SYJ0jUQxGf3x+ae4EBHSONlfAeXcUPAbgXLoXMb9Uw/QJjZQwmYDWC77a2UlZBuo9Hv0bZ7GWCQnziNdDOvx3AMYwLAFwg5jkEilKIzwROeSbhSIJBC2j6LfGOHw0X9r0Nzc9bAazzCFRu004ljQazXASXrnYGiV8x5DHdx6M/y4CNVm9KUIKlecwfKQonE427h+jfNMKzxaSBW1Qww1E2klDvVsT6dyA2MNCc8zUAPyDukPUIJiUQHnmIr2DVOQCu5vYb4dLRUhWdgvo4CKRBRO6IMePU7JvC4/cWkR28a/wu4txQet+6TJCIGOVzqqeMlWoa7mxc2/Y6hzO7SNtVDFTtt2aggiqD6K/3NXn9Pcc7bzw7McXf/44xAQu1jPfpMnhDGMGIdtuLInK6iVbKlwqm+5pF5DoROcRLOGk1iSXaLvSCZPotEKQjYUbEKFYGmMrOOkhE/srw7q143u+LMAHL1doITFlGmG9C1+KkgW67VERuMTa9bv+8MXszfMdGwyD9MiBElakOzv97e44czcxph8sL1MDQ78AFi75Dq2CSFwNQqGULKHBtVLii2gDk8gJVWdsNLjT8ISqMWXTPVlIdZ0e4UPPTzHxu6xJladWs4TupOzusliJWbeKr9v89ml8zjTLktxFU1J4i4U+lyXiOsRCKbQ0Fjm/No0im6DFcYxj0bTLokXB1CI8xASpW8RtHF/NYdI8uAlzI+1y6vVvgopqqm1zaB/M+ROSamPnVb+2c59dGzMvFtqyBdX/cg/PFUzAVNr6e77IF4eSLmBnki/9PEG18KSLOcBv6J+aZ6Wx8TGpbXesAgUm/uiYG7i2GkJkezPldXuh4b60F9Ums5DXte7YQ0m4yCtw2xl9xnekHm442U0Re47XfE5Ev9MLSqCkGCIzXDiJygSF+sZ0d9tK009G+D0drsQywLsbF7J97ihe+von5rZHED3qFKyaZ/tFjzxSRpea4P+UpcFEXDJDyMm0vjqnuUcmmzLOchNnOMERY5Ln5GEvDz/ePIZQywA5ebMNiThsDvOMnMoO5wzzn2ZVkgkr5AhTyHAxXuWsGo3AE1S2eqLGAt1IL3xHA3xEdMdwjFQq5OgL3U4nzUULti1G0XqaY85fC1Sm4HS79DYR/t6ZiKHCl7ucTHi6/T6JCIz8QkR2Zgu1H82Q912ulWpajcw2jgAIR+VREqlhYJiljq4Sk80jDGQxK8duLRAPH8DibjnY5waeyS4JKhnTdbnLqrbYflqAD9Jb4IiJfMc/27QjQqZMiOVsEobMF7tdJyDpKebMA0MdE5O8x+tA15vi0SZl7SEQ2K5CfWBNAkIq+YcjF4qeMuA08l2+57qkATQa5zJ6r4VYRaaT4nB6BfzTCpXkHJbxbFE6Q4rVmEzPwp5jQgD6vEj94F7kElyzd4efCFZ1STGEgp4N3kKuXWDa6pSo0/wPAnwzwogjbkQD+x8zPfudk83SyT2T7CUxsQRouiWQaXOXOFnbsTLj6AtmI924uggGCAkCSVh/bmUwXB1RpzMNS5CqLwjx7CLcC2sFwhSe24TELGQRT8wEh+kJD4fLstjIv/QRc8sUeRlFK5en8rEHe8hFoLVwtgNfgCkzMoQ+/hWHkE+DyDFMF7lfO9kUSMkpxU0S0mWjgZmbEq+TIUhrcSlj8KKKit5RTGayUFaBw5yGEcUN0T9jMeERdAFfjP6SmPipCQi1nZ71PYus12+AKNywxnWIDLw6DyyYaHhFzUM4pKGCswluUAmtJtNdiAjp022SGw9kpQ62X+fSXZAmLD0UuR7I8hKtCfP/ZEV4+bY+KyJGeZnuDF5x5AQs3DS7x/pvTr17OOIFCaONsU+xqiClelQ8nOT7i+dRiesEcP9hYBoHUCRKoWu9XWZkrS+13Nglvj51iELPnReSwPB2XNp9Gfk4QkZOZKHIn71cMoLOmDC5lvcdHIvLpIiuHaKzA4gj/hD7PXBMXsEmEeVkXvgDtgJEGMbOfI+jn13aledGUqcwRFMAdpufJDCoE+ZZDOthrnFqAWBr6PT7GJ6L/V0quDqH//jvUU1i4VVqGUSnbA26Fj4lmHj2NsXelBmDq9b8H4GJqz40lmHZBD+b8qJhAMc++BMBf4aqJ/9W4km3N4fvg0s79uAY9rhMuPT6AC5d/z8z/x1HhrRt3sI7m4cz+aTPz59usyWNdpT1xNQ9g/Z/euHwLjfKuEo7vYFjbx43IV8nwgwJSSqeVlQSwGoyLuFlEjqn3xJAW2riN1O7bemneaH3+H9G+zvQy6jn0QtVtsMc6BnI8TzNzGE25dr7X6/QN6HvZCOwM3LI25xWIaFK8Yh6tiZXmHSfSz/JAPYaFq4hcj+5r65TDtg2MU6W35p4FpZRQq8hgd8AtTVOqYwp07pwbA0hFYQWXk/iaMTSeTqUz6jUvQL1ngRcHmC3DdYXwaqkM0AmXbgYPIrbEf4Lgzr+8/VpsYhQlQRMJtoTPMwCuiMV+DBs7uggATKXNm8QIVB8axWv8inhAXTKAT7BSYgn9BIuoa6RKVPjaKLq3jNiv08hVAC7g/yaD24PBoQfTXTucxFtOCRHCZRptHYOWogADzCFzajzjOgC/IXOtr3cGKFa7RwEfQQO6ZwaNyuO4ier4AeheXs5OAVqT6HzkahR1cv90uHI1n8SGGU1bYsPKJdZnERTBpGsB3GC0/k5+VpUTzawUA/QWqgwMEUACbU84NEU4eA1HQpd37u4FPHdxTBY1AhdzrlUfQoa+jFvRvap41hA2HeE9DIro69CYlo2UKG96ulFQ4rv1GQO0sEPae+FHALXdU+BSpceQAO0cCWvgkjvfgFutYwnvO7kMnk6doy/g/XRxyC3h1irc3fNnNBRg5EKEh2EywK1JeEWEYlw32cEpYxaVIg2U+CMIoJxsOmk1xfWm7PzlnFufIiOE3D+6iM4PPR3C1y9UAryO7quE/5bEV+/mOjM/SwQhi7E0lHnmwrmIn4arhlaVglTlZoAGQ8DhfKFSR/4YuEUXdjLWQZqesKxxo44B8FUyiq4LtCnyZ9P6XslC00KbsRJOhysVp8TX+IXWPFNIoZHfQIL/iO8shi5VyQxKl5n4yrG70pWZ79jAdISOxMFwCzLvZDo6bYjRRDH/AYBL4dKnbdHHr8MVdowCWOy2V3neErj6AvN5P5UEe/J7Eb8/B5cinjHEaYCrVjKbzxaQ6c+ESzXPxwS67+c8Pg4zqHxF0jI7fEYxyWFqTGGlIE+iaIOIXJEnb0DX63lA3KKNvsfxcFMqXp0pqz1nzwLjhUyV8F4vGGjXun6j3qfJuLQzeRxUj3jPP4TV0eYw62jbcrt+K+UNtKXd3hW32NKIiE62LzKBBZq+ZlKhwBcPY2oFaHm4lMms0d8/ldxCD9aztsqUfbteRAZGBGi2MuV8AkvH7W6OUwItNM+VZaraaPNeI71sn0ZmD0f5JJQBDjP+gXEi8qbxTgp9GrtIhVciLdeFppmR+62IqFh1YowQkae9DllK59AkhkZHlYcLxS3Luotx/Oj1vxzjkrW/baqVTcnampk6H5mOb6eP/r/M8XO9wI/XTZDGA+JWJ7nMyxCaFiEFrJvXBnf8zki5kMzcyb6q+cygLUTkMb7AzRGdbJNC/0LiPioiv2BxiMeKjLY52Rv5Aaecj2JyBvX/pcbLmDaxCVczYygk8dfzXmtNNFJgqpPYa7Yxt/+3hmm0noG+896SW93UZ4BlklsRJc3/HSLyIT/L6SHtkNyKqBVhgnJEBV9PU+xnnlKZNgqa+uoXwqVJfwouW2gpXMxehwfrSoQt3eEhZQK3kucg5AJHfYXvGQDf8jxx+8NVHPsqctXCWmhZpPmdRa54VJr+/OeMH39TuLiFE3lsE5XIqeYZ36RPIIUNs4SGElNQJW8WFclZVG4VCVwGl1FVDudWxZTADBMkDxCRdzxxq5+TmBtot00i50clXIQROXjzqBjp6N/SFI+06wjbkrL7ehJpf5OVYyNxsuY8lTjPeefuI7k1ijpN/p7NdLrSvN+uVELjKphe5/XHcH5/kvsXciqaXMks4XJc5H3Oz9d6ma3fF7c860wTvKAi+CDTmcWEY2mn3WQyjlvFlVL9fcw5z0bk4q8sMlRMM31281LbDzaxhn6G0TPM4NH7HeYxY5RSewmDV4czmGVXMt5q6karTBhdzTKAzuGL2OkiIq8wIvcLzMgFv1Os8bO6B/V91DScEJF2frGIvEqJspRz6BXGxAxE5NclpKbbQtMwwafg819oUrvm0ZoZ6NU+utGYjlEMoEzwPhlzhbFYlorIP8kMFS0VW46L7G/s78VUoqZ4x5xupoar8hBCRbD96BJwauZdHhNx20itfDBt6oHUyNX6WC+lVRTLRNyvybMgTjPh6oEh/iTz3GFMWNlaEn9dxJSn+4+UOqkP8E3zAs/HxOi3sLPeKWLe99tqdkhowKCJkiu1Vuj57ulhnKAywW20dorpi/2oyceFo6/w9nUYfaTLWBQ3V5r45YoJVC1/GjX9XeAqZz1JTfbv1MYBt/rHw3lg0ocY57bWOGA+QSi2xdOmwaiYZrjEyTcI3eoi0Z28zli4VUF6Wg9ALYoVAC6DW752KDX/D2lJtNE7eTRcsemWiPsJn2s5fSVp7106GeQxlFFA/4lcJLHUCxTcwgSNH4vInw3X70sReVkE0qfz4Tl5rn+Q5JZzz/agykhvI4RLTRwJve9i6xG8TmmargYMLGVcPl6dI+vhKm7fi1xCZprSYZ6x5f2Qq+vpA1e/e9o4RJopQU6h58yWewtjQsPs6As8R1UqYoTHuXAVn2jxPJOh56xRJ1LWi/ix53TA1Th+ky7r7RjY0k4JNheuJnJbmYJqqioB4ClCaQ8K1fJph3ojUr+PMHDxsbQinpTc0rGt3lzeVeJozPZQSmSLvFc2z/kibi3iPUtIp6vaAhXljgfQeS4kR3dxRKzk/hc4b+/IY9spNVYbd+occ739GQb9Fq/zMFzxhFLDywK4ZeBu9oI8BK5U/elwFUtDLzik2OCOVB6X77WMKcwYCaeSrREu48deo7pL0lU4H1DBodFm3/lmFLfRDJpl9l/roWtPE/MHgRNfAoQFRv56OowKSa7zPOSxHDrDHRHm43D6NV6hdfMn+hWqNu9XIzk0MKJstlHw0sxyfdUTkR0ichbTqXfwagllzVTw6xKmACXCjAgHVYtELws/M6KIVJzIz8SIfRuL0GzusyMBq1UGQLqDruwbiY9sK1Veo6hanHYgwZmUyWxdLRvW5F8urlKmBYpONUw1o0gGUML8jfdsMp7LG4izv8i09ZR3zE1FaP5hAcmjaeefIvOeY3wQv/ZiIPQzgv4N9CcGCCIKRigT3O1h6uu9pErF/i1xZuWBV6NcyBebe29ugjRse9BLQx9vJE85W0ZyRR9tUEpaqlQavi8lQCpiemglpr48psMuM6Jbj18k8WXmMgZFUwaw9fxnGd996EkZi0G0EqKNCjBpN5ByJ/WUjjzSQK//Ib18kPi1AKq9PF1FrIBCYdjWNl4H4BIGdk6hxj+IVsECuEWhNDQ6pDY92sTjR2n7Hcit9u0nqaglsgmAu+EydB/ntc4iFhES2WuNscHVt9/B5+wCMCQCYRQ+ZyMRys8ypsDiG1EWVB8k6PXtgpGFXJwNdOqc5c3L2SKngGuMFGkipv8y4/5gXLudzMGHuGVdwl5MAVZ3eMyEfqX7sK9rasUQXxIEXvSQ1svT0T+Ioz9jbOVUgVGkiRqfZypXF/9Pp70/n6Hrm5qRqlXEBiO3qEUG+VcHE5NIkjGRSR1wlUo+zRD2hjwjv09bqgaeQcVlxiRbZAy8vIyhUukiOjGICL2aA1cJtMtz7nydYIxOT0/xexGh5zS6VzmNKlBp4eU0j5sDlwp+EbrX/KvJ1tcrhxaL4jUwc+YwbLi6aCHdQ5NJ7yTq1gpXsfRjxhfxT7iaRZ1mtB/C1LRJcOsJ5vMkvg1XP+B2uAqpQHVWG+33DGBH9UC4okiHmqmjGAm2LiZ9K2Og3sMpARo8B5O6pHcmJL2TmSpWkfCvUGldE5HmhoQByjdV6TKzVwH4ioebx+XchyRMq9HgFe9v4v8zAfxvxIhtKBGbb4ZLiNUc/oQBKiAJ9GGPoZK1p0ds3w0Mo9D5Os8CAGfTSRRXz9c3/5R5GmlO7gBXynU/6ir3U8Hs7DOzrh8zANC9fmAD5+hTiSEMLOL89fRS3kadYH0Rc7VKi80p/odSf9gLLh29HW75u7vg6vjVVas3BkCMgrUTXOjYASTOYAZxrOVnAYA/M0Blfp7rFLpni1FAhW7sOCmVMEDS6kO5SlrCAElLGCBpCQMkLWGApCUMkLSEAZKWMEDSEgZI2kbQ/h9SRTg200jxewAAAABJRU5ErkJggg==";

    function BaizeHeadMask(size, opacity) {
      var sz = size || 18;
      var mask = 'url("' + BAIZE_HEAD_MASK_DATA_URL + '")';
      return h("span", {
        "aria-hidden": "true",
        style: {
          display: "inline-block",
          width: sz,
          height: sz,
          flexShrink: 0,
          opacity: opacity == null ? 1 : opacity,
          backgroundColor: "currentColor",
          maskImage: mask,
          WebkitMaskImage: mask,
          maskRepeat: "no-repeat",
          WebkitMaskRepeat: "no-repeat",
          maskPosition: "center",
          WebkitMaskPosition: "center",
          maskSize: "contain",
          WebkitMaskSize: "contain"
        }
      });
    }

    function BaizeSidebarIcon() {
      return BaizeHeadMask(18, 0.85);
    }

    // ---- Module views ----
    function PortraitView(props) {
      var parsed = parsePortrait(props.text);
      var lang = props.lang;
      var t = props.t;
      if (!parsed.categories.length) {
        return h("div", { style: STYLES.emptyBox }, t.emptyData);
      }
      var sortedCategories = parsed.categories.slice().sort(function (a, b) {
        if (a.key === "other") return b.key === "other" ? 0 : 1;
        if (b.key === "other") return -1;
        var ia = CATEGORY_ORDER.indexOf(a.key);
        var ib = CATEGORY_ORDER.indexOf(b.key);
        if (ia === -1 && ib === -1) return 0;
        if (ia === -1) return 1;
        if (ib === -1) return -1;
        return ia - ib;
      });
      var splitDimLines = function (txt) {
        var s = String(txt || "").trim();
        if (!s) return [];
        var parts = s.split(/(?<=[。；;])\s*(?=[^\s])|\r?\n+/).map(function (p) { return p.trim(); }).filter(Boolean);
        return parts.length ? parts : [s];
      };
      return h("div", { style: STYLES.dimGrid }, sortedCategories.map(function (c, i) {
        var meta = CATEGORY_META[c.key] || CATEGORY_META.other;
        var lines = splitDimLines(c.text);
        return h("div", { key: "dim-" + c.key + "-" + i, style: STYLES.dimCard },
          h("div", { style: STYLES.dimHeader },
            h("span", { style: { width: "8px", height: "8px", borderRadius: "999px", background: meta.color, flexShrink: 0 } }),
            h("span", { style: STYLES.dimName }, getCatLabel(c.key, lang)),
            h("span", { style: STYLES.pill }, c.key)
          ),
          h("div", {
            style: {
              display: "flex",
              flexDirection: "column",
              gap: "6px",
              maxHeight: "220px",
              overflowY: "auto",
              paddingRight: "4px"
            }
          }, lines.map(function (line, li) {
            return h("div", {
              key: "dl-" + c.key + "-" + li,
              style: Object.assign({}, STYLES.dimText, { whiteSpace: "pre-wrap", wordBreak: "break-word" })
            }, line);
          }))
        );
      }));
    }

    function DailyView(props) {
      var parsed = parseDailyMemory(props.text);
      var t = props.t;
      if (!parsed.highlights.length && !parsed.openLoops.length && !parsed.pending.length) {
        return h("div", { style: STYLES.emptyBox }, t.emptyData);
      }
      var renderGroup = function (label, items, color) {
        if (!items.length) return null;
        return h("div", { style: { display: "flex", flexDirection: "column", gap: "6px" } },
          h("div", { style: { fontSize: "13px", fontWeight: 600, color: color, marginTop: "4px" } }, label + " (" + items.length + ")"),
          h("div", { style: STYLES.rowList }, items.map(function (it, idx) {
            return h("div", { key: label + "-" + idx, style: STYLES.rowCard },
              h("div", { style: STYLES.rowBody },
                h("div", { style: STYLES.rowMeta },
                  it.tag ? h("span", { style: STYLES.pill }, it.tag) : null
                ),
                h("div", { style: STYLES.rowText }, it.text)
              )
            );
          }))
        );
      };
      return h("div", { style: { display: "flex", flexDirection: "column", gap: "10px" } },
        parsed.title ? h("div", { style: { fontSize: "14px", fontWeight: 600 } }, parsed.title) : null,
        renderGroup(t.dailyHighlights, parsed.highlights, "#2563eb"),
        renderGroup(t.dailyOpenLoops, parsed.openLoops, "#d97706"),
        renderGroup(t.dailyPending, parsed.pending, "#059669")
      );
    }

    function DailyCalendarPicker(props) {
      var value = props.value || "";
      var availableDates = props.dates || [];
      var dateSet = {};
      availableDates.forEach(function (d) { dateSet[d] = true; });
      var t = props.t;
      var openPair = useState(false);
      var open = openPair[0];
      var setOpen = openPair[1];
      var initDate = value ? new Date(value + "T00:00:00") : (availableDates[0] ? new Date(availableDates[0] + "T00:00:00") : new Date());
      var ymPair = useState({ y: initDate.getFullYear(), m: initDate.getMonth() });
      var ym = ymPair[0];
      var setYm = ymPair[1];

      var firstDay = new Date(ym.y, ym.m, 1).getDay();
      var daysInMonth = new Date(ym.y, ym.m + 1, 0).getDate();
      var cells = [];
      for (var bi = 0; bi < firstDay; bi++) cells.push(null);
      for (var d = 1; d <= daysInMonth; d++) cells.push(d);

      var shiftMonth = function (delta) {
        var dt = new Date(ym.y, ym.m + delta, 1);
        setYm({ y: dt.getFullYear(), m: dt.getMonth() });
      };

      var toIso = function (day) {
        return ym.y + "-" + pad2(ym.m + 1) + "-" + pad2(day);
      };

      return h("div", { style: { position: "relative", display: "inline-flex", alignItems: "center", gap: "6px" } },
        h("button", {
          type: "button",
          style: STYLES.secondaryBtn,
          onClick: function () { setOpen(!open); }
        }, (value || t.dailyPickDate) + " 📅"),
        value
          ? h("button", {
              type: "button",
              style: STYLES.subTabBtn,
              onClick: function () { setOpen(false); props.onSelect(""); }
            }, t.dailyLatestBtn)
          : null,
        open
          ? h("div", {
              style: {
                position: "absolute",
                top: "calc(100% + 6px)",
                left: 0,
                zIndex: 50,
                width: "260px",
                padding: "10px",
                borderRadius: "12px",
                border: "1px solid var(--border, rgba(128, 128, 128, 0.28))",
                background: "var(--surface, #1a1b1e)",
                boxShadow: "0 12px 30px rgba(0, 0, 0, 0.35)"
              }
            },
            h("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "8px" } },
              h("button", { type: "button", style: STYLES.subTabBtn, onClick: function () { shiftMonth(-1); } }, "‹"),
              h("span", { style: { fontSize: "13px", fontWeight: 600 } }, ym.y + "-" + pad2(ym.m + 1)),
              h("button", { type: "button", style: STYLES.subTabBtn, onClick: function () { shiftMonth(1); } }, "›")
            ),
            h("div", { style: { display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "2px", textAlign: "center", fontSize: "11px", opacity: 0.6, marginBottom: "4px" } },
              (t.dailyWeekdays || ["日","一","二","三","四","五","六"]).map(function (wd) {
                return h("div", { key: wd }, wd);
              })
            ),
            h("div", { style: { display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "2px" } },
              cells.map(function (day, ci) {
                if (day == null) return h("div", { key: "emp-" + ci });
                var iso = toIso(day);
                var hasData = Boolean(dateSet[iso]);
                var isSelected = value === iso;
                return h("button", {
                  key: iso,
                  type: "button",
                  onClick: function () { setOpen(false); props.onSelect(iso); },
                  style: {
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "2px",
                    height: "32px",
                    borderRadius: "7px",
                    border: isSelected ? "1px solid #2563eb" : "1px solid transparent",
                    background: isSelected ? "rgba(37, 99, 235, 0.16)" : "transparent",
                    color: "inherit",
                    fontSize: "12px",
                    cursor: "pointer"
                  }
                },
                  h("span", { style: { lineHeight: 1 } }, String(day)),
                  h("span", {
                    style: {
                      width: "5px",
                      height: "5px",
                      borderRadius: "999px",
                      background: hasData ? "#2563eb" : "transparent"
                    }
                  })
                );
              })
            )
          )
          : null
      );
    }

    function RecallRowView(props) {
      var parsed = parseRecall(props.text);
      var t = props.t;
      var confirmPair = useState(null);
      var confirmId = confirmPair[0];
      var setConfirmId = confirmPair[1];

      var visibleMemories = props.onlyInstant
        ? parsed.memories.filter(function (m) { return m.kind !== "portrait"; })
        : parsed.memories;
      if (props.onlyInstant && props.instantPending === 0 && !props.hasQuery) {
        visibleMemories = [];
      }

      if (props.onlyInstant) {
        if (!visibleMemories.length) {
          return h("div", { style: STYLES.emptyBox }, t.instantEmpty);
        }
      } else if (!visibleMemories.length && !parsed.entities.length && !parsed.relations.length) {
        return h("div", { style: STYLES.emptyBox }, t.emptyData);
      }

      return h("div", { style: { display: "flex", flexDirection: "column", gap: "12px" } },
        visibleMemories.length
          ? h("div", { style: STYLES.rowList }, visibleMemories.map(function (m, idx) {
              var isConfirming = m.id != null && confirmId === m.id;
              return h("div", { key: "rm-" + (m.id || idx), style: STYLES.rowCard },
                h("div", { style: STYLES.rowBody },
                  h("div", { style: STYLES.rowMeta },
                    m.id != null ? h("span", { style: STYLES.idPill }, "#" + m.id) : null,
                    h("span", { style: STYLES.pill }, m.kind === "portrait" ? "画像" : "记忆"),
                    m.date ? h("span", { style: STYLES.pill }, m.date) : null
                  ),
                  h("div", { style: STYLES.rowText }, m.text)
                ),
                m.id != null
                  ? h("div", { style: STYLES.rowActions },
                      isConfirming
                        ? [
                            h("button", {
                              key: "yes",
                              type: "button",
                              style: STYLES.dangerBtn,
                              onClick: function () { setConfirmId(null); props.onForget(m.id, m.kind); }
                            }, t.btnConfirmForget),
                            h("button", {
                              key: "no",
                              type: "button",
                              style: STYLES.secondaryBtn,
                              onClick: function () { setConfirmId(null); }
                            }, t.btnCancel)
                          ]
                        : h("button", {
                            type: "button",
                            style: STYLES.ghostDangerBtn,
                            onClick: function () { setConfirmId(m.id); }
                          }, t.btnForget)
                    )
                  : null
              );
            }))
          : null,
        parsed.entities.length
          ? h("div", { style: { display: "flex", flexDirection: "column", gap: "6px" } },
              h("div", { style: STYLES.sectionTitle }, t.kbEntitiesTitle + " (" + parsed.entities.length + ")"),
              h("div", { style: STYLES.dimGrid }, parsed.entities.map(function (e, idx) {
                return h("div", { key: "rke-" + idx, style: STYLES.dimCard },
                  h("div", { style: STYLES.rowMeta },
                    h("span", { style: STYLES.idPill }, e.type),
                    h("span", { style: STYLES.dimName }, e.name),
                    e.mentions != null ? h("span", { style: STYLES.pill }, e.mentions + " mentions") : null
                  ),
                  h("div", { style: STYLES.dimText }, e.desc)
                );
              }))
            )
          : null
      );
    }

    function StrengthenListView(props) {
      var parsed = parseStrengthen(props.text);
      var t = props.t;
      var draftsPair = useState({});
      var drafts = draftsPair[0];
      var setDrafts = draftsPair[1];
      var busyIdPair = useState(null);
      var busyId = busyIdPair[0];
      var setBusyId = busyIdPair[1];

      if (!parsed.questions.length) {
        return h("div", { style: STYLES.emptyBox }, t.strengthenEmpty);
      }

      return h("div", { style: STYLES.rowList }, parsed.questions.map(function (q) {
        var val = drafts[q.id] || "";
        var isBusy = busyId === q.id;
        return h("div", { key: "sq-" + q.id, style: { display: "flex", flexDirection: "column", gap: "8px", padding: "12px 13px", borderRadius: "10px", border: "1px solid var(--border, rgba(128, 128, 128, 0.2))", background: "rgba(128, 128, 128, 0.025)" } },
          h("div", { style: STYLES.rowMeta },
            h("span", { style: STYLES.idPill }, "#" + q.id),
            h("span", { style: { fontSize: "13px", fontWeight: 500, lineHeight: 1.5 } }, q.question)
          ),
          h("div", { style: { display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" } },
            h("button", {
              type: "button",
              disabled: isBusy,
              style: STYLES.primaryBtn,
              onClick: function () {
                setBusyId(q.id);
                props.onSubmit(q.id, t.ansStrengthenConfirm).finally(function () { setBusyId(null); });
              }
            }, isBusy ? t.btnBusy : t.btnStrengthenConfirm),
            h("button", {
              type: "button",
              disabled: isBusy,
              style: STYLES.secondaryBtn,
              onClick: function () {
                setBusyId(q.id);
                props.onSubmit(q.id, t.ansStrengthenContext).finally(function () { setBusyId(null); });
              }
            }, t.btnStrengthenContext),
            h("button", {
              type: "button",
              disabled: isBusy,
              style: STYLES.dangerBtn,
              onClick: function () {
                setBusyId(q.id);
                props.onSubmit(q.id, t.ansStrengthenForget).finally(function () { setBusyId(null); });
              }
            }, t.btnStrengthenForget)
          ),
          h("div", { style: { display: "flex", gap: "8px", alignItems: "flex-start", flexWrap: "wrap" } },
            h("input", {
              type: "text",
              value: val,
              onChange: function (e) {
                var next = Object.assign({}, drafts);
                next[q.id] = e.target.value;
                setDrafts(next);
              },
              placeholder: t.answerPlaceholder,
              style: STYLES.input
            }),
            h("button", {
              type: "button",
              disabled: isBusy,
              style: STYLES.secondaryBtn,
              onClick: function () {
                setBusyId(q.id);
                props.onSubmit(q.id, val).then(function (ok) {
                  if (ok) {
                    var next = Object.assign({}, drafts);
                    delete next[q.id];
                    setDrafts(next);
                  }
                }).finally(function () { setBusyId(null); });
              }
            }, isBusy ? t.btnBusy : t.btnSubmitAnswer)
          )
        );
      }));
    }

    function ConflictsListView(props) {
      var parsed = parseConflicts(props.text);
      var t = props.t;
      if (!parsed.conflicts.length) {
        return h("div", { style: STYLES.emptyBox }, t.conflictEmpty);
      }
      return h("div", { style: STYLES.rowList }, parsed.conflicts.map(function (c) {
        return h("div", { key: "cf-" + c.id, style: STYLES.dimCard },
          h("div", { style: STYLES.rowMeta },
            h("span", { style: STYLES.idPill }, "#" + c.id)
          ),
          c.summary ? h("div", { style: STYLES.rowText }, c.summary) : null,
          (c.a || c.b)
            ? h("div", { style: STYLES.dimGrid },
                h("div", { style: { padding: "8px 10px", borderRadius: "8px", border: "1px solid var(--border, rgba(128, 128, 128, 0.2))" } },
                  h("div", { style: { fontSize: "11.5px", fontWeight: 600, marginBottom: "4px", opacity: 0.7 } }, "版本 A"),
                  h("div", { style: STYLES.rowText }, c.a)
                ),
                h("div", { style: { padding: "8px 10px", borderRadius: "8px", border: "1px solid var(--border, rgba(128, 128, 128, 0.2))" } },
                  h("div", { style: { fontSize: "11.5px", fontWeight: 600, marginBottom: "4px", opacity: 0.7 } }, "版本 B"),
                  h("div", { style: STYLES.rowText }, c.b)
                )
              )
            : null,
          h("div", { style: { display: "flex", gap: "8px", justifyContent: "flex-end" } },
            h("button", { type: "button", style: STYLES.primaryBtn, onClick: function () { props.onResolve(c.id, "a"); } }, t.btnChooseA),
            h("button", { type: "button", style: STYLES.secondaryBtn, onClick: function () { props.onResolve(c.id, "b"); } }, t.btnChooseB)
          )
        );
      }));
    }

    function GraphView(props) {
      var sub = props.sub;
      var t = props.t;
      var kind = planKindOf(props.metrics);
      var cap = skillCapOf(props.metrics);
      if (sub === "kb" && kind === "free") {
        return h("div", { style: STYLES.emptyBox },
          "Free 方案的知识库与记忆图谱已锁定。Skills 仍可查看，上限 " + cap + "。升级 Plus 解锁知识库，升级 Pro 解锁多跳图谱。"
        );
      }
      if (sub === "skills") {
        var sp = parseSkills(props.text);
        var countLine = null;
        if (sp.counts) {
          var parts = sp.counts.active + t.skillsSummaryActive;
          if (sp.counts.pending > 0) parts += ", " + sp.counts.pending + t.skillsSummaryPending;
          countLine = t.skillsSummaryPrefix + sp.counts.total + t.skillsSummaryMid + parts + t.skillsSummaryEnd;
        }
        return h("div", { style: { display: "flex", flexDirection: "column", gap: "8px" } },
          h("div", { style: { fontSize: "12.5px", opacity: 0.78 } }, (countLine ? countLine + " · " : "") + "Skills 上限 " + cap),
          sp.items.length
            ? h("div", { style: STYLES.rowList }, sp.items.map(function (it, i) {
                return h("div", { key: "si-" + (it.id || i), style: STYLES.rowCard },
                  h("div", { style: STYLES.rowBody },
                    h("div", { style: STYLES.rowMeta },
                      it.id != null ? h("span", { style: STYLES.idPill }, "#" + it.id) : null,
                      h("span", { style: { fontSize: "13px", fontWeight: 500 } }, it.title)
                    ),
                    it.meta ? h("div", { style: { fontSize: "12px", opacity: 0.7 } }, it.meta) : null
                  )
                );
              }))
            : h("div", { style: STYLES.emptyBox }, t.skillsEmpty)
        );
      }
      var kp = parseRecall(props.text);
      if (!kp.entities.length) {
        return h("div", { style: STYLES.emptyBox }, t.emptyData);
      }
      return h("div", { style: { display: "flex", flexDirection: "column", gap: "14px" } },
        kp.entities.length
          ? h("div", { style: { display: "flex", flexDirection: "column", gap: "6px" } },
              h("div", { style: STYLES.sectionTitle }, t.kbEntitiesTitle + " (" + kp.entities.length + ")"),
              h("div", { style: STYLES.dimGrid }, kp.entities.map(function (e, i) {
                return h("div", { key: "kbe-" + i, style: STYLES.dimCard },
                  h("div", { style: STYLES.rowMeta },
                    h("span", { style: STYLES.idPill }, e.type),
                    h("span", { style: STYLES.dimName }, e.name),
                    e.mentions != null ? h("span", { style: STYLES.pill }, e.mentions + " mentions") : null
                  ),
                  h("div", { style: STYLES.dimText }, e.desc)
                );
              }))
            )
          : null,
        null
      );
    }

    function BaizeDashboardPanel() {
      var lang = detectLang();
      var t = I18N[lang] || I18N["zh-CN"];

      var logoErrState = useState(false);
      var logoErr = logoErrState[0];
      var setLogoErr = logoErrState[1];

      var statePair = useState({ loading: true, configured: false, keyMasked: "", source: "none" });
      var connState = statePair[0];
      var setConnState = statePair[1];

      var inputPair = useState("");
      var keyInput = inputPair[0];
      var setKeyInput = inputPair[1];

      var busyPair = useState(false);
      var busy = busyPair[0];
      var setBusy = busyPair[1];

      var msgPair = useState(null);
      var notice = msgPair[0];
      var setNotice = msgPair[1];

      var metricsPair = useState(null);
      var metrics = metricsPair[0];
      var setMetrics = metricsPair[1];

      var fetchedAtPair = useState("");
      var fetchedAt = fetchedAtPair[0];
      var setFetchedAt = fetchedAtPair[1];

      var activeTabPair = useState("portrait");
      var activeTab = activeTabPair[0];
      var setActiveTab = activeTabPair[1];

      var portraitSubPair = useState("portrait");
      var portraitSub = portraitSubPair[0];
      var setPortraitSub = portraitSubPair[1];

      var graphSubPair = useState("skills");
      var graphSub = graphSubPair[0];
      var setGraphSub = graphSubPair[1];

      var dailyDatePair = useState("");
      var dailyDate = dailyDatePair[0];
      var setDailyDate = dailyDatePair[1];
      var dailyDatesPair = useState([]);
      var dailyDates = dailyDatesPair[0];
      var setDailyDates = dailyDatesPair[1];

      var instantQueryPair = useState("");
      var instantQuery = instantQueryPair[0];
      var setInstantQuery = instantQueryPair[1];

      var kbQueryPair = useState("");
      var kbQuery = kbQueryPair[0];
      var setKbQuery = kbQueryPair[1];

      var tabLoadingPair = useState(false);
      var tabLoading = tabLoadingPair[0];
      var setTabLoading = tabLoadingPair[1];

      var tabNoticePair = useState(null);
      var tabNotice = tabNoticePair[0];
      var setTabNotice = tabNoticePair[1];

      var tabContentPair = useState("");
      var tabContent = tabContentPair[0];
      var setTabContent = tabContentPair[1];

      var writeTextPair = useState("");
      var writeText = writeTextPair[0];
      var setWriteText = writeTextPair[1];

      var inFlightRef = useRef(false);
      var lastFetchRef = useRef(0);
      var configuredRef = useRef(false);
      var tabReqIdRef = useRef(0);

      var fetchStatus = useCallback(function (overrideKey, opts) {
        var silent = Boolean(opts && opts.silent);
        if (inFlightRef.current && !overrideKey) return Promise.resolve();
        inFlightRef.current = true;
        setBusy(true);
        if (!silent) setNotice(null);
        return fetch(API_PREFIX + "/status", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(overrideKey ? { apiKey: overrideKey } : {})
        })
          .then(function (res) { return res.json().catch(function () { return { ok: false, error: t.msgParseErr }; }); })
          .then(function (data) {
            if (data && data.ok && data.metrics) {
              setMetrics(data.metrics);
              lastFetchRef.current = Date.now();
              setFetchedAt(data.fetchedAt ? new Date(data.fetchedAt).toLocaleTimeString(t.localeTag) : "");
              if (!silent) setNotice({ type: "ok", text: t.msgSynced });
            } else {
              setNotice({ type: "err", text: (data && data.error) || t.msgFetchErr });
            }
          })
          .catch(function () { setNotice({ type: "err", text: t.msgLocalErr }); })
          .finally(function () { inFlightRef.current = false; setBusy(false); });
      }, [t]);

      var loadTabData = useCallback(function (tab, opts) {
        if (!configuredRef.current) return;
        var pSub = (opts && opts.portraitSub) || portraitSub;
        var gSub = (opts && opts.graphSub) || graphSub;
        var dDate = (opts && typeof opts.dailyDate === "string") ? opts.dailyDate : dailyDate;
        var iQuery = (opts && typeof opts.instantQuery === "string") ? opts.instantQuery : instantQuery;
        var kQuery = (opts && typeof opts.kbQuery === "string") ? opts.kbQuery : kbQuery;

        var tool = "profile_get";
        var args = {};
        if (tab === "portrait") {
          if (pSub === "daily") {
            tool = "daily_memory_get";
            if (dDate.trim()) args = { date: dDate.trim() };
          } else {
            tool = "profile_get";
          }
        } else if (tab === "instant") {
          tool = "memory_recall";
          args = iQuery.trim() ? { query: iQuery.trim(), limit: 20 } : { limit: 20 };
        } else if (tab === "strengthen") {
          tool = "memory_strengthen_answer";
          args = {};
        } else if (tab === "conflicts") {
          tool = "memory_conflict_resolve";
          args = {};
        } else if (tab === "graph") {
          if (gSub === "kb") {
            tool = "knowledge_search";
            args = { query: kQuery.trim() || "项目 偏好 工作 工具 系统 部署 家庭 交易 资产", limit: 20 };
          } else {
            tool = "skill_list";
          }
        }

        var reqId = ++tabReqIdRef.current;
        setTabLoading(true);
        setTabNotice(null);
        callBackendMcp(tool, args)
          .then(function (data) {
            if (reqId !== tabReqIdRef.current) return;
            if (data && data.ok) {
              var txt = data.text || "";
              setTabContent(txt);
              if (tool === "daily_memory_get") {
                var found = [];
                if (data.structuredContent && Array.isArray(data.structuredContent.dates)) {
                  found = found.concat(data.structuredContent.dates);
                }
                var matches = txt.match(/\b\d{4}-\d{2}-\d{2}\b/g);
                if (matches) found = found.concat(matches);
                if (found.length) {
                  setDailyDates(function (prev) {
                    var seen = {};
                    prev.concat(found).forEach(function (d) { if (/^\d{4}-\d{2}-\d{2}$/.test(d)) seen[d] = true; });
                    return Object.keys(seen).sort().reverse();
                  });
                }
              }
            } else {
              setTabContent("");
              setTabNotice({ type: "err", text: (data && data.error) || t.msgFetchErr });
            }
          })
          .catch(function () {
            if (reqId !== tabReqIdRef.current) return;
            setTabNotice({ type: "err", text: t.msgLocalErr });
          })
          .finally(function () {
            if (reqId !== tabReqIdRef.current) return;
            setTabLoading(false);
          });
      }, [portraitSub, graphSub, dailyDate, instantQuery, kbQuery, t]);

      var syncStateAndStatus = useCallback(function (force) {
        return fetch(API_PREFIX + "/state")
          .then(function (res) { return res.json(); })
          .then(function (data) {
            var configured = Boolean(data && data.configured);
            configuredRef.current = configured;
            setConnState({
              loading: false,
              configured: configured,
              keyMasked: (data && data.keyMasked) || "",
              source: (data && data.source) || "none"
            });
            if (configured) {
              var stale = Date.now() - lastFetchRef.current >= MIN_AUTO_REFRESH_MS;
              if (force || stale) {
                fetchStatus("", { silent: true });
                loadTabData("portrait", { portraitSub: "portrait" });
              }
            }
          })
          .catch(function () {
            configuredRef.current = false;
            setConnState({ loading: false, configured: false, keyMasked: "", source: "none" });
          });
      }, [fetchStatus, loadTabData]);

      useEffect(function () {
        syncStateAndStatus(true);
        var onFocusOrVisible = function () {
          if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
          if (Date.now() - lastFetchRef.current >= MIN_AUTO_REFRESH_MS) syncStateAndStatus(false);
        };
        if (typeof window !== "undefined") window.addEventListener("focus", onFocusOrVisible);
        if (typeof document !== "undefined") document.addEventListener("visibilitychange", onFocusOrVisible);
        return function () {
          if (typeof window !== "undefined") window.removeEventListener("focus", onFocusOrVisible);
          if (typeof document !== "undefined") document.removeEventListener("visibilitychange", onFocusOrVisible);
        };
      }, [syncStateAndStatus]);

      var selectTab = function (tab) {
        setActiveTab(tab);
        setTabNotice(null);
        setTabContent("");
        if (configuredRef.current) loadTabData(tab);
      };

      var handleSaveAndTest = function () {
        var trimmed = keyInput.trim();
        if (!trimmed) {
          if (connState.configured) fetchStatus("");
          else setNotice({ type: "err", text: t.msgNeedKey });
          return;
        }
        setBusy(true);
        setNotice(null);
        fetch(API_PREFIX + "/config", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ apiKey: trimmed })
        })
          .then(function (res) { return res.json(); })
          .then(function (data) {
            if (!data || !data.ok) {
              setNotice({ type: "err", text: (data && data.error) || t.msgSaveErr });
              setBusy(false);
              return;
            }
            configuredRef.current = true;
            setConnState({ loading: false, configured: true, keyMasked: data.keyMasked || "", source: data.source || "file" });
            setKeyInput("");
            fetchStatus("");
            loadTabData(activeTab);
          })
          .catch(function () { setNotice({ type: "err", text: t.msgSaveNetErr }); setBusy(false); });
      };

      var handleClear = function () {
        setBusy(true);
        setNotice(null);
        fetch(API_PREFIX + "/config", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ clear: true })
        })
          .then(function (res) { return res.json(); })
          .then(function (data) {
            var configured = Boolean(data && data.configured);
            configuredRef.current = configured;
            lastFetchRef.current = 0;
            setConnState({ loading: false, configured: configured, keyMasked: (data && data.keyMasked) || "", source: (data && data.source) || "none" });
            setMetrics(null);
            setTabContent("");
            setFetchedAt("");
            setNotice({ type: "ok", text: t.msgCleared });
          })
          .catch(function () { setNotice({ type: "err", text: t.msgClearErr }); })
          .finally(function () { setBusy(false); });
      };

      var handleQuickWrite = function () {
        var text = writeText.trim();
        if (!text) { setTabNotice({ type: "err", text: t.writeEmptyErr }); return; }
        setTabLoading(true);
        setTabNotice(null);
        callBackendMcp("memory_write", { text: text, source: "dsh-panel" })
          .then(function (data) {
            if (data && data.ok) {
              setWriteText("");
              setTabNotice({ type: "ok", text: t.writeOk });
              fetchStatus("", { silent: true });
              loadTabData("instant");
            } else {
              setTabNotice({ type: "err", text: (data && data.error) || t.msgFetchErr });
            }
          })
          .finally(function () { setTabLoading(false); });
      };

      var handleForget = function (id, kind) {
        setTabLoading(true);
        setTabNotice(null);
        callBackendMcp("memory_forget", { id: id, kind: kind === "portrait" ? "portrait" : "instant" })
          .then(function (data) {
            if (data && data.ok) {
              setTabNotice({ type: "ok", text: t.forgetOk });
              fetchStatus("", { silent: true });
              loadTabData("instant");
            } else {
              setTabNotice({ type: "err", text: (data && data.error) || t.msgFetchErr });
            }
          })
          .finally(function () { setTabLoading(false); });
      };

      var handleSubmitStrengthenRow = function (qId, answer) {
        var ans = String(answer || "").trim();
        if (!ans) {
          setTabNotice({ type: "err", text: t.answerNeedText });
          return Promise.resolve(false);
        }
        setTabNotice(null);
        return callBackendMcp("memory_strengthen_answer", { questionId: qId, answer: ans })
          .then(function (data) {
            if (data && data.ok) {
              setTabNotice({ type: "ok", text: t.answerOk });
              fetchStatus("", { silent: true });
              loadTabData("strengthen");
              return true;
            }
            setTabNotice({ type: "err", text: (data && data.error) || t.msgFetchErr });
            return false;
          });
      };

      var handleResolveConflictRow = function (cId, choice) {
        setTabLoading(true);
        setTabNotice(null);
        callBackendMcp("memory_conflict_resolve", { conflictId: cId, choice: choice })
          .then(function (data) {
            if (data && data.ok) {
              setTabNotice({ type: "ok", text: t.conflictOk });
              fetchStatus("", { silent: true });
              loadTabData("conflicts");
            } else {
              setTabNotice({ type: "err", text: (data && data.error) || t.msgFetchErr });
            }
          })
          .finally(function () { setTabLoading(false); });
      };

      var recallDisplay = metrics ? fmtNum(metrics.monthCalls, t.localeTag) : "--";
      var graphDisplay = !metrics
        ? "--"
        : (planKindOf(metrics) === "free"
          ? (fmtNum(metrics.skillsCount, t.localeTag) + " / 锁定")
          : (fmtNum(metrics.skillsCount, t.localeTag) + " / " + fmtNum(metrics.kbCount, t.localeTag)));
      var planDisplay = metrics ? formatPlanName(metrics) : (connState.configured ? t.pendingRefresh : t.disconnected);
      var planSub = t.cardPlanSub;
      if (metrics) {
        var slotLimitShown = resolvedSlotLimit(metrics);
        if (metrics.connectedPlatforms != null && slotLimitShown != null) {
          planSub = t.slotLabel + metrics.connectedPlatforms + "/" + slotLimitShown;
        } else if (slotLimitShown != null) {
          planSub = t.slotLabel + "—/" + slotLimitShown;
        } else {
          planSub = t.slotLabel + "—/—";
        }
        if (metrics.inTrial) planSub = planSub + " · " + t.trialSub;
      }
      var settlingParts = formatSettlingParts(metrics, lang, t);

      var tabWebHref = LINKS.app;
      if (activeTab === "instant") tabWebHref = LINKS.instant;
      else if (activeTab === "strengthen") tabWebHref = LINKS.strengthen;
      else if (activeTab === "conflicts") tabWebHref = LINKS.conflicts;
      else if (activeTab === "graph") tabWebHref = LINKS.knowledge;

      var renderTabBody = function () {
        if (tabLoading) {
          return h("div", { style: { fontSize: "13px", opacity: 0.72, padding: "14px 4px" } }, t.loading);
        }
        if (activeTab === "portrait") {
          return portraitSub === "daily"
            ? h(DailyView, { text: tabContent, t: t })
            : h(PortraitView, { text: tabContent, lang: lang, t: t });
        }
        if (activeTab === "instant") {
          return h(RecallRowView, {
            text: tabContent,
            t: t,
            onForget: handleForget,
            onlyInstant: true,
            instantPending: metrics ? metrics.instantPending : null,
            hasQuery: Boolean(instantQuery.trim())
          });
        }
        if (activeTab === "strengthen") {
          return h(StrengthenListView, { text: tabContent, t: t, onSubmit: handleSubmitStrengthenRow });
        }
        if (activeTab === "conflicts") {
          return h(ConflictsListView, { text: tabContent, t: t, onResolve: handleResolveConflictRow });
        }
        if (activeTab === "graph") {
          return h(GraphView, { text: tabContent, sub: graphSub, t: t, metrics: metrics });
        }
        return null;
      };

      return h(
        "div",
        { style: STYLES.root },
        h(
          "div",
          { style: STYLES.header },
          h(
            "div",
            { style: STYLES.brand },
            h(
              "div",
              { style: STYLES.logoBox },
              logoErr
                ? h("span", { style: STYLES.logoFallback }, t.logoFallback)
                : h("img", {
                    src: API_PREFIX + "/icon?v=" + VERSION + "-crop",
                    alt: t.logoAlt,
                    style: STYLES.logoImg,
                    onError: function () { setLogoErr(true); }
                  })
            ),
            h(
              "div",
              null,
              h(
                "div",
                { style: STYLES.titleRow },
                h("span", { style: STYLES.title }, t.brandTitle),
                h("span", { style: STYLES.badge }, "v" + VERSION),
                h("span", { style: STYLES.badge },
                  connState.loading
                    ? t.loading
                    : (connState.configured ? t.configuredPrefix + sourceLabel(t, connState.source) : t.notConfigured)
                ),
                (connState.configured || metrics)
                  ? h("span", { style: STYLES.badge, title: spaceNameOf(metrics) }, spaceNameOf(metrics))
                  : null
              ),
              h("div", { style: STYLES.desc }, t.brandDesc)
            )
          ),
          h("a", { href: LINKS.app, target: "_blank", rel: "noopener noreferrer", style: STYLES.linkBtn }, t.openConsole)
        ),
        h(
          "div",
          { style: STYLES.introBox },
          h("div", { style: STYLES.introTitle }, t.introTitle),
          h("div", { style: STYLES.introBody }, t.introBody),
          h(
            "div",
            { style: STYLES.introGrid },
            (t.introCards || []).map(function (ic, idx) {
              return h("div", { key: "intro-c-" + idx, style: STYLES.introItem },
                h("div", { style: STYLES.introItemTitle }, ic.title),
                h("div", { style: STYLES.introItemDesc }, ic.desc)
              );
            })
          )
        ),
        h(
          "div",
          { style: STYLES.keyBox },
          h("div", { style: STYLES.keyHeader },
            h("span", null, t.keyLabel, connState.configured ? t.keyCurrent + connState.keyMasked : t.keyEmpty),
            h("a", { href: LINKS.mcp, target: "_blank", rel: "noopener noreferrer", style: { color: "inherit", opacity: 0.85, textDecoration: "underline", fontSize: "12px" } }, t.getKey)
          ),
          h("div", { style: STYLES.keyRow },
            h("input", {
              type: "password",
              value: keyInput,
              onChange: function (e) { setKeyInput(e.target.value); },
              placeholder: connState.configured ? t.keyPlaceholderReplace : t.keyPlaceholderNew,
              style: STYLES.input,
              autoComplete: "off"
            }),
            h("button", { type: "button", onClick: handleSaveAndTest, disabled: busy, style: STYLES.primaryBtn }, busy ? t.btnBusy : t.btnSaveTest),
            h("button", { type: "button", onClick: function () { fetchStatus(""); loadTabData(activeTab); }, disabled: busy || !connState.configured, style: STYLES.secondaryBtn }, busy ? t.btnRefreshing : t.btnRefresh),
            connState.source === "file"
              ? h("button", { type: "button", onClick: handleClear, disabled: busy, style: STYLES.secondaryBtn }, t.btnClear)
              : null
          ),
          h("div", { style: STYLES.hint }, t.keyHint, fetchedAt ? t.lastSyncedPrefix + fetchedAt + t.lastSyncedSuffix : ""),
          notice ? h("div", { style: notice.type === "ok" ? STYLES.msgOk : STYLES.msgErr }, notice.text) : null
        ),
        h(
          "div",
          { style: STYLES.grid },
          h(MetricCard, { label: t.cardPlan, value: planDisplay, sub: planSub, href: LINKS.plans }),
          h(MetricCard, { label: t.cardSettling, value: settlingParts.value, sub: settlingParts.sub, small: true }),
          h(MetricCard, { label: t.cardMemories, value: metrics ? fmtNum(metrics.portraitCount, t.localeTag) : "--", sub: t.cardMemoriesSub, active: activeTab === "portrait", onClick: function () { selectTab("portrait"); } }),
          h(MetricCard, { label: t.cardInstant, value: metrics ? fmtNum(metrics.instantPending, t.localeTag) : "--", sub: t.cardInstantSub, active: activeTab === "instant", onClick: function () { selectTab("instant"); } }),
          h(MetricCard, { label: t.cardStrengthen, value: metrics ? fmtNum(metrics.strengtheningCount, t.localeTag) : "--", sub: t.cardStrengthenSub, active: activeTab === "strengthen", onClick: function () { selectTab("strengthen"); } }),
          h(MetricCard, { label: t.cardConflicts, value: metrics ? fmtNum(metrics.pendingConflicts, t.localeTag) : "--", sub: t.cardConflictsSub, active: activeTab === "conflicts", onClick: function () { selectTab("conflicts"); } }),
          h(MetricCard, {
            label: (metrics && planTierOf(metrics) === "pro")
              ? h("span", { style: { display: "inline-flex", alignItems: "center", gap: "6px" } }, t.cardGraph, h("span", { style: { fontSize: "10px", padding: "0 5px", borderRadius: "4px", border: "1px solid var(--border, rgba(128, 128, 128, 0.28))", opacity: 0.8 } }, "Beta"))
              : t.cardGraph,
            value: graphDisplay,
            sub: !metrics
              ? t.cardGraphSub
              : (planKindOf(metrics) === "free"
                ? ("Skills 上限 " + skillCapOf(metrics) + " · 知识库与图谱锁定")
                : (planKindOf(metrics) === "plus"
                  ? (t.cardGraphSub + " · 图谱 Pro 专享")
                  : t.cardGraphSub)),
            active: activeTab === "graph",
            onClick: function () { selectTab("graph"); }
          }),
          h(MetricCard, { label: t.cardUsage, value: recallDisplay, sub: t.cardUsageSubDefault, small: true })
        ),
        h(
          "div",
          { style: STYLES.explorer },
          h(
            "div",
            { style: STYLES.tabBar },
            h("div", { style: STYLES.tabGroup },
              h("button", { type: "button", style: activeTab === "portrait" ? STYLES.tabBtnActive : STYLES.tabBtn, onClick: function () { selectTab("portrait"); } }, t.tabPortrait),
              h("button", { type: "button", style: activeTab === "instant" ? STYLES.tabBtnActive : STYLES.tabBtn, onClick: function () { selectTab("instant"); } }, t.tabInstant),
              h("button", { type: "button", style: activeTab === "strengthen" ? STYLES.tabBtnActive : STYLES.tabBtn, onClick: function () { selectTab("strengthen"); } }, t.tabStrengthen + (metrics && metrics.strengtheningCount > 0 ? " (" + metrics.strengtheningCount + ")" : "")),
              h("button", { type: "button", style: activeTab === "conflicts" ? STYLES.tabBtnActive : STYLES.tabBtn, onClick: function () { selectTab("conflicts"); } }, t.tabConflicts + (metrics && metrics.pendingConflicts > 0 ? " (" + metrics.pendingConflicts + ")" : "")),
              h("button", { type: "button", style: activeTab === "graph" ? STYLES.tabBtnActive : STYLES.tabBtn, onClick: function () { selectTab("graph"); } },
                t.tabGraph,
                metrics && planTierOf(metrics) === "pro" ? h("span", { style: { marginLeft: "6px", fontSize: "10px", padding: "0 5px", borderRadius: "4px", border: "1px solid var(--border, rgba(128, 128, 128, 0.28))", opacity: 0.8 } }, "Beta") : null
              )
            ),
            h("div", { style: STYLES.tabActionGroup },
              h("button", { type: "button", style: STYLES.secondaryBtn, disabled: tabLoading || !connState.configured, onClick: function () { loadTabData(activeTab); } }, tabLoading ? t.loading : t.btnReload),
              h("a", { href: tabWebHref, target: "_blank", rel: "noopener noreferrer", style: STYLES.linkBtn }, t.openInWeb)
            )
          ),
          !connState.configured
            ? h("div", { style: STYLES.hint }, t.needConfigHint)
            : h("div", { style: { display: "flex", flexDirection: "column", gap: "10px" } },
                activeTab === "portrait"
                  ? h("div", { style: STYLES.keyRow },
                      h("button", { type: "button", style: portraitSub === "portrait" ? STYLES.subTabBtnActive : STYLES.subTabBtn, onClick: function () { setPortraitSub("portrait"); loadTabData("portrait", { portraitSub: "portrait" }); } }, t.subPortrait),
                      h("button", { type: "button", style: portraitSub === "daily" ? STYLES.subTabBtnActive : STYLES.subTabBtn, onClick: function () { setPortraitSub("daily"); loadTabData("portrait", { portraitSub: "daily" }); } }, t.subDaily),
                      portraitSub === "daily"
                        ? h(DailyCalendarPicker, {
                            value: dailyDate,
                            dates: dailyDates,
                            t: t,
                            onSelect: function (nextDate) {
                              setDailyDate(nextDate);
                              loadTabData("portrait", { portraitSub: "daily", dailyDate: nextDate });
                            }
                          })
                        : null
                    )
                  : null,
                activeTab === "instant"
                  ? h("div", { style: { display: "flex", flexDirection: "column", gap: "10px" } },
                      h("div", { style: STYLES.actionBox },
                        h("div", { style: { fontSize: "12.5px", fontWeight: 500 } }, t.writeLabel),
                        h("textarea", { value: writeText, onChange: function (e) { setWriteText(e.target.value); }, placeholder: t.writePlaceholder, style: STYLES.textarea }),
                        h("div", { style: { display: "flex", justifyContent: "flex-end" } },
                          h("button", { type: "button", style: STYLES.primaryBtn, disabled: tabLoading, onClick: handleQuickWrite }, t.btnWrite)
                        )
                      ),
                      h("div", { style: STYLES.keyRow },
                        h("input", { type: "text", value: instantQuery, onChange: function (e) { setInstantQuery(e.target.value); }, placeholder: t.searchPlaceholder, style: STYLES.input }),
                        h("button", { type: "button", style: STYLES.secondaryBtn, disabled: tabLoading, onClick: function () { loadTabData("instant", { instantQuery: instantQuery }); } }, t.btnSearch)
                      )
                    )
                  : null,
                activeTab === "graph"
                  ? (function () {
                      var kind = planKindOf(metrics);
                      var tier = planTierOf(metrics);
                      var cap = skillCapOf(metrics);
                      var isOpen = tier === "pro";
                      var title = kind === "free" ? "知识库与记忆图谱" : "多跳关联与时间线推理";
                      var pill = kind === "free" ? "未解锁" : (kind === "plus" ? "Pro 专享" : "Pro 已开启");
                      var detail = kind === "free"
                        ? ("Free 保留 Skills（上限 " + cap + "）。知识库升级 Plus 解锁，多跳图谱升级 Pro 解锁")
                        : (kind === "plus"
                          ? "知识库与 Skills 已开放。多跳图谱为 Pro 专享，升级 Pro 后解锁多跳关联召回与时间线演变推理"
                          : "支持跨实体多跳召回与历史时间线演变回溯（对话中按需自动触发）");
                      return h("div", {
                        style: {
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: "10px",
                          flexWrap: "wrap",
                          padding: "10px 13px",
                          borderRadius: "10px",
                          border: isOpen ? "1px solid rgba(16, 185, 129, 0.35)" : "1px solid var(--border, rgba(128, 128, 128, 0.22))",
                          background: isOpen ? "rgba(16, 185, 129, 0.08)" : "rgba(128, 128, 128, 0.03)"
                        }
                      },
                        h("div", { style: { display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" } },
                          h("span", { style: { width: "8px", height: "8px", borderRadius: "999px", background: isOpen ? "#10b981" : "#9ca3af", flexShrink: 0 } }),
                          h("span", { style: { fontSize: "13px", fontWeight: 600 } }, title),
                          isOpen ? h("span", { style: { fontSize: "10px", padding: "0 5px", borderRadius: "4px", border: "1px solid var(--border, rgba(128, 128, 128, 0.28))", opacity: 0.8 } }, "Beta") : null,
                          h("span", { style: STYLES.pill }, pill)
                        ),
                        h("span", { style: { fontSize: "12px", opacity: 0.78 } }, detail)
                      );
                    })()
                  : null,
                activeTab === "graph"
                  ? h("div", { style: STYLES.keyRow },
                      h("button", { type: "button", style: graphSub === "skills" ? STYLES.subTabBtnActive : STYLES.subTabBtn, onClick: function () { setGraphSub("skills"); loadTabData("graph", { graphSub: "skills" }); } }, t.subSkills),
                      h("button", { type: "button", style: graphSub === "kb" ? STYLES.subTabBtnActive : STYLES.subTabBtn, onClick: function () { setGraphSub("kb"); loadTabData("graph", { graphSub: "kb" }); } }, t.subKb),
                      graphSub === "kb" && planKindOf(metrics) !== "free"
                        ? h("input", { type: "text", value: kbQuery, onChange: function (e) { setKbQuery(e.target.value); }, placeholder: t.searchPlaceholder, style: { flex: "1 1 180px", padding: "5px 10px", borderRadius: "8px", border: "1px solid var(--border, rgba(128, 128, 128, 0.3))", background: "transparent", color: "inherit", fontSize: "12px" } })
                        : null,
                      graphSub === "kb" && planKindOf(metrics) !== "free"
                        ? h("button", { type: "button", style: STYLES.secondaryBtn, disabled: tabLoading, onClick: function () { loadTabData("graph", { graphSub: "kb", kbQuery: kbQuery }); } }, t.btnSearch)
                        : null
                    )
                  : null,
                tabNotice ? h("div", { style: tabNotice.type === "ok" ? STYLES.msgOk : STYLES.msgErr }, tabNotice.text) : null,
                renderTabBody()
              )
        )
      );
    }

    function BaizeMainPage() {
      return h("div", { style: STYLES.pageWrap }, h("div", { style: STYLES.pageInner }, h(BaizeDashboardPanel, null)));
    }

    return {
      name: "dsh-baize-memory",
      inject: ["slots"],
      apply: function (ctx) {
        if (!ctx || !ctx.slots || typeof ctx.slots.inject !== "function") return;
        var lang = detectLang();
        var t = I18N[lang] || I18N["zh-CN"];

        ctx.slots.inject("plugins.bundle.config", function () {
          return ctx.slots.register(
            { name: "plugins.bundle.config", key: "dsh-baize-memory" },
            function () { return h(BaizeDashboardPanel, null); }
          );
        });

        ctx.slots.inject("main", function () {
          return ctx.slots.register(
            { name: "main", key: PANEL_ID },
            function () { return h(BaizeMainPage, null); }
          );
        });

        ctx.slots.inject("sidebar.panellist", function () {
          return ctx.slots.register(
            {
              name: "sidebar.panellist",
              id: PANEL_ID,
              order: 25,
              label: function () { return t.sidebarLabel; }
            },
            function () { return h(BaizeSidebarIcon, null); }
          );
        });
      }
    };
  }
});
