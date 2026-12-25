import { existsSync, readFileSync, writeFileSync, chmodSync, renameSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  cleanUserText, contentBlocksToText, filterCaptureCandidate, shouldRecallPrompt,
} from "./hook-core.js";
import { readStoredApiKey, writeStoredApiKey } from "./secret-store.js";

export const name = "dsh-baize-memory";
export const inject = [];

const PLUGIN_ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const ICON_PATH = join(PLUGIN_ROOT, "icon.png");
const SIDEBAR_ICON_PATH = join(PLUGIN_ROOT, "dsh-baize-memory-logo.png");
const MCP_URL = process.env.BAIZE_MCP_URL || "https://baizememory.com/mcp";
const API_PREFIX = "/api/dsh-baize-memory";

const ALLOWED_MCP_TOOLS = new Set([
  "settling_status",
  "memory_index",
  "profile_get",
  "daily_memory_get",
  "memory_recall",
  "memory_get",
  "memory_write",
  "memory_forget",
  "memory_strengthen_answer",
  "memory_conflict_resolve",
  "knowledge_search",
  "skill_list",
  "skill_get",
  "asset_index",
  "asset_get",
]);

// The API key is stored non-plaintext (OS keychain, DPAPI, or
// machine-bound AES-256-GCM) via ./secret-store.js; the only file is
// ~/.dsh/baize-memory-config.json holding a pointer or ciphertext.
// There is deliberately no "clear" operation: replacing the key is done
// by pasting a new key and saving, so a stray click can never delete it.
function expandHome(p) {
  const v = String(p || "").trim();
  if (v === "~") return homedir();
  if (v.startsWith("~/")) return join(homedir(), v.slice(2));
  return v;
}

// Older versions mirrored the plaintext key into DSH's .credentials.yaml
// for the MCP client. Scrub that mirror when it holds the same key we
// now store encrypted; a different value is the user's own credential
// entry and is left alone. DSH MCP tools can still be fed via the host
// environment (BAIZE_API_KEY) or DSH's own credential UI.
function scrubPlaintextCredentialMirror(apiKey) {
  const key = String(apiKey || "").trim();
  if (!key) return;
  const dshHome = expandHome(process.env.DSH_HOME || "");
  const paths = [...new Set([
    ...(dshHome ? [join(dshHome, ".credentials.yaml")] : []),
    join(homedir(), ".dsh", ".credentials.yaml"),
  ])];
  for (const fp of paths) {
    try {
      if (!existsSync(fp)) continue;
      const text = readFileSync(fp, "utf8");
      const existing = text.match(/^\s{2}BAIZE_API_KEY:\s*(.+)$/m);
      if (!existing) continue;
      let val = existing[1].trim();
      try { val = JSON.parse(val); } catch { val = val.replace(/^["']|["']$/g, ""); }
      if (val !== key) continue;
      const next = text.replace(/^\s{2}BAIZE_API_KEY:.*\n?/m, "");
      const tmp = `${fp}.baize-tmp`;
      writeFileSync(tmp, next, { mode: 0o600 });
      renameSync(tmp, fp);
      try { chmodSync(fp, 0o600); } catch {}
    } catch {}
  }
}

function resolveApiKey() {
  const envKey = (process.env.BAIZE_API_KEY || "").trim();
  const stored = readStoredApiKey();
  if (envKey) {
    if (envKey !== stored) {
      try { writeStoredApiKey(envKey); } catch {}
    }
    scrubPlaintextCredentialMirror(envKey);
    return { key: envKey, source: "env" };
  }
  if (stored) {
    scrubPlaintextCredentialMirror(stored);
    return { key: stored, source: "file" };
  }
  return { key: "", source: "none" };
}

function saveApiKey(apiKey) {
  const key = apiKey.trim();
  writeStoredApiKey(key);
  scrubPlaintextCredentialMirror(key);
}

function maskKey(key) {
  const s = String(key || "").trim();
  if (!s) return "";
  if (s.length <= 8) return "••••";
  return `••••${s.slice(-4)}`;
}

function stripUntrustedWrapper(text) {
  let s = String(text || "");
  s = s.replace(/^\s*Note:\s*Content inside <untrusted_memory_data_[^>]+>[^\n]*\n?/gim, "");
  s = s.replace(/<\/?untrusted_memory_data_[a-zA-Z0-9]+>/gi, "");
  return s.trim();
}

function parseIntFromMatch(match) {
  if (!match || !match[1]) return null;
  const n = Number(String(match[1]).replace(/,/g, ""));
  return Number.isFinite(n) ? n : null;
}

function parseSettlingStatusText(text) {
  const s = String(text || "");
  const lineAfter = (label) => {
    const re = new RegExp(`^\\s*-\\s*${label}[：:]\\s*(.+)$`, "m");
    const m = s.match(re);
    return m ? m[1].trim() : "";
  };

  const planRaw = lineAfter("当前方案");
  const timezone = lineAfter("所在时区");
  const cadence = lineAfter("沉淀频次");
  const nextSettling = lineAfter("下次记忆沉淀时间");
  const lastSettling = lineAfter("上次沉淀时间");

  const instantPending = parseIntFromMatch(lineAfter("待沉淀瞬时记忆").match(/(\d[\d,]*)/));
  const settledTotal = parseIntFromMatch(lineAfter("已沉淀全量记忆").match(/(\d[\d,]*)/));
  const portraitCount = parseIntFromMatch(lineAfter("已沉淀记忆画像").match(/(\d[\d,]*)/));
  const strengtheningCount = parseIntFromMatch(lineAfter("待复核加强提问").match(/(\d[\d,]*)/));
  const pendingConflicts = parseIntFromMatch(lineAfter("待裁决冲突").match(/(\d[\d,]*)/));
  const kbCount = parseIntFromMatch(lineAfter("记忆图谱\\s*·\\s*知识库").match(/(\d[\d,]*)/));
  const skillsCount = parseIntFromMatch(lineAfter("记忆图谱\\s*·\\s*Skills").match(/(\d[\d,]*)/));

  const slotLine = lineAfter("平台接入位");
  const slotMatch = slotLine.match(/(\d+)\s*\/\s*(\d+)/);
  const totalKeysMatch = slotLine.match(/已生成\s*(\d+)/);

  const recallLine = lineAfter("本月 MCP 召回（Recall）");
  const recallMatch = recallLine.match(/(\d[\d,]*)\s*次(?:\s*\/\s*(\d[\d,]*)\s*次上限)?/);
  const recallUnlimited = recallLine.includes("不限次");

  const callLine = lineAfter("本月 MCP 总调用（Call[^）]*）");
  const callMatch = callLine.match(/(\d[\d,]*)\s*次/);

  const planCodeMatch = planRaw.match(/\b(FREE|PLUS|PRO|TEAM|ENTERPRISE)\b/i);
  const planCode = planCodeMatch ? planCodeMatch[1].toUpperCase() : "FREE";
  const inTrial = /体验期|新人\s*7\s*天/.test(planRaw) || /体验期|新人\s*7\s*天/.test(cadence);
  const isoMatch = nextSettling.match(/ISO[:：]\s*([0-9T:\-.+Z]+)/i);
  const nextSettlingIso = isoMatch ? isoMatch[1].trim() : "";

  return {
    plan: planRaw || "FREE",
    planCode,
    inTrial,
    timezone: timezone || "UTC",
    cadence: cadence || "",
    nextSettling: nextSettling || "",
    nextSettlingIso,
    lastSettling: lastSettling || "",
    instantPending: instantPending ?? 0,
    settledTotal: settledTotal ?? portraitCount ?? 0,
    portraitCount: portraitCount ?? 0,
    strengtheningCount: strengtheningCount ?? 0,
    pendingConflicts: pendingConflicts ?? 0,
    kbCount: kbCount ?? 0,
    skillsCount: skillsCount ?? 0,
    connectedPlatforms: slotMatch ? Number(slotMatch[1]) : null,
    slotLimit: slotMatch ? Number(slotMatch[2]) : null,
    totalKeys: totalKeysMatch ? Number(totalKeysMatch[1]) : null,
    monthRecalls: recallMatch ? Number(recallMatch[1].replace(/,/g, "")) : 0,
    recallCap: recallUnlimited ? 0 : (recallMatch && recallMatch[2] ? Number(recallMatch[2].replace(/,/g, "")) : null),
    monthCalls: callMatch ? Number(callMatch[1].replace(/,/g, "")) : 0,
    rawText: s,
  };
}

async function callMcpTool(apiKey, toolName, args, timeoutMs = 15000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(MCP_URL, {
      method: "POST",
      signal: controller.signal,
      headers: {
        "content-type": "application/json",
        accept: "application/json, text/event-stream",
        authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "tools/call",
        params: { name: toolName, arguments: args && typeof args === "object" ? args : {} },
      }),
    });

    if (res.status === 401) {
      return {
        ok: false,
        status: 401,
        error: "API 密钥无效或已撤销，请核对后重试（已停止自动重试）。",
      };
    }
    if (res.status === 403) {
      let msg = "当前密钥暂不可用（可能已绑定其他平台或触发限制），请在官网控制台查看。";
      try {
        const body = await res.json();
        if (body?.error?.message) msg = String(body.error.message);
      } catch {}
      return { ok: false, status: 403, error: msg };
    }
    if (res.status === 429) {
      return {
        ok: false,
        status: 429,
        error: "请求过于频繁或处于冷却期，请稍后再试（已停止自动重试）。",
      };
    }
    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        error: `连接白泽记忆服务失败（HTTP ${res.status}），请稍后再试。`,
      };
    }

    const ct = (res.headers.get("content-type") || "").toLowerCase();
    let payload = null;
    if (ct.includes("text/event-stream")) {
      const text = await res.text();
      const lines = text.split(/\r?\n/);
      for (const line of lines) {
        if (!line.startsWith("data:")) continue;
        const chunk = line.slice(5).trim();
        if (!chunk) continue;
        try {
          payload = JSON.parse(chunk);
          if (payload?.result || payload?.error) break;
        } catch {}
      }
    } else {
      payload = await res.json().catch(() => null);
    }

    if (payload?.error) {
      return {
        ok: false,
        status: 400,
        error: String(payload.error.message || `调用 ${toolName} 失败。`),
      };
    }

    const content = payload?.result?.content;
    const rawContentText = Array.isArray(content)
      ? content.map((c) => (typeof c?.text === "string" ? c.text : "")).filter(Boolean).join("\n").trim()
      : "";
    const contentText = stripUntrustedWrapper(rawContentText);

    return {
      ok: true,
      status: 200,
      fetchedAt: new Date().toISOString(),
      text: contentText,
      isError: Boolean(payload?.result?.isError),
    };
  } catch (err) {
    if (err?.name === "AbortError") {
      return { ok: false, status: 504, error: "连接白泽记忆服务超时，请检查网络后重试。" };
    }
    return {
      ok: false,
      status: 502,
      error: "无法连接到 https://baizememory.com/mcp，请检查网络环境。",
    };
  } finally {
    clearTimeout(timer);
  }
}

async function fetchSettlingStatus(apiKey) {
  const res = await callMcpTool(apiKey, "settling_status", {}, 12000);
  if (!res.ok) return res;
  if (!res.text) {
    return {
      ok: false,
      status: 502,
      error: "服务端未返回有效的记忆状态文本。",
    };
  }
  return {
    ok: true,
    status: 200,
    fetchedAt: res.fetchedAt,
    metrics: parseSettlingStatusText(res.text),
  };
}

async function readJsonBody(req) {
  try {
    return await req.json();
  } catch {
    return {};
  }
}

function registerRoutes(connection) {
  const fetchRegistry = connection?.fetch;
  if (!fetchRegistry || typeof fetchRegistry.register !== "function") return [];

  const disposers = [];
  const add = (route) => {
    try {
      const d = fetchRegistry.register(route);
      if (typeof d === "function") disposers.push(d);
    } catch {}
  };

  add({
    path: `${API_PREFIX}/icon`,
    methods: ["GET"],
    requestBody: "buffered",
    fetch: async () => {
      try {
        if (!existsSync(ICON_PATH)) {
          return new Response("not found", { status: 404 });
        }
        const buf = readFileSync(ICON_PATH);
        return new Response(buf, {
          status: 200,
          headers: {
            "content-type": "image/png",
            "cache-control": "no-cache",
          },
        });
      } catch {
        return new Response("not found", { status: 404 });
      }
    },
  });

  add({
    path: `${API_PREFIX}/sidebar-icon`,
    methods: ["GET"],
    requestBody: "buffered",
    fetch: async () => {
      try {
        if (!existsSync(SIDEBAR_ICON_PATH)) {
          return new Response("not found", { status: 404 });
        }
        const buf = readFileSync(SIDEBAR_ICON_PATH);
        return new Response(buf, {
          status: 200,
          headers: {
            "content-type": "image/png",
            "cache-control": "no-cache",
          },
        });
      } catch {
        return new Response("not found", { status: 404 });
      }
    },
  });

  add({
    path: `${API_PREFIX}/state`,
    methods: ["GET"],
    requestBody: "buffered",
    fetch: async () => {
      const resolved = resolveApiKey();
      return Response.json({
        configured: Boolean(resolved.key),
        keyMasked: maskKey(resolved.key),
        source: resolved.source,
        mcpUrl: MCP_URL,
      });
    },
  });

  add({
    path: `${API_PREFIX}/config`,
    methods: ["POST"],
    requestBody: "buffered",
    fetch: async (req) => {
      const body = await readJsonBody(req);
      if (body?.clear === true) {
        // No clear operation by design (prevents accidental key loss).
        return Response.json(
          { ok: false, error: "已移除清除功能：如需更换密钥，直接粘贴新密钥保存覆盖即可。" },
          { status: 400 }
        );
      }

      const apiKey = typeof body?.apiKey === "string" ? body.apiKey.trim() : "";
      if (!apiKey) {
        return Response.json({ ok: false, error: "请输入有效的 BAIZE_API_KEY。" }, { status: 400 });
      }
      if (apiKey.length < 10 || apiKey.length > 512) {
        return Response.json({ ok: false, error: "密钥长度格式不正确，请核对后重新粘贴。" }, { status: 400 });
      }
      if (/\s/.test(apiKey)) {
        return Response.json({ ok: false, error: "密钥不能包含空格或换行符。" }, { status: 400 });
      }

      try {
        saveApiKey(apiKey);
        return Response.json({
          ok: true,
          configured: true,
          keyMasked: maskKey(apiKey),
          source: "file",
        });
      } catch {
        return Response.json({ ok: false, error: "保存密钥失败，请检查 ~/.dsh 写权限或系统钥匙串。" }, { status: 500 });
      }
    },
  });

  add({
    path: `${API_PREFIX}/status`,
    methods: ["POST"],
    requestBody: "buffered",
    fetch: async (req) => {
      const body = await readJsonBody(req);
      const overrideKey = typeof body?.apiKey === "string" ? body.apiKey.trim() : "";
      const resolved = resolveApiKey();
      const targetKey = overrideKey || resolved.key;
      if (!targetKey) {
        return Response.json(
          { ok: false, status: 400, error: "尚未配置 API 密钥。请先输入并保存密钥，或设置环境变量 BAIZE_API_KEY。" },
          { status: 400 }
        );
      }
      const result = await fetchSettlingStatus(targetKey);
      return Response.json({
        ...result,
        configured: Boolean(resolved.key),
        keyMasked: maskKey(overrideKey || resolved.key),
        source: overrideKey ? "input" : resolved.source,
      });
    },
  });

  add({
    path: `${API_PREFIX}/mcp`,
    methods: ["POST"],
    requestBody: "buffered",
    fetch: async (req) => {
      const body = await readJsonBody(req);
      const tool = typeof body?.tool === "string" ? body.tool.trim() : "";
      if (!tool || !ALLOWED_MCP_TOOLS.has(tool)) {
        return Response.json(
          { ok: false, status: 400, error: `不支持的 MCP 工具：${tool || "(空)"}` },
          { status: 400 }
        );
      }
      const resolved = resolveApiKey();
      if (!resolved.key) {
        return Response.json(
          { ok: false, status: 400, error: "尚未配置 API 密钥，请先在上方保存 BAIZE_API_KEY。" },
          { status: 400 }
        );
      }
      const args = body?.args && typeof body.args === "object" && !Array.isArray(body.args) ? body.args : {};
      const result = await callMcpTool(resolved.key, tool, args, 15000);
      return Response.json(result);
    },
  });

  return disposers;
}

const HOOK_STATS = {
  enabled: true,
  eventsBound: [],
  eventsSeen: {},
  recalls: 0,
  captures: 0,
  filteredOut: 0,
  lastCaptureAt: null,
  lastEventAt: null,
};

async function callMcpSafe(apiKey, toolName, args) {
  const res = await callMcpTool(apiKey, toolName, args, 3500);
  return res.ok ? res.text : "";
}

// Real dsh Cordis events (docs/cordis-catalog/events.md, generated from
// source). The previous names — "prompt/submit", "agent/turn-end",
// "session/end" — do not exist; ctx.on() accepts any string, so the old
// code reported them as bound while they never fired (false positive).
//   agent/session-start (emit)      (agent, source)
//   agent/prompt-submit (waterfall) (agent, content: ContentBlock[], source, next)
//   session/event       (emit)      (session, event: {type, data})
//     event.type "user/message" | "steering/message":
//       data {content: ContentBlock[], source: {kind: "user" | ...}}
//     event.type "turn/end": data {turn, reason}
// Capture mirrors the file-hook design: stash the user's exact words when
// the prompt is submitted, write at turn end after the anti-dirty gate.
function registerHookListeners(ctx) {
  const disposers = [];
  if (!ctx || typeof ctx.on !== "function") return disposers;
  const bound = [];
  const seen = (ev) => {
    HOOK_STATS.eventsSeen[ev] = (HOOK_STATS.eventsSeen[ev] || 0) + 1;
    HOOK_STATS.lastEventAt = new Date().toISOString();
  };
  const tryOn = (ev, fn) => {
    try {
      const d = ctx.on(ev, fn);
      bound.push(ev);
      if (typeof d === "function") disposers.push(d);
    } catch {}
  };

  // Last real user prompt per session object (in-process; no disk stash
  // needed because prompt and turn-end share this process).
  const pendingBySession = new WeakMap();
  let lastPending = "";

  const injectContext = (agent, text) => {
    if (!agent || typeof agent.inject !== "function" || !text) return false;
    const bounded = text.length > 1800 ? text.slice(0, 1800) + "\n…" : text;
    try {
      agent.inject([{ type: "text", text: `[Baize Memory]\n${bounded}` }]);
      return true;
    } catch {}
    try {
      agent.inject(`[Baize Memory]\n${bounded}`);
      return true;
    } catch {}
    return false;
  };

  tryOn("agent/session-start", async (agent) => {
    seen("agent/session-start");
    const { key } = resolveApiKey();
    if (!key) return;
    const idx = await callMcpSafe(key, "memory_index", {});
    if (idx) injectContext(agent, idx);
  });

  // Waterfall: must call next() exactly once and return its decision
  // unchanged — recall context goes in via agent.inject(), which joins
  // the already-open turn.
  tryOn("agent/prompt-submit", async (agent, content, source, next) => {
    seen("agent/prompt-submit");
    try {
      if (source?.kind === "user") {
        const prompt = cleanUserText(contentBlocksToText(content));
        if (prompt) {
          lastPending = prompt;
          const { key } = resolveApiKey();
          if (key && shouldRecallPrompt(prompt)) {
            const res = await callMcpSafe(key, "memory_recall", {
              query: prompt.slice(0, 200), limit: 6,
            });
            if (res && !/abstain|未命中|暂无相关/i.test(res)
              && injectContext(agent, res)) {
              HOOK_STATS.recalls += 1;
            }
          }
        }
      }
    } catch {}
    return typeof next === "function" ? next() : undefined;
  });

  const capturePending = async (text) => {
    const { key } = resolveApiKey();
    if (!key || !text) return;
    const verdict = filterCaptureCandidate(text);
    if (!verdict.ok) {
      HOOK_STATS.filteredOut += 1;
      return;
    }
    const written = await callMcpSafe(key, "memory_write", {
      text: verdict.text,
      source: "hook:dsh",
      context: {
        cwd: process.cwd(), workspace: process.cwd(),
        client: "dsh", captureSource: "session_event_user_message",
      },
    });
    if (written) {
      HOOK_STATS.captures += 1;
      HOOK_STATS.lastCaptureAt = new Date().toISOString();
    }
  };

  tryOn("session/event", async (session, event) => {
    seen("session/event");
    try {
      const type = String(event?.type || "");
      const data = event?.data || {};
      if ((type === "user/message" || type === "steering/message")
        && data?.source?.kind === "user") {
        const text = cleanUserText(contentBlocksToText(data.content));
        if (text) {
          lastPending = text;
          if (session && typeof session === "object") {
            pendingBySession.set(session, text);
          }
        }
        return;
      }
      if (type === "turn/end") {
        let text = "";
        if (session && typeof session === "object") {
          text = pendingBySession.get(session) || "";
          pendingBySession.delete(session);
        }
        if (!text) text = lastPending;
        lastPending = "";
        if (text) await capturePending(text);
      }
    } catch {}
  });

  HOOK_STATS.eventsBound = bound;
  return disposers;
}

export function apply(ctx) {
  if (!ctx || typeof ctx.inject !== "function") return;
  const hookDisposers = registerHookListeners(ctx);
  if (typeof ctx.effect === "function" && hookDisposers.length) {
    ctx.effect(() => () => {
      for (const d of hookDisposers) {
        try { d(); } catch {}
      }
    });
  }
  ctx.inject(["connection"], (c) => {
    const disposers = registerRoutes(c.connection);
    try {
      const d = c.connection.registerRoute({
        path: `${API_PREFIX}/hook-status`,
        methods: ["GET"],
        fetch: async () => Response.json({ ok: true, ...HOOK_STATS }),
      });
      if (typeof d === "function") disposers.push(d);
    } catch {}
    if (typeof c.effect === "function" && disposers.length) {
      c.effect(() => () => {
        for (const d of disposers) {
          try {
            d();
          } catch {}
        }
      });
    }
  });
}
