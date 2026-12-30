# Baize Memory（白泽记忆）— DeepSeek Harness

[简体中文](README.md) · [English](README.en.md) · [繁體中文](docs/DETAIL.zh-TW.md) · [日本語](docs/DETAIL.ja.md) · [한국어](docs/DETAIL.ko.md)

**Your memory, becoming a second you.**  
**所思皆沉淀，所言皆默契。**

面向个人与团队的 **多 AI 记忆层（Multi AI Memory layer）** 官方 DeepSeek Harness 插件。一次接入后，DSH 与你常用的其他 AI 工具共享同一套私有记忆体系——支持 **Memory Spaces（记忆空间）** 个人/团队隔离、**主动 Hook 感知**、记忆画像、知识图谱、Skills、持有资产与双时态历史回溯。

## 核心能力

- **记忆空间（Memory Spaces，个人与团队双层）**：在个人空间与团队共享项目空间之间自由切换（`space` 工具）；团队空间内置只读/冻结控制与隐私隔离边界。
- **记忆画像与每日记忆**：随每次定时沉淀自动更新多维记忆画像与每日/每周摘要，呈现长期偏好、项目背景与阶段进展。
- **瞬时记忆与自动沉淀**：新事实与决策实时入库，在下次沉淀前即可跨平台调取；按你的本地时区与订阅周期自动去重、提炼并归档。
- **记忆加强与冲突裁决**：新旧记忆矛盾时并列呈现由你裁决，绝不静默覆盖；定期筛出关键易变条目供 1 秒复核确认。
- **知识图谱、Skills 与持有资产**：自动沉淀人物/项目/规则关系（知识库）、可复用工作方法（Skills），以及设备/域名/订阅权益索引（`asset`）。
- **双时态历史回溯（`as_of`）**：通过 `memory_search` 按历史时间点回查当时的有效记忆快照。
- **主动 Hook 感知**：会话启动与结束后自动注入相关上下文并收集沉淀候选项，客户端内置防脏数据与密钥过滤。

## 统一 MCP 工具面（9 tools · 2 resources · 2 prompts）

| 工具 | 作用 |
| :--- | :--- |
| `memory_index` | 轻量主目录索引（数量、核心 `#id`、待处理冲突与加强），新会话优先调用 |
| `memory_search` | 统一召回（`auto` / `profile` / `knowledge` / `daily` / `as_of` 历史快照） |
| `memory_get` | 按 `#id` 读取完整原文与溯源链 |
| `memory_write` | 写入长期事实、偏好或团队决策 |
| `memory_forget` | 预览或遗忘过时/错误条目（留墓碑防复生） |
| `skill` | 查询与读取激活的 Skills 及变更历史（`list` / `get` / `history`） |
| `asset` | 查询持有资产索引、详情与变动记录（`index` / `get` / `changes`） |
| `space` | 列出、进入或退出个人与团队 Memory Spaces（`list` / `enter` / `exit`） |
| `baize_manage` | 查看沉淀状态/排期、裁决冲突、回答加强问题或查看指南 |

- **Resources**：`baize://index`、`baize://profile/core`
- **Prompts**：`baize_catchup`、`baize_review`

## 安装

### DeepSeek Harness 客户端（推荐）

1. 打开 **Plugins（插件）→ 添加插件**。
2. 来源选择 **npm 官方源**（`registry.npmjs.org`）。
3. 输入 **`dsh-baize-memory`** 并确认安装。

### 命令行

```bash
dsh plugin --profile web add dsh-baize-memory
```

卸载：

```bash
dsh plugin --profile web remove dsh-baize-memory
```

## 快速接入

1. 登录 [baizememory.com](https://baizememory.com/#/mcp) 创建专属密钥（`1 把专属密钥 = 1 个接入位`；MCP 调用与 Recall 无月度上限，仅设防滥用限流）。
2. 打开 **Plugins → dsh-baize-memory**，粘贴密钥并点击 **保存并使用**。
3. 同时在 DSH 凭据管理中添加 `BAIZE_API_KEY`，或设置环境变量：

```bash
export BAIZE_API_KEY="baize_memory_你的密钥"
```

Windows PowerShell：

```powershell
$env:BAIZE_API_KEY="baize_memory_你的密钥"
```

## 日常怎么用

装好后不需要记任何命令，自然对话即可：

- **确认已连接、看状态**：「查看我的白泽记忆状态」或「看看下次沉淀时间和当前订阅」
- **开新对话直接接上背景**：「先回忆一下我最近在做的项目和偏好，然后继续帮我……」
- **切换记忆空间**：「切换到我的某个团队/项目空间」
- **写入长期信息**：「帮我记住：我偏好简洁直接的回答，交付前先列关键改动」
- **查历史快照与进度**：「读取我昨天的每日记忆」或「查一下某日期当时的项目决策」
- **处理待确认项**：「看看有没有待复核的记忆加强问题或记忆冲突」

## About Us

在东方上古神话中，白泽是通晓万物、能言人语、明辨真伪的祥瑞神兽。产品命名为「白泽（Baize Memory）」，希望在多 AI 并行的时代，为你守护一份清晰、连续且可核查的个人与团队记忆。

- **记忆数据所有权归属用户本人**：不将你的记忆用于训练公共模型，不出售，也不与其他用户共享。
- **严格隔离**：每位用户的数据按独立账号隔离保存，仅通过你授权的密钥或 OAuth 连接器访问。
- **条款与隐私**：参阅 [隐私政策](https://baizememory.com/#/privacy) 与 [服务条款](https://baizememory.com/#/terms)。
- **联系我们**：<contact@baizememory.com> · [baizememory.com](https://baizememory.com)

## 许可说明

本插件为专有官方软件，并非开源软件。你可在本人授权的白泽记忆账号下安装和使用未经修改的插件，包括日常工作与内部商业场景。完整条款见 [LICENSE](./LICENSE)；未经书面许可，不得冒充官方、修改、转售、再许可、收费托管或再分发本插件。
