# Baize Memory（白沢記憶）— DeepSeek Harness

**Your memory, becoming a second you.**

個人とチーム向けの **Multi AI Memory layer**（公式 DeepSeek Harness プラグイン）です。一度接続すれば、DSH と他の AI ツールで同じプライベート記憶を共有でき、**Memory Spaces**、**アクティブ Hook**、記憶ポートレート、知識グラフ、Skills、保有資産、双時態リコール（`as_of`）を利用できます。

## 主な機能

- **Memory Spaces（個人・チーム分離）**：`space` ツールで個人スペースとチーム共有スペースを切り替え。チーム空間は読み取り専用／凍結制御とプライバシー境界を備えます。
- **記憶ポートレート・瞬時記憶・デイリー記憶**：重要な事実を即時保存し、タイムゾーンとプラン周期に合わせて自動重複排除・定着させます。
- **記憶の競合解消と強化**：新旧情報の矛盾はサイレント上書きせず並べて提示し、ユーザーが判断。変わりやすい重要項目は 1 秒で確認できます。
- **知識グラフ・Skills・保有資産**：人物／プロジェクト／ルールの関係、再利用可能な Skills、デバイス・ドメイン・サブスク等の資産インデックス（`asset`）を自動整理します。
- **双時態リコール（`as_of`）とアクティブ Hook**：過去時点の有効な記憶スナップショットを参照でき、セッション開始／終了時にノイズと秘密情報を除外しつつ自動同期します。

## 統合 MCP ツール（9 tools · 2 resources · 2 prompts）

`memory_index` · `memory_search` · `memory_get` · `memory_write` · `memory_forget` · `skill` · `asset` · `space` · `baize_manage`

- **Resources**：`baize://index`、`baize://profile/core`
- **Prompts**：`baize_catchup`、`baize_review`

## インストールと設定

1. DeepSeek Harness で **Plugins → プラグイン追加** を開き、**npm 公式レジストリ** から **`dsh-baize-memory`** をインストールします（または `dsh plugin --profile web add dsh-baize-memory`）。
2. [baizememory.com/#/mcp](https://baizememory.com/#/mcp) で専用 API キーを作成します（`1 dedicated key = 1 slot`。MCP 呼び出しと Recall は月間上限なし・不正利用防止レート制限のみ）。
3. **Plugins → dsh-baize-memory** にキーを貼り付けて保存し、環境変数 `BAIZE_API_KEY` も設定します。

## プライバシーとライセンス

記憶データの所有権はユーザー本人に帰属します。公開モデルの学習・販売・他ユーザーとの共有は行いません。詳細は [プライバシーポリシー](https://baizememory.com/#/privacy) および [利用規約](https://baizememory.com/#/terms) をご確認ください。

本プラグインは公式の独自ソフトウェアであり、オープンソースではありません。承認済みアカウントでの日常業務・社内商用利用は許可されますが、事前の書面許可なく改変・なりすまし・転売・ホスティング提供・再配布することは禁止されます。詳細は `LICENSE` をご覧ください。

連絡先：<contact@baizememory.com> · 公式サイト：[baizememory.com](https://baizememory.com)
