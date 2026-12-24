#!/usr/bin/env node
/**
 * Baize Memory — Unified Host-Level Lifecycle Hook Engine (zero dependencies)
 *
 * Supported events (via --event=<name> or payload hook_event_name):
 *   - start   : SessionStart -> memory_index (compact pointer injected into host context)
 *   - prompt  : UserPromptSubmit / BeforeAgent / beforeSubmitPrompt -> memory_recall
 *   - capture : Stop / SessionEnd / AfterAgent / stop -> anti-dirty-data gate -> memory_write
 *
 * Security & Anti-Dirty-Data Gate:
 *   1. Secret redaction/drop (API keys, Bearer tokens, JWTs, private keys, OTPs, .env dumps)
 *   2. Greeting / filler / short-text filter
 *   3. Code block / stack trace / git diff / JSON dump rejection
 *   4. Signal whitelist for automatic capture (explicit preference/rule/decision/remember cues)
 *   5. Rolling local SHA-256 deduplication (~/.baize/hook-state.json, 24h TTL, mode 0600)
 *   6. Session rate cap (max 5 captures/session) & payload cap (max 800 chars/entry)
 *   7. Fail-silent non-blocking execution (3.5s HTTP timeout, always exits 0)
 */
import { createHash } from "node:crypto";
import { chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";

const MCP_URL = process.env.BAIZE_MCP_URL || "https://baizememory.com/mcp";
const STATE_PATH = join(homedir(), ".baize", "hook-state.json");
const MAX_CAPTURE_CHARS = 800;
const MAX_CAPTURES_PER_SESSION = 5;
const DEDUP_TTL_MS = 24 * 60 * 60 * 1000;
const DEDUP_MAX_ENTRIES = 200;
const HTTP_TIMEOUT_MS = 3500;

const SECRET_PATTERNS = [
  /\b(?:sk|rk|pk)-[A-Za-z0-9_-]{16,}\b/,
  /\bbaize_memory_[A-Za-z0-9_-]{8,}\b/i,
  /\bgh[pousr]_[A-Za-z0-9]{20,}\b/,
  /\bAKIA[0-9A-Z]{16}\b/,
  /\bBearer\s+[A-Za-z0-9._-]{20,}\b/i,
  /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/,
  /-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----/,
  /(?:api[_-]?key|secret|password|passwd|access[_-]?token|refresh[_-]?token)\s*[:=]\s*["']?[A-Za-z0-9._\-/+=]{8,}/i,
];

const GREETING_OR_FILLER = /^(?:hi|hello|hey|yo|ok|okay|yes|no|thanks|thank you|thx|continue|go on|next|done|lgtm|好的|好|行|可以|继续|谢谢|收到|明白|改了|在吗|你好|嗨|嗯|哦|啊|是的|不是)[!！。.，,\s]*$/i;

const DIRTY_DUMP_PATTERNS = [
  /```[\s\S]{120,}```/,
  /^diff --git /m,
  /^@@\s+-\d+,\d+\s+\+\d+,\d+\s+@@/m,
  /Traceback \(most recent call last\):/,
  /^\s*at\s+\S+\s+\([^)]+:\d+:\d+\)/m,
  /\bexit_code["']?\s*[:=]\s*\d+/i,
  /^\s*[\[{][\s\S]{250,}[\]}]\s*$/,
];

const DURABLE_SIGNAL_RE =
  /(?:记住|帮我记|以后|今后|永远|千万别|不要再|必须|默认|统一用|改成|换成|偏好|习惯|规则|规范|原则|约定|决定|确定|计划|截止|部署在|运行在|域名是|账号是|邮箱是|我们项目|我的项目|我喜欢|我不喜欢|我只用|我不用|\bremember\b|\balways\b|\bnever\b|\bprefer\b|\brule\b|\bconvention\b|\bdecision\b|\bdecided\b|\bdeadline\b|\bdeployed on\b|\bfrom now on\b)/i;

function resolveApiKey() {
  const envKey = (process.env.BAIZE_API_KEY || "").trim();
  if (envKey) return envKey;
  const candidates = [
    join(homedir(), ".baize", "config.json"),
    join(homedir(), ".dsh", "baize-memory.json"),
    join((process.env.DSH_HOME || "").trim() || join(homedir(), ".dsh"), "baize-memory.json"),
  ];
  for (const fp of candidates) {
    try {
      if (!existsSync(fp)) continue;
      const raw = JSON.parse(readFileSync(fp, "utf8"));
      if (typeof raw?.apiKey === "string" && raw.apiKey.trim()) return raw.apiKey.trim();
      if (typeof raw?.BAIZE_API_KEY === "string" && raw.BAIZE_API_KEY.trim()) return raw.BAIZE_API_KEY.trim();
    } catch {}
  }
  return "";
}

function loadState() {
  try {
    if (!existsSync(STATE_PATH)) return { hashes: {}, sessions: {} };
    const raw = JSON.parse(readFileSync(STATE_PATH, "utf8"));
    return {
      hashes: raw?.hashes && typeof raw.hashes === "object" ? raw.hashes : {},
      sessions: raw?.sessions && typeof raw.sessions === "object" ? raw.sessions : {},
    };
  } catch {
    return { hashes: {}, sessions: {} };
  }
}

function saveState(state) {
  try {
    const now = Date.now();
    const pruned = {};
    const entries = Object.entries(state.hashes || {})
      .filter(([, ts]) => Number(ts) > now - DEDUP_TTL_MS)
      .sort((a, b) => Number(b[1]) - Number(a[1]))
      .slice(0, DEDUP_MAX_ENTRIES);
    for (const [k, v] of entries) pruned[k] = v;
    const prunedSessions = {};
    for (const [sid, info] of Object.entries(state.sessions || {})) {
      if (Number(info?.at || 0) > now - DEDUP_TTL_MS) prunedSessions[sid] = info;
    }
    mkdirSync(dirname(STATE_PATH), { recursive: true });
    writeFileSync(
      STATE_PATH,
      JSON.stringify({ hashes: pruned, sessions: prunedSessions }, null, 2) + "\n",
      { mode: 0o600 }
    );
    try { chmodSync(STATE_PATH, 0o600); } catch {}
  } catch {}
}

function normalizeText(raw) {
  return String(raw || "")
    .replace(/\r\n/g, "\n")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function hasCjk(s) {
  return /[\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]/.test(s);
}

export function isSecretLike(text) {
  return SECRET_PATTERNS.some((re) => re.test(text));
}

export function shouldRecallPrompt(raw) {
  const text = normalizeText(raw);
  if (!text) return false;
  if (GREETING_OR_FILLER.test(text)) return false;
  if (isSecretLike(text)) return false;
  const minLen = hasCjk(text) ? 4 : 10;
  return text.length >= minLen;
}

export function filterCaptureCandidate(raw) {
  const orig = String(raw || "").trim();
  if (!orig) return { ok: false, reason: "empty" };
  if (isSecretLike(orig)) return { ok: false, reason: "secret_detected" };
  if (DIRTY_DUMP_PATTERNS.some((re) => re.test(orig))) return { ok: false, reason: "dirty_dump" };
  const cleaned = normalizeText(orig);
  if (!cleaned) return { ok: false, reason: "empty_after_clean" };
  if (GREETING_OR_FILLER.test(cleaned)) return { ok: false, reason: "greeting_or_filler" };
  const minLen = hasCjk(cleaned) ? 14 : 28;
  if (cleaned.length < minLen) return { ok: false, reason: "too_short" };
  if (!DURABLE_SIGNAL_RE.test(cleaned)) return { ok: false, reason: "no_durable_signal" };
  const clipped = cleaned.length > MAX_CAPTURE_CHARS ? cleaned.slice(0, MAX_CAPTURE_CHARS) + "…" : cleaned;
  return { ok: true, text: clipped };
}

function sha256(text) {
  return createHash("sha256").update(text.toLowerCase().replace(/\s+/g, " ").trim()).digest("hex");
}

function extractTextFromPayload(payload, kind) {
  if (!payload || typeof payload !== "object") return "";
  if (kind === "prompt") {
    return String(payload.prompt || payload.user_prompt || payload.message || payload.input || "").trim();
  }
  const direct = [
    payload.last_user_message,
    payload.prompt,
    payload.user_prompt,
    payload.summary,
    payload.note,
  ].find((v) => typeof v === "string" && v.trim());
  if (direct) return direct.trim();
  if (Array.isArray(payload.messages)) {
    for (let i = payload.messages.length - 1; i >= 0; i--) {
      const m = payload.messages[i];
      if (m && m.role === "user" && typeof m.content === "string" && m.content.trim()) {
        return m.content.trim();
      }
    }
  }
  return "";
}

async function callMcpTool(apiKey, toolName, args) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), HTTP_TIMEOUT_MS);
  try {
    const res = await fetch(MCP_URL, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        accept: "application/json, text/event-stream",
        authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "tools/call",
        params: { name: toolName, arguments: args || {} },
      }),
      signal: controller.signal,
    });
    if (!res.ok) return "";
    const text = await res.text();
    let json = null;
    try {
      json = JSON.parse(text);
    } catch {
      const dataLine = text.split("\n").find((l) => l.startsWith("data:"));
      if (dataLine) json = JSON.parse(dataLine.slice(5).trim());
    }
    const content = json?.result?.content;
    if (Array.isArray(content)) {
      return content.map((c) => (typeof c?.text === "string" ? c.text : "")).filter(Boolean).join("\n").trim();
    }
    return "";
  } catch {
    return "";
  } finally {
    clearTimeout(timer);
  }
}

function parseArg(prefix, fallback = "") {
  const hit = process.argv.find((a) => a.startsWith(prefix));
  return hit ? hit.slice(prefix.length).trim() : fallback;
}

function readStdin() {
  return new Promise((resolve) => {
    if (process.stdin.isTTY) return resolve("");
    let data = "";
    const timer = setTimeout(() => resolve(data), 1000);
    process.stdin.setEncoding("utf8");
    process.stdin.on("data", (chunk) => {
      if (data.length < 256 * 1024) data += chunk;
    });
    process.stdin.on("end", () => {
      clearTimeout(timer);
      resolve(data);
    });
    process.stdin.on("error", () => {
      clearTimeout(timer);
      resolve(data);
    });
  });
}

function emitContext(hostEvent, text) {
  if (!text) return;
  const bounded = text.length > 1800 ? text.slice(0, 1800) + "\n…" : text;
  const out = {
    hookSpecificOutput: {
      hookEventName: hostEvent || "UserPromptSubmit",
      additionalContext: `[Baize Memory]\n${bounded}`,
    },
  };
  process.stdout.write(JSON.stringify(out) + "\n");
}

function runSelfTest() {
  const cases = [
    ["hello", false, "greeting_or_filler"],
    ["继续", false, "greeting_or_filler"],
    ["ok", false, "greeting_or_filler"],
    ["记住：以后所有后台接口返回都统一用 camelCase 字段。", true, ""],
    ["Please remember: always run bun run check before committing.", true, ""],
    ["这是我的密钥 sk-1234567890abcdefghijklmnop 记住一下", false, "secret_detected"],
    ["diff --git a/foo.ts b/foo.ts\n@@ -1,3 +1,4 @@\n+bar", false, "dirty_dump"],
    ["今天天气真不错啊我们随便聊聊看什么电影", false, "no_durable_signal"],
  ];
  let failed = 0;
  for (const [input, expectOk, expectReason] of cases) {
    const r = filterCaptureCandidate(input);
    const pass = r.ok === expectOk && (expectOk || r.reason === expectReason);
    if (!pass) failed++;
    console.log(`${pass ? "PASS" : "FAIL"} | ${JSON.stringify(input).slice(0, 36)} -> ok=${r.ok} reason=${r.reason || "ok"}`);
  }
  if (failed > 0) process.exit(1);
}

async function main() {
  if (process.argv.includes("--self-test")) {
    runSelfTest();
    return;
  }
  const host = parseArg("--host=", "generic");
  const modeArg = parseArg("--event=", "");
  const rawStdin = await readStdin();
  let payload = {};
  try {
    payload = rawStdin.trim() ? JSON.parse(rawStdin) : {};
  } catch {
    payload = {};
  }

  const hostEvent = String(payload.hook_event_name || payload.event || "").trim();
  const mode = modeArg || (/start/i.test(hostEvent) ? "start" : /prompt|beforeagent|beforesubmit/i.test(hostEvent) ? "prompt" : "capture");

  const apiKey = resolveApiKey();
  if (!apiKey) return;

  if (mode === "start") {
    const idx = await callMcpTool(apiKey, "memory_index", {});
    emitContext(hostEvent || "SessionStart", idx);
    return;
  }

  if (mode === "prompt") {
    const prompt = extractTextFromPayload(payload, "prompt");
    if (!shouldRecallPrompt(prompt)) return;
    const query = normalizeText(prompt).slice(0, 200);
    const recalled = await callMcpTool(apiKey, "memory_recall", { query, limit: 6 });
    if (recalled && !/abstain|未命中|暂无相关/i.test(recalled)) {
      emitContext(hostEvent || "UserPromptSubmit", recalled);
    }
    return;
  }

  if (mode === "capture") {
    const candidate = extractTextFromPayload(payload, "capture");
    const verdict = filterCaptureCandidate(candidate);
    if (!verdict.ok) return;

    const state = loadState();
    const sid = String(payload.session_id || payload.conversation_id || "default");
    const sInfo = state.sessions[sid] || { count: 0, at: Date.now() };
    if (sInfo.count >= MAX_CAPTURES_PER_SESSION) return;

    const hash = sha256(verdict.text);
    const now = Date.now();
    if (state.hashes[hash] && Number(state.hashes[hash]) > now - DEDUP_TTL_MS) return;

    const written = await callMcpTool(apiKey, "memory_write", {
      text: verdict.text,
      source: `hook:${host}`.slice(0, 60),
    });
    if (written) {
      state.hashes[hash] = now;
      state.sessions[sid] = { count: sInfo.count + 1, at: now };
      saveState(state);
    }
  }
}

const isDirectRun = (() => {
  try {
    const arg1 = process.argv[1] || "";
    return arg1.endsWith("baize-hook.mjs") || arg1.endsWith("baize-hook.js");
  } catch {
    return false;
  }
})();

if (isDirectRun) {
  main().catch(() => {});
}
