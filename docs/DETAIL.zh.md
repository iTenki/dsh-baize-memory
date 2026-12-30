# Baize Memory（白泽记忆）— DeepSeek Harness

**Your memory, becoming a second you.**  
**所思皆沉淀，所言皆默契。**

面向个人与团队的 **多 AI 记忆层（Multi AI Memory layer）** 官方 DeepSeek Harness 插件。一次接入后，DSH 与你常用的其他 AI 工具共享同一套私有记忆体系，支持个人与团队 **Memory Spaces（记忆空间）**、**主动 Hook 感知**、记忆画像、知识图谱、Skills、持有资产与双时态历史回溯。

## 核心能力

- **Memory Spaces（个人与团队隔离）**：通过 `space` 工具在个人空间与团队共享项目空间间切换；团队空间具备只读/冻结控制与隐私隔离边界。
- **记忆画像、瞬时记忆与每日记忆**：新事实与决策实时入库，按你的时区与订阅周期自动去重、沉淀并生成多维画像与每日/每周摘要。
- **记忆冲突与记忆加强**：新旧事实矛盾时并列呈现由你裁决，绝不静默覆盖；定期筛出关键易变记忆供 1 秒复核。
- **知识图谱、Skills 与持有资产**：沉淀人物/项目/规则关联（知识库）、可复用协作规范（Skills）以及设备/域名/订阅权益索引（`asset`）。
- **双时态回溯（`as_of`）与主动 Hook**：支持按历史时间点回查有效记忆快照；会话启动与结束时自动同步上下文并过滤脏数据与密钥。

## 统一 MCP 工具面（9 tools · 2 resources · 2 prompts）

`memory_index` · `memory_search` · `memory_get` · `memory_write` · `memory_forget` · `skill` · `asset` · `space` · `baize_manage`

- **Resources**：`baize://index`、`baize://profile/core`
- **Prompts**：`baize_catchup`、`baize_review`

## 安装与接入

1. 在 DeepSeek Harness 中打开 **Plugins（插件）→ 添加插件**，从 **npm 官方源** 安装 **`dsh-baize-memory`**（或运行 `dsh plugin --profile web add dsh-baize-memory`）。
2. 登录 [baizememory.com](https://baizememory.com/#/mcp) 创建专属密钥（`1 把专属密钥 = 1 个接入位`；MCP 调用与 Recall 无月度上限，仅设防滥用限流）。
3. 在 **Plugins → dsh-baize-memory** 粘贴密钥保存，并同步配置环境变量 `BAIZE_API_KEY`。

## 隐私与许可

记忆数据归属用户本人，不用于训练公共模型，不出售，也不与其他用户共享。完整条款请参阅 [隐私政策](https://baizememory.com/#/privacy) 与 [服务条款](https://baizememory.com/#/terms)。

本插件为白泽记忆官方专有软件，并非开源软件；允许在本人授权账号下用于日常工作与内部商业场景，未经书面许可不得冒充官方、修改、转售、收费托管或再分发。详见 `LICENSE`。

联系邮箱：<contact@baizememory.com> · 官网：[baizememory.com](https://baizememory.com)
