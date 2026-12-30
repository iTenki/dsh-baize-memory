# Baize Memory — DeepSeek Harness

[English](README.en.md) · [简体中文](README.md) · [繁體中文](docs/DETAIL.zh-TW.md) · [日本語](docs/DETAIL.ja.md) · [한국어](docs/DETAIL.ko.md)

**Your memory, becoming a second you.**

Official DeepSeek Harness plugin for **Baize Memory** — a **Multi AI Memory layer** for individuals and teams. Connect once so DSH and your other AI tools share one private memory system with **Memory Spaces**, **Active Hooks**, Memory Portrait, Knowledge Graph, Skills, Held Assets, and bi-temporal snapshots.

## Core Capabilities

- **Memory Spaces (Personal & Team)**: Switch between personal memory and shared team project spaces via `space`, with read-only/frozen controls and team privacy boundaries.
- **Memory Portrait & Daily Memory**: Automatic scheduled settling maintains your multi-dimensional portrait and daily/weekly recaps.
- **Instant Memory & Auto-Settling**: Write durable facts anytime for immediate cross-tool recall; deduplication and archiving run automatically on your timezone schedule.
- **Conflict Adjudication & Strengthening**: Contradictions are presented side-by-side for you to resolve — never silently overwritten. Key volatile entries surface for quick confirmation.
- **Knowledge Graph, Skills & Held Assets**: Automatically distills people/project/rule relations, reusable Skills, and an asset index for devices, domains, and subscriptions.
- **Bi-temporal Recall (`as_of`)**: Query historical snapshots of what was valid at a past timestamp via `memory_search`.
- **Active Hooks**: Automatically injects relevant context and gathers settling candidates with client-side noise and secret filtering.

## Consolidated MCP Surface (9 tools · 2 resources · 2 prompts)

| Tool | Purpose |
| :--- | :--- |
| `memory_index` | Lightweight master directory (counts, top `#id` handles, pending conflicts/strengthening). Call first. |
| `memory_search` | Unified recall across `auto`, `profile`, `knowledge`, `daily`, and `as_of` snapshots |
| `memory_get` | Fetch full text & provenance trace for `#id` handles |
| `memory_write` | Save durable facts, preferences, or team decisions |
| `memory_forget` | Preview or forget outdated entries (creates tombstone) |
| `skill` | List active Skills, read full body, or view history (`list` / `get` / `history`) |
| `asset` | Query held assets index, detail, or change history (`index` / `get` / `changes`) |
| `space` | List, enter, or exit personal & team Memory Spaces (`list` / `enter` / `exit`) |
| `baize_manage` | Check settling schedule/status, resolve conflicts, answer strengthening, or read guide |

- **Resources**: `baize://index`, `baize://profile/core`
- **Prompts**: `baize_catchup`, `baize_review`

## Installation

### DeepSeek Harness Client (Recommended)

1. Open **Plugins → Add plugin**.
2. Choose **npm official registry** (`registry.npmjs.org`).
3. Search **`dsh-baize-memory`** and install.

### CLI

```bash
dsh plugin --profile web add dsh-baize-memory
```

Uninstall:

```bash
dsh plugin --profile web remove dsh-baize-memory
```

## Quick Setup

1. Sign in at [baizememory.com/#/mcp](https://baizememory.com/#/mcp) to create a dedicated API key (`1 dedicated key = 1 slot`; MCP calls and recalls have no monthly cap, only anti-abuse rate limits).
2. Open **Plugins → dsh-baize-memory**, paste the key, and click **Save & Use**.
3. Also add `BAIZE_API_KEY` in DSH credentials or export it in your shell:

```bash
export BAIZE_API_KEY="baize_memory_your_key"
```

## About & Privacy

Your memories belong to you. We do not use them to train public models, sell them, or share them with other users. Each account is strictly isolated and accessible only through your authorized API key or OAuth connector. See our [Privacy Policy](https://baizememory.com/#/privacy) and [Terms](https://baizememory.com/#/terms).

Contact: <contact@baizememory.com> · Website: [baizememory.com](https://baizememory.com)

## License

Proprietary official software, not open-source. You may install and use the unmodified plugin under your authorized Baize Memory account, including everyday work and internal business workflows. Impersonation, modification, resale, sublicensing, hosted white-labeling, and redistribution are prohibited without prior written permission. See [LICENSE](./LICENSE).
