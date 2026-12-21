window.__ModuleLoader__.load({
  id: "dsh-baize-memory",
  factory: function (require) {
    var React = require("react");
    var h = React.createElement;
    var useState = React.useState;
    var useEffect = React.useEffect;
    var useCallback = React.useCallback;
    var useRef = React.useRef;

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

    var I18N = {
      "zh-CN": {
        localeTag: "zh-CN",
        brandTitle: "白泽记忆（Baize Memory）",
        brandDesc: "为个人与团队打造的跨 AI 长期记忆层：连接一次即可自动召回记忆画像、每日记忆、知识库与 Skills，写入持久事实，并随时查看订阅档位与下次沉淀时间。",
        logoAlt: "白泽记忆 Logo",
        logoFallback: "白",
        loading: "读取中…",
        configuredPrefix: "已配置 · ",
        notConfigured: "未配置密钥",
        srcFile: "本地配置文件",
        srcEnv: "环境变量 BAIZE_API_KEY",
        srcNone: "未配置",
        openConsole: "打开官网个人页 ↗",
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
        keyHint: "密钥仅保存在本机 $DSH_HOME/baize-memory.json（权限 0600），不会写入 npm 包或 GitHub。如需 MCP 工具直接读取，也可同步在 DSH 凭据或环境变量中设置 BAIZE_API_KEY。",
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
        unlimited: "不限次",
        pendingRefresh: "待刷新",
        disconnected: "未连接",
        cardPlan: "订阅",
        cardPlanSub: "点击查看订阅方案与额度",
        trialSub: "新用户福利 · 前 7 天每日沉淀",
        slotLabel: "接入位 ",
        cardSettling: "下次记忆沉淀",
        cardSettlingSub: "点击查看沉淀时间设置",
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
        cardUsageSubPrefix: "本月累计 ",
        cardUsageSubSuffix: " 次调用"
      },
      "zh-TW": {
        localeTag: "zh-TW",
        brandTitle: "白澤記憶（Baize Memory）",
        brandDesc: "為個人與團隊打造的跨 AI 長期記憶層：連線一次即可自動召回記憶畫像、每日記憶、知識庫與 Skills，寫入持久事實，並隨時檢視訂閱方案與下次沉澱時間。",
        logoAlt: "白澤記憶 Logo",
        logoFallback: "白",
        loading: "讀取中…",
        configuredPrefix: "已設定 · ",
        notConfigured: "未設定金鑰",
        srcFile: "本機設定檔",
        srcEnv: "環境變數 BAIZE_API_KEY",
        srcNone: "未設定",
        openConsole: "開啟官網個人頁 ↗",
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
        keyHint: "金鑰僅儲存在本機 $DSH_HOME/baize-memory.json（權限 0600），不會寫入 npm 套件或 GitHub。如需 MCP 工具直接讀取，亦可同步在 DSH 憑證或環境變數中設定 BAIZE_API_KEY。",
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
        unlimited: "不限次",
        pendingRefresh: "待重新整理",
        disconnected: "未連線",
        cardPlan: "訂閱",
        cardPlanSub: "點擊檢視訂閱方案與額度",
        trialSub: "新用戶福利 · 前 7 天每日沉澱",
        slotLabel: "接入位 ",
        cardSettling: "下次記憶沉澱",
        cardSettlingSub: "點擊檢視沉澱時間設定",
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
        cardUsageSubPrefix: "本月累計 ",
        cardUsageSubSuffix: " 次呼叫"
      },
      "en": {
        localeTag: "en-US",
        brandTitle: "Baize Memory",
        brandDesc: "Cross-AI long-term memory layer for individuals and teams. Connect once to recall your Memory Portrait, Daily Memory, Knowledge Base, and Skills, save enduring facts, and monitor your plan and settling schedule.",
        logoAlt: "Baize Memory Logo",
        logoFallback: "B",
        loading: "Loading…",
        configuredPrefix: "Configured · ",
        notConfigured: "Key not set",
        srcFile: "Local config file",
        srcEnv: "Env BAIZE_API_KEY",
        srcNone: "Not set",
        openConsole: "Open Console ↗",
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
        keyHint: "Stored locally in $DSH_HOME/baize-memory.json (mode 0600) — never bundled into npm or GitHub. For MCP tools, also provide BAIZE_API_KEY via DSH credentials or environment variables.",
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
        unlimited: "Unlimited",
        pendingRefresh: "Ready",
        disconnected: "Offline",
        cardPlan: "Plan",
        cardPlanSub: "View plans and quota",
        trialSub: "New user perk · Daily settling for 7 days",
        slotLabel: "Slots ",
        cardSettling: "Next Settling",
        cardSettlingSub: "Manage settling schedule",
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
        cardUsageSubPrefix: "This month: ",
        cardUsageSubSuffix: " calls"
      },
      "ja": {
        localeTag: "ja-JP",
        brandTitle: "Baize Memory（白澤記憶）",
        brandDesc: "個人とチームのためのクロス AI 長期記憶レイヤー。一度接続すれば、記憶ポートレート・デイリーメモリー・ナレッジベース・Skills を自動想起し、プランや次回定着時刻を確認できます。",
        logoAlt: "Baize Memory Logo",
        logoFallback: "白",
        loading: "読み込み中…",
        configuredPrefix: "設定済み · ",
        notConfigured: "キー未設定",
        srcFile: "ローカル設定ファイル",
        srcEnv: "環境変数 BAIZE_API_KEY",
        srcNone: "未設定",
        openConsole: "コンソールを開く ↗",
        keyLabel: "API キー（BAIZE_API_KEY）：",
        keyCurrent: "現在 ",
        keyEmpty: "未設定",
        getKey: "公式サイトでキーを取得 ↗",
        keyPlaceholderReplace: "新しいキーを貼り付けて置換",
        keyPlaceholderNew: "baize_memory_... キーを貼り付け",
        btnSaveTest: "保存してテスト",
        btnBusy: "処理中…",
        btnRefresh: "更新",
        btnRefreshing: "更新中…",
        btnClear: "クリア",
        keyHint: "キーはローカルの $DSH_HOME/baize-memory.json（権限 0600）のみに保存されます。MCP ツールからも利用する場合は、DSH 認証情報または環境変数 BAIZE_API_KEY を設定してください。",
        lastSyncedPrefix: "（最終同期：",
        lastSyncedSuffix: "）",
        msgSynced: "最新ステータスを同期しました。",
        msgParseErr: "応答の解析に失敗しました。",
        msgFetchErr: "ステータスの取得に失敗しました。キーと通信環境をご確認ください。",
        msgLocalErr: "ローカルプラグイン API に接続できません。DeepSeek Harness を再起動してください。",
        msgNeedKey: "先に BAIZE_API_KEY を貼り付けてください。",
        msgSaveErr: "キーの保存に失敗しました。",
        msgSaveNetErr: "保存リクエストに失敗しました。しばらくしてからお試しください。",
        msgCleared: "ローカルに保存されたキーを削除しました。",
        msgClearErr: "キーの削除に失敗しました。",
        unlimited: "無制限",
        pendingRefresh: "更新待ち",
        disconnected: "未接続",
        cardPlan: "プラン",
        cardPlanSub: "プランと上限を確認",
        trialSub: "新規特典 · 最初の7日間は毎日定着",
        slotLabel: "接続枠 ",
        cardSettling: "次回記憶定着",
        cardSettlingSub: "定着スケジュール設定",
        settlingSoon: "まもなく開始",
        cardMemories: "記憶ポートレート件数",
        cardMemoriesSub: "定着済みポートレート",
        cardInstant: "瞬時記憶",
        cardInstantSub: "定着待ち項目",
        cardStrengthen: "強化記憶数",
        cardStrengthenSub: "確認待ちの質問",
        cardConflicts: "記憶の矛盾",
        cardConflictsSub: "確認待ちの矛盾",
        cardGraph: "記憶グラフ",
        cardGraphSub: "Skills 数 / ナレッジ項目",
        cardUsage: "MCP 呼び出し数",
        cardUsageSubDefault: "今月の累計呼び出し",
        cardUsageSubPrefix: "今月累計 ",
        cardUsageSubSuffix: " 回"
      },
      "ko": {
        localeTag: "ko-KR",
        brandTitle: "Baize Memory（백택 기억）",
        brandDesc: "개인과 팀을 위한 크로스 AI 장기 기억 레이어. 한 번 연결하면 기억 프로필, 일일 기억, 지식 베이스 및 Skills를 자동으로 불러오고 요금제와 다음 정리 시간을 확인할 수 있습니다.",
        logoAlt: "Baize Memory Logo",
        logoFallback: "B",
        loading: "불러오는 중…",
        configuredPrefix: "설정됨 · ",
        notConfigured: "키 미설정",
        srcFile: "로컬 설정 파일",
        srcEnv: "환경 변수 BAIZE_API_KEY",
        srcNone: "미설정",
        openConsole: "콘솔 열기 ↗",
        keyLabel: "API 키（BAIZE_API_KEY）: ",
        keyCurrent: "현재 ",
        keyEmpty: "미설정",
        getKey: "공식 사이트에서 키 발급 ↗",
        keyPlaceholderReplace: "새 키를 붙여넣어 교체",
        keyPlaceholderNew: "baize_memory_... 키 붙여넣기",
        btnSaveTest: "저장 및 테스트",
        btnBusy: "처리 중…",
        btnRefresh: "새로고침",
        btnRefreshing: "새로고침 중…",
        btnClear: "지우기",
        keyHint: "키는 로컬 $DSH_HOME/baize-memory.json(권한 0600)에만 저장되며 npm 패키지나 GitHub에 포함되지 않습니다. MCP 도구 사용 시 DSH 자격 증명 또는 환경 변수 BAIZE_API_KEY에도 설정해 주세요.",
        lastSyncedPrefix: " (마지막 동기화: ",
        lastSyncedSuffix: ")",
        msgSynced: "최신 상태를 동기화했습니다.",
        msgParseErr: "응답을 해석하지 못했습니다.",
        msgFetchErr: "상태를 불러오지 못했습니다. 키와 네트워크를 확인해 주세요.",
        msgLocalErr: "로컬 플러그인 API에 연결할 수 없습니다. DeepSeek Harness를 다시 시작해 주세요.",
        msgNeedKey: "먼저 BAIZE_API_KEY를 붙여넣어 주세요.",
        msgSaveErr: "키 저장에 실패했습니다.",
        msgSaveNetErr: "저장 요청에 실패했습니다. 잠시 후 다시 시도해 주세요.",
        msgCleared: "로컬에 저장된 키를 삭제했습니다.",
        msgClearErr: "키 삭제에 실패했습니다.",
        unlimited: "무제한",
        pendingRefresh: "새로고침 대기",
        disconnected: "연결 안 됨",
        cardPlan: "구독",
        cardPlanSub: "요금제 및 한도 보기",
        trialSub: "신규 혜택 · 첫 7일간 매일 정리",
        slotLabel: "슬롯 ",
        cardSettling: "다음 기억 정리",
        cardSettlingSub: "정리 일정 설정 보기",
        settlingSoon: "곧 시작",
        cardMemories: "기억 프로필 항목 수",
        cardMemoriesSub: "정리된 프로필 항목",
        cardInstant: "순간 기억 수",
        cardInstantSub: "정리 대기 항목",
        cardStrengthen: "강화 기억 수",
        cardStrengthenSub: "확인 대기 질문",
        cardConflicts: "기억 충돌 수",
        cardConflictsSub: "해결 대기 충돌",
        cardGraph: "기억 그래프",
        cardGraphSub: "Skills 수 / 지식 항목",
        cardUsage: "MCP 호출 수",
        cardUsageSubDefault: "이번 달 누적 호출",
        cardUsageSubPrefix: "이번 달 ",
        cardUsageSubSuffix: "회"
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
      if (s.indexOf("ja") === 0) return "ja";
      if (s.indexOf("ko") === 0) return "ko";
      if (s.indexOf("en") === 0) return "en";
      return "zh-CN";
    }

    function pad2(n) {
      return n < 10 ? "0" + n : String(n);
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
          } else if (lang === "ja") {
            var wJA = ["日", "月", "火", "水", "木", "金", "土"];
            dateStr = mon + "月" + day + "日 " + wJA[wIdx] + " " + hh + ":" + mm;
          } else if (lang === "ko") {
            var wKO = ["일", "월", "화", "수", "목", "금", "토"];
            dateStr = mon + "월 " + day + "일 " + wKO[wIdx] + " " + hh + ":" + mm;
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
            } else if (lang === "ja") {
              if (days > 0) relStr = "約 " + days + " 日 " + hours + " 時間後";
              else if (hours > 0) relStr = "約 " + hours + " 時間 " + mins + " 分後";
              else relStr = "約 " + mins + " 分後";
            } else if (lang === "ko") {
              if (days > 0) relStr = "약 " + days + "일 " + hours + "시간 후";
              else if (hours > 0) relStr = "약 " + hours + "시간 " + mins + "분 후";
              else relStr = "약 " + mins + "분 후";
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

    var STYLES = {
      root: {
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif",
        display: "flex",
        flexDirection: "column",
        gap: "14px",
        padding: "16px",
        margin: "8px 0 16px",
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
        background: "#ffffff",
        border: "1px solid rgba(0, 0, 0, 0.08)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        flexShrink: 0,
        boxShadow: "0 1px 3px rgba(0, 0, 0, 0.06)"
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
        color: "#111827"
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
        boxSizing: "border-box"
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
      return h(
        "a",
        {
          href: props.href,
          target: "_blank",
          rel: "noopener noreferrer",
          style: STYLES.card
        },
        h(
          "div",
          { style: STYLES.cardLabel },
          h("span", null, props.label),
          h("span", null, "↗")
        ),
        h(
          "div",
          { style: props.small ? STYLES.cardValueSmall : STYLES.cardValue },
          props.value
        ),
        props.sub ? h("div", { style: STYLES.cardSub }, props.sub) : null
      );
    }

    function BaizeConfigPanel() {
      var lang = detectLang();
      var t = I18N[lang] || I18N["zh-CN"];

      var logoErrState = useState(false);
      var logoErr = logoErrState[0];
      var setLogoErr = logoErrState[1];

      var statePair = useState({
        loading: true,
        configured: false,
        keyMasked: "",
        source: "none"
      });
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

      var inFlightRef = useRef(false);
      var lastFetchRef = useRef(0);
      var configuredRef = useRef(false);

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
          .then(function (res) {
            return res.json().catch(function () { return { ok: false, error: t.msgParseErr }; });
          })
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
          .catch(function () {
            setNotice({ type: "err", text: t.msgLocalErr });
          })
          .finally(function () {
            inFlightRef.current = false;
            setBusy(false);
          });
      }, [t]);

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
              }
            }
          })
          .catch(function () {
            configuredRef.current = false;
            setConnState({
              loading: false,
              configured: false,
              keyMasked: "",
              source: "none"
            });
          });
      }, [fetchStatus]);

      useEffect(function () {
        syncStateAndStatus(true);

        var onFocusOrVisible = function () {
          if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
          if (Date.now() - lastFetchRef.current >= MIN_AUTO_REFRESH_MS) {
            syncStateAndStatus(false);
          }
        };

        if (typeof window !== "undefined") {
          window.addEventListener("focus", onFocusOrVisible);
          window.addEventListener("hashchange", onFocusOrVisible);
        }
        if (typeof document !== "undefined") {
          document.addEventListener("visibilitychange", onFocusOrVisible);
        }
        return function () {
          if (typeof window !== "undefined") {
            window.removeEventListener("focus", onFocusOrVisible);
            window.removeEventListener("hashchange", onFocusOrVisible);
          }
          if (typeof document !== "undefined") {
            document.removeEventListener("visibilitychange", onFocusOrVisible);
          }
        };
      }, [syncStateAndStatus]);

      var handleSaveAndTest = function () {
        var trimmed = keyInput.trim();
        if (!trimmed) {
          if (connState.configured) {
            fetchStatus("");
          } else {
            setNotice({ type: "err", text: t.msgNeedKey });
          }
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
            setConnState({
              loading: false,
              configured: true,
              keyMasked: data.keyMasked || "",
              source: data.source || "file"
            });
            setKeyInput("");
            fetchStatus("");
          })
          .catch(function () {
            setNotice({ type: "err", text: t.msgSaveNetErr });
            setBusy(false);
          });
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
            setConnState({
              loading: false,
              configured: configured,
              keyMasked: (data && data.keyMasked) || "",
              source: (data && data.source) || "none"
            });
            setMetrics(null);
            setFetchedAt("");
            setNotice({ type: "ok", text: t.msgCleared });
          })
          .catch(function () {
            setNotice({ type: "err", text: t.msgClearErr });
          })
          .finally(function () {
            setBusy(false);
          });
      };

      var recallDisplay = "--";
      var recallSub = t.cardUsageSubDefault;
      if (metrics) {
        recallDisplay = fmtNum(metrics.monthCalls, t.localeTag);
        recallSub = t.cardUsageSubDefault;
      }

      var graphDisplay = metrics ? fmtNum(metrics.skillsCount, t.localeTag) + " / " + fmtNum(metrics.kbCount, t.localeTag) : "--";
      var graphSub = t.cardGraphSub;

      var planDisplay = metrics ? formatPlanName(metrics) : (connState.configured ? t.pendingRefresh : t.disconnected);
      var planSub = t.cardPlanSub;
      if (metrics) {
        if (metrics.inTrial) {
          planSub = t.trialSub;
        } else if (metrics.connectedPlatforms != null && metrics.slotLimit != null) {
          planSub = t.slotLabel + metrics.connectedPlatforms + "/" + metrics.slotLimit;
        }
      }

      var settlingParts = formatSettlingParts(metrics, lang, t);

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
                    src: API_PREFIX + "/icon?v=0.2.5",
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
                h("span", { style: STYLES.badge }, "v0.2.5"),
                h(
                  "span",
                  { style: STYLES.badge },
                  connState.loading
                    ? t.loading
                    : (connState.configured ? t.configuredPrefix + sourceLabel(t, connState.source) : t.notConfigured)
                )
              ),
              h("div", { style: STYLES.desc }, t.brandDesc)
            )
          ),
          h(
            "a",
            {
              href: LINKS.app,
              target: "_blank",
              rel: "noopener noreferrer",
              style: STYLES.linkBtn
            },
            t.openConsole
          )
        ),
        h(
          "div",
          { style: STYLES.keyBox },
          h(
            "div",
            { style: STYLES.keyHeader },
            h(
              "span",
              null,
              t.keyLabel,
              connState.configured ? t.keyCurrent + connState.keyMasked : t.keyEmpty
            ),
            h(
              "a",
              {
                href: LINKS.mcp,
                target: "_blank",
                rel: "noopener noreferrer",
                style: { color: "inherit", opacity: 0.85, textDecoration: "underline", fontSize: "12px" }
              },
              t.getKey
            )
          ),
          h(
            "div",
            { style: STYLES.keyRow },
            h("input", {
              type: "password",
              value: keyInput,
              onChange: function (e) { setKeyInput(e.target.value); },
              placeholder: connState.configured ? t.keyPlaceholderReplace : t.keyPlaceholderNew,
              style: STYLES.input,
              autoComplete: "off"
            }),
            h(
              "button",
              {
                type: "button",
                onClick: handleSaveAndTest,
                disabled: busy,
                style: STYLES.primaryBtn
              },
              busy ? t.btnBusy : t.btnSaveTest
            ),
            h(
              "button",
              {
                type: "button",
                onClick: function () { fetchStatus(""); },
                disabled: busy || !connState.configured,
                style: STYLES.secondaryBtn
              },
              busy ? t.btnRefreshing : t.btnRefresh
            ),
            connState.source === "file"
              ? h(
                  "button",
                  {
                    type: "button",
                    onClick: handleClear,
                    disabled: busy,
                    style: STYLES.secondaryBtn
                  },
                  t.btnClear
                )
              : null
          ),
          h(
            "div",
            { style: STYLES.hint },
            t.keyHint,
            fetchedAt ? t.lastSyncedPrefix + fetchedAt + t.lastSyncedSuffix : ""
          ),
          notice
            ? h("div", { style: notice.type === "ok" ? STYLES.msgOk : STYLES.msgErr }, notice.text)
            : null
        ),
        h(
          "div",
          { style: STYLES.grid },
          h(MetricCard, {
            label: t.cardPlan,
            value: planDisplay,
            sub: planSub,
            href: LINKS.plans
          }),
          h(MetricCard, {
            label: t.cardSettling,
            value: settlingParts.value,
            sub: settlingParts.sub,
            href: LINKS.settings,
            small: true
          }),
          h(MetricCard, {
            label: t.cardMemories,
            value: metrics ? fmtNum(metrics.portraitCount, t.localeTag) : "--",
            sub: t.cardMemoriesSub,
            href: LINKS.app
          }),
          h(MetricCard, {
            label: t.cardInstant,
            value: metrics ? fmtNum(metrics.instantPending, t.localeTag) : "--",
            sub: t.cardInstantSub,
            href: LINKS.instant
          }),
          h(MetricCard, {
            label: t.cardStrengthen,
            value: metrics ? fmtNum(metrics.strengtheningCount, t.localeTag) : "--",
            sub: t.cardStrengthenSub,
            href: LINKS.strengthen
          }),
          h(MetricCard, {
            label: t.cardConflicts,
            value: metrics ? fmtNum(metrics.pendingConflicts, t.localeTag) : "--",
            sub: t.cardConflictsSub,
            href: LINKS.conflicts
          }),
          h(MetricCard, {
            label: t.cardGraph,
            value: graphDisplay,
            sub: graphSub,
            href: LINKS.knowledge
          }),
          h(MetricCard, {
            label: t.cardUsage,
            value: recallDisplay,
            sub: recallSub,
            href: LINKS.usage,
            small: true
          })
        )
      );
    }

    return {
      name: "dsh-baize-memory",
      inject: ["slots"],
      apply: function (ctx) {
        if (!ctx || !ctx.slots || typeof ctx.slots.inject !== "function") return;
        ctx.slots.inject("plugins.bundle.config", function () {
          return ctx.slots.register(
            { name: "plugins.bundle.config", key: "dsh-baize-memory" },
            function () { return h(BaizeConfigPanel, null); }
          );
        });
      }
    };
  }
});
