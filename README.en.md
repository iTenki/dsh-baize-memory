# Baize Memory (白泽记忆)

[简体中文](README.md) · [English](README.en.md) · [繁體中文](docs/DETAIL.zh-TW.md) · [日本語](docs/DETAIL.ja.md) · [한국어](docs/DETAIL.ko.md)

**Your memory, becoming a second you.**

A private cross-AI long-term memory layer for individuals and teams. Connect once so DeepSeek Harness and your other AI tools share one continuous, verifiable memory without repeating your background and preferences.

## About Us

In ancient Eastern mythology, Baize is a wise, auspicious beast said to understand all things, speak human language, and discern truth from falsehood. Legends tell of Baize sharing this knowledge with the Yellow Emperor, recorded in the *Book of Baize* — a symbol of clarity, discernment, and lasting wisdom.

We named Baize Memory after this guardian so that in an era of many AIs working side by side, you can keep one clear, continuous, and verifiable personal memory across Claude, ChatGPT, Codex, Muse, DeepSeek Harness, etc.

### Clarity & Truth Over Silent Overwrites

When old and new memories contradict each other, Baize Memory never silently overwrites them — you decide which version is right, so your AI always remembers the real you.

### Every Experience Settled into Personal Skills

Your communication habits, working rules, and preferences from everyday chats are distilled during scheduled settling into reusable Skills, so every connected AI understands you better over time.

### Your Memory Data Belongs to You

We do not use your memories to train public models, do not sell them, and do not share them with other users; your memories are processed solely to provide the service as described in our Privacy Policy.

- **Export and destruction**: Settled memories can be exported anytime, and individual entries can be edited or deleted. Analytical data generated and displayed by the platform—such as the Memory Portrait and Memory Graph—is not exportable and will be permanently destroyed upon deletion or account closure.
- **Account isolation**: Each user's data is strictly isolated by account and accessible only through your authorized keys or connectors.
- **Policies**: For full details on data handling, retention, and deletion, see our [Privacy Policy](https://baizememory.com/#/privacy) and [Terms of Service](https://baizememory.com/#/terms).

### Why I Built Baize Memory

Baize Memory didn't start as a commercial product — I built it to solve my own frustration with losing continuity across AI tools. Friends around me ran into the exact same problem, and Baize Memory grew from there.

I hope Baize Memory brings a consistent experience across all your AI workflows. If you run into any issues or have ideas to make it better, feel free to reach out anytime: <contact@baizememory.com>

## Core Capabilities

- **Memory Portrait & Daily Memory**: Multi-dimensional portrait updates and daily/weekly summaries refreshed on every settling cycle.
- **Instant Memory & Scheduled Settling**: New facts are immediately searchable across platforms and automatically deduplicated, refined, and archived on your local schedule.
- **Memory Strengthening**: Surfaces key memories for quick review and confirmation so long-term memory stays accurate.
- **Memory Conflicts**: Detects contradictions side by side and lets you decide what to keep or update.
- **Memory Graph (Knowledge Base & Skills)**: Structures people, projects, and relationships in a **Knowledge Base** and turns reusable workflows into **Skills**.

## Install

### DeepSeek Harness Desktop (Recommended)

1. Open **Plugins → Add plugin**.
2. Select **npm official registry** (`registry.npmjs.org`).
3. Enter **`dsh-baize-memory`** and install.

### CLI

```bash
dsh plugin --profile web add dsh-baize-memory
```

Uninstall:

```bash
dsh plugin --profile web remove dsh-baize-memory
```

## Quick Start

1. Sign in at [baizememory.com](https://baizememory.com) and create a `BAIZE_API_KEY` on the **Memory Connect** page.
2. Open **Plugins → dsh-baize-memory**, paste your key, and click **Save & Test**.
3. Also provide `BAIZE_API_KEY` via DSH credentials or environment variables for MCP tools:

```bash
export BAIZE_API_KEY="baize_memory_your_key"
```

Windows PowerShell:

```powershell
$env:BAIZE_API_KEY="baize_memory_your_key"
```

## How to Use in Daily Chat

No special commands needed — just talk naturally:

- **Check connection & status**: "Check my Baize Memory settling status and current plan."
- **Start a new chat with context**: "Recall my active projects and preferences before we begin."
- **Save enduring facts**: "Remember that I prefer concise replies and a list of key edits before delivery."
- **Catch up on yesterday**: "Read my daily memory and open loops from yesterday."
- **Search your knowledge base**: "Search my knowledge base for notes on this project."
- **Update or forget**: "Update this outdated fact to … / Forget my note about …"
- **Review pending items**: "Show any pending strengthening questions or memory conflicts."

## License & Contact

Proprietary software (`SEE LICENSE IN LICENSE`). You may install and use the unmodified plugin under your own Baize Memory account, including in everyday work and internal commercial workflows. Reselling, sublicensing, modifying, or redistributing without written permission is prohibited.
