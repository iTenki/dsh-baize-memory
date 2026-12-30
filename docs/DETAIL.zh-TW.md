# Baize Memory（白澤記憶）— DeepSeek Harness

**Your memory, becoming a second you.**  
**所思皆沉澱，所言皆默契。**

面向個人與團隊的 **多 AI 記憶層（Multi AI Memory layer）** 官方 DeepSeek Harness 外掛。一次接入後，DSH 與你常用的其他 AI 工具共享同一套私有記憶體系，支援個人與團隊 **Memory Spaces（記憶空間）**、**主動 Hook 感知**、記憶畫像、知識圖譜、Skills、持有資產與雙時態歷史回溯。

## 核心能力

- **Memory Spaces（個人與團隊隔離）**：透過 `space` 工具在個人空間與團隊共享專案空間間切換；團隊空間具備唯讀/凍結控制與隱私隔離邊界。
- **記憶畫像、瞬時記憶與每日記憶**：新事實與決策即時入庫，依你的時區與訂閱週期自動去重、沉澱並產生多維畫像與每日/每週摘要。
- **記憶衝突與記憶加強**：新舊事實矛盾時並列呈現由你裁決，絕不靜默覆蓋；定期篩出關鍵易變記憶供 1 秒覆核。
- **知識圖譜、Skills 與持有資產**：沉澱人物/專案/規則關聯（知識庫）、可複用協作規範（Skills）以及裝置/網域/訂閱權益索引（`asset`）。
- **雙時態回溯（`as_of`）與主動 Hook**：支援依歷史時間點回查有效記憶快照；工作階段啟動與結束時自動同步上下文並過濾髒資料與金鑰。

## 統一 MCP 工具面（9 tools · 2 resources · 2 prompts）

`memory_index` · `memory_search` · `memory_get` · `memory_write` · `memory_forget` · `skill` · `asset` · `space` · `baize_manage`

- **Resources**：`baize://index`、`baize://profile/core`
- **Prompts**：`baize_catchup`、`baize_review`

## 安裝與接入

1. 在 DeepSeek Harness 中開啟 **Plugins（外掛）→ 新增外掛**，從 **npm 官方來源** 安裝 **`dsh-baize-memory`**（或執行 `dsh plugin --profile web add dsh-baize-memory`）。
2. 登入 [baizememory.com](https://baizememory.com/#/mcp) 建立專屬金鑰（`1 把專屬金鑰 = 1 個接入位`；MCP 呼叫與 Recall 無月度上限，僅設防濫用限流）。
3. 在 **Plugins → dsh-baize-memory** 貼上金鑰儲存，並同步設定環境變數 `BAIZE_API_KEY`。

## 隱私與授權

記憶資料歸屬使用者本人，不用於訓練公共模型，不出售，也不與其他使用者共享。完整條款請參閱 [隱私政策](https://baizememory.com/#/privacy) 與 [服務條款](https://baizememory.com/#/terms)。

本外掛為白澤記憶官方專有軟體，並非開源軟體；允許在本人授權帳號下用於日常工作與內部商業場景，未經書面許可不得冒充官方、修改、轉售、收費託管或再分發。詳見 `LICENSE`。

聯絡信箱：<contact@baizememory.com> · 官網：[baizememory.com](https://baizememory.com)
