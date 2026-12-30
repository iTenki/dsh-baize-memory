#!/usr/bin/env node
/**
 * Baize Memory — Unified Host-Level Lifecycle Hook Engine (zero dependencies)
 *
 * Real per-host event contracts (verified against official docs, 2026-12-25):
 *   Claude Code / Codex / Qoder / WorkBuddy(CodeBuddy):
 *     SessionStart {session_id, transcript_path, cwd, hook_event_name, source}
 *     UserPromptSubmit {.., prompt}                     <- only event carrying user text
 *     Stop {.., stop_hook_active, last_assistant_message?}  <- NO prompt/user text
 *       (WorkBuddy Stop documents neither prompt nor last_assistant_message)
 *   Gemini CLI:
 *     SessionStart / BeforeAgent {.., prompt} / AfterAgent {.., prompt, prompt_response}
 *   Cursor:
 *     sessionStart {conversation_id, generation_id, transcript_path, workspace_roots}
 *       -> stdout {"additional_context": "..."} (flat snake_case, no wrapper)
 *     beforeSubmitPrompt {.., prompt, attachments} -> stdout {"continue": true}
 *       (cannot inject context per official docs; used here to stash the prompt)
 *     stop {.., status: completed|aborted|error, loop_count} -> stdout {}
 *
 * Windsurf / Devin Desktop (Devin Local, .devin/hooks.v1.json):
 *   SessionStart / UserPromptSubmit {.., prompt} / Stop {.., stop_hook_active}
 *     Claude-style stdin (hook_event_name, session_id, prompt_id) and
 *     stdout {"hookSpecificOutput": {"hookEventName", "additionalContext"}}
 *   -> --host=windsurf uses the default Claude-style output.
 * Antigravity (Agent Plugins 1.1 portable hooks.json):
 *   SessionStart / UserPromptSubmit {.., prompt} / Stop {.., continuation_active}
 *     snake_case stdin (hook_event_name, session_id, cwd)
 *   -> stdout flat {"additional_context": "..."}; no opinion MUST be empty
 *     stdout ({} is invalid), so --host=antigravity never prints {}.
 *
 * Because Stop/stop payloads do not carry the user's words, capture resolves
 * the candidate text in this order:
 *   1. payload.prompt            (Gemini AfterAgent only, exact original)
 *   2. transcript_path           (parse last real user message; JSONL/JSON)
 *   3. pending stash             (written at UserPromptSubmit/BeforeAgent/
 *                                 beforeSubmitPrompt, ~/.baize/hook-state.json
 *                                 mode 0600, keyed by host+session[+turn])
 *   4. last_assistant_message / prompt_response / summary (last resort)
 * The anti-dirty-data gate then decides whether anything is written.
 *
 * Security & Anti-Dirty-Data Gate:
 *   1. Secret redaction/drop (API keys, Bearer tokens, JWTs, private keys, OTPs, .env dumps)
 *      Secret-like prompts are never stashed to disk either.
 *   2. Greeting / filler / short-text filter
 *   3. Code block / stack trace / git diff / JSON dump rejection
 *   4. Signal whitelist for automatic capture (explicit preference/rule/decision/remember cues)
 *   5. Rolling local SHA-256 deduplication (~/.baize/hook-state.json, 24h TTL, mode 0600)
 *   6. Session rate cap (max 5 captures/session) & payload cap (max 800 chars/entry)
 *   7. Fail-silent non-blocking execution (3.5s HTTP timeout, always exits 0)
 *
 * Test hooks (never set in production):
 *   BAIZE_HOOK_DRY_RUN=1          skip HTTP, append {tool,args} JSONL to
 *                                 $BAIZE_HOOK_DRY_RUN_LOG (or stderr)
 *   BAIZE_HOOK_STATE_PATH=<path>  override state file location
 *   BAIZE_MCP_URL=<url>           point at a local mock MCP server
 *   BAIZE_SPACE=<slug>            optional Memory Space slug override (else selectedSpace in config)
 */
import { spawnSync } from "node:child_process";
import {
  createCipheriv, createDecipheriv, createHash, hkdfSync, randomBytes,
} from "node:crypto";
import {
  appendFileSync, chmodSync, closeSync, existsSync, fstatSync, mkdirSync,
  openSync, readFileSync, readSync, renameSync, unlinkSync, writeFileSync,
} from "node:fs";
import { homedir, hostname, platform, userInfo } from "node:os";
import { dirname, join } from "node:path";

const MCP_URL = process.env.BAIZE_MCP_URL || "https://baizememory.com/mcp";
const STATE_PATH = (process.env.BAIZE_HOOK_STATE_PATH || "").trim()
  || join(homedir(), ".baize", "hook-state.json");
const DRY_RUN = process.env.BAIZE_HOOK_DRY_RUN === "1";
const MAX_CAPTURE_CHARS = 800;
const MAX_STASH_CHARS = 4000;
const MAX_CAPTURES_PER_SESSION = 5;
const DEDUP_TTL_MS = 24 * 60 * 60 * 1000;
const PENDING_TTL_MS = 6 * 60 * 60 * 1000;
const DEDUP_MAX_ENTRIES = 200;
const PENDING_MAX_ENTRIES = 50;
const HTTP_TIMEOUT_MS = 3500;
const TRANSCRIPT_TAIL_BYTES = 2 * 1024 * 1024;

const SECRET_PATTERNS = [
  /\b(?:sk|rk|pk)-[A-Za-z0-9_-]{16,}\b/,
  /\bbaize_memory_[A-Za-z0-9_-]{8,}\b/i,
  /\bbz[or]_[A-Za-z0-9_-]{16,}\b/i,
  /\bgithub_pat_[A-Za-z0-9_]{20,}\b/,
  /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/,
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
  /^(?:Enumerating objects:|Counting objects:|Compressing objects:|Delta compression using|Writing objects:|remote: Resolving deltas:)/m,
  /^Merge (?:made by the|branch )'/m,
  /^\s*[0-9a-f]{7,40}\.\.[0-9a-f]{7,40}\s+\S+\s*->\s*\S+/m,
  /^To https?:\/\/\S+\.git\s*$/m,
];

const DURABLE_SIGNAL_RE =
  /(?:记住|帮我记|以后|今后|永远|千万别|不要再|必须|默认|统一用|改成|换成|偏好|习惯|规则|规范|原则|约定|决定|确定|计划|截止|部署在|运行在|域名是|账号是|邮箱是|我们项目|我的项目|我喜欢|我不喜欢|我只用|我不用|发布|上线|新增|优化|修复|版本|v\d+\.\d+\.\d+|\bremember\b|\balways\b|\bnever\b|\bprefer\b|\brule\b|\bconvention\b|\bdecision\b|\bdecided\b|\bdeadline\b|\bdeployed on\b|\bfrom now on\b|\bchangelog\b|\breleased?\b|\bfixed\b|\badded\b)/i;

// Host-injected pseudo-user text found inside transcripts. Never capture it:
// it is the harness talking to itself (or our own recall injection coming back).
const INJECTED_TEXT_PREFIXES = [
  "<system-reminder", "<system_reminder", "<environment_context",
  "<permissions", "<user_instructions", "<system>", "<command-name",
  "<local-command", "<task-notification", "<hook_context", "<hook-context",
  "[Baize Memory]", "Caveat:", "[Request interrupted",
  "This session is being continued from a previous conversation",
  "# AGENTS.md instructions", "<INSTRUCTIONS>", "<skills_instructions",
  "<plugins_instructions", "<collaboration_mode", "<personality_spec",
  "<multi_agent_mode", "<apps_instructions", "<recommended_plugins",
];

/**
 * Baize Memory — local API-key storage (zero dependencies).
 *
 * Vendor practice (Claude Code, GitHub CLI, VS Code SecretStorage):
 * the OS keychain is the primary store; a config file only holds a
 * pointer or ciphertext, never the plaintext key.
 *
 * Layout: ~/.dsh/baize-memory-config.json (mode 0600, dir 0700)
 *   - macOS:   key in login Keychain (service com.baizememory.api-key),
 *              config holds { storage: "keychain" } only.
 *   - Linux:   key in Secret Service via secret-tool when available,
 *              config holds { storage: "keychain" } only.
 *   - Windows: DPAPI (CurrentUser) ciphertext in config.
 *   - Fallback (no keychain, e.g. headless Linux): AES-256-GCM with a
 *     key derived (HKDF-SHA256) from this machine + user identity.
 *     Copying the config file to another machine/user yields nothing;
 *     a process already running as this user can still decrypt, which
 *     is inherent to any unattended local credential.
 *
 * Legacy plaintext files (~/.baize/config.json, ~/.dsh/baize-memory.json,
 * profile copies) are migrated into this store and deleted on first read.
 * A BAIZE_API_KEY environment variable is honoured and, when it differs
 * from the stored key, persisted into this store so the env var can be
 * removed afterwards.
 *
 * Test hooks: BAIZE_CONFIG_PATH=<path> overrides the config location;
 * BAIZE_SECRET_STORE=machine forces the encrypted-file fallback.
 */

const KEYCHAIN_SERVICE = "com.baizememory.api-key";
const KEYCHAIN_ACCOUNT = "baize-memory";
const CONFIG_AAD = "baize-memory-config:v1";

function baizeConfigPath() {
  const override = (process.env.BAIZE_CONFIG_PATH || "").trim();
  if (override) return override;
  const dshHome = (process.env.DSH_HOME || "").trim();
  const base = dshHome
    ? (dshHome === "~" ? homedir()
      : dshHome.startsWith("~/") ? join(homedir(), dshHome.slice(2)) : dshHome)
    : join(homedir(), ".dsh");
  return join(base, "baize-memory-config.json");
}

function legacyPlaintextPaths() {
  return [...new Set([
    join(homedir(), ".baize", "config.json"),
    join(homedir(), ".dsh", "baize-memory.json"),
    join(homedir(), ".dsh", "profiles", "desktop", "baize-memory.json"),
    join(homedir(), ".dsh", "profiles", "web", "baize-memory.json"),
  ])].filter((fp) => fp !== baizeConfigPath());
}

function run(cmd, args, input) {
  try {
    const res = spawnSync(cmd, args, {
      input, encoding: "utf8", timeout: 5000, windowsHide: true,
    });
    if (res.error || res.status !== 0) return null;
    return String(res.stdout || "");
  } catch { return null; }
}

function keychainRead() {
  if (process.env.BAIZE_SECRET_STORE === "machine") return "";
  if (platform() === "darwin") {
    const out = run("security", [
      "find-generic-password", "-a", KEYCHAIN_ACCOUNT,
      "-s", KEYCHAIN_SERVICE, "-w",
    ]);
    return out ? out.trim() : "";
  }
  if (platform() === "linux") {
    const out = run("secret-tool", [
      "lookup", "service", KEYCHAIN_SERVICE, "account", KEYCHAIN_ACCOUNT,
    ]);
    return out ? out.trim() : "";
  }
  return "";
}

function keychainWrite(key) {
  if (process.env.BAIZE_SECRET_STORE === "machine") return false;
  if (platform() === "darwin") {
    // Feed the command via stdin (`security -i`) so the key never
    // appears in the process argument list.
    const esc = key.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
    const cmd = `add-generic-password -U -a "${KEYCHAIN_ACCOUNT}" `
      + `-s "${KEYCHAIN_SERVICE}" -w "${esc}"\n`;
    return run("security", ["-i"], cmd) !== null
      && keychainRead() === key;
  }
  if (platform() === "linux") {
    const ok = run("secret-tool", [
      "store", "--label=Baize Memory API key",
      "service", KEYCHAIN_SERVICE, "account", KEYCHAIN_ACCOUNT,
    ], key) !== null;
    return ok && keychainRead() === key;
  }
  return false;
}

function dpapi(mode, value) {
  if (platform() !== "win32") return "";
  const script = mode === "protect"
    ? "$s=[Console]::In.ReadToEnd();"
      + "$b=[Text.Encoding]::UTF8.GetBytes($s);"
      + "$p=[Security.Cryptography.ProtectedData]::Protect($b,$null,'CurrentUser');"
      + "[Console]::Out.Write([Convert]::ToBase64String($p))"
    : "$s=[Console]::In.ReadToEnd().Trim();"
      + "$b=[Convert]::FromBase64String($s);"
      + "$p=[Security.Cryptography.ProtectedData]::Unprotect($b,$null,'CurrentUser');"
      + "[Console]::Out.Write([Text.Encoding]::UTF8.GetString($p))";
  const out = run("powershell.exe",
    ["-NoProfile", "-NonInteractive", "-Command", script], value);
  return out ? out.trim() : "";
}

function machineMaterial() {
  let machineId = "";
  try {
    if (platform() === "linux") {
      machineId = readFileSync("/etc/machine-id", "utf8").trim();
    } else if (platform() === "darwin") {
      const out = run("ioreg", ["-rd1", "-c", "IOPlatformExpertDevice"]) || "";
      machineId = (out.match(/"IOPlatformUUID"\s*=\s*"([^"]+)"/) || [])[1] || "";
    } else if (platform() === "win32") {
      const out = run("reg", [
        "query", "HKLM\\SOFTWARE\\Microsoft\\Cryptography",
        "/v", "MachineGuid",
      ]) || "";
      machineId = (out.match(/MachineGuid\s+REG_SZ\s+(\S+)/) || [])[1] || "";
    }
  } catch {}
  let user = "";
  try { user = userInfo().username || ""; } catch {}
  return [machineId || hostname(), user, homedir(), platform()].join("|");
}

function machineKey(salt) {
  return Buffer.from(hkdfSync(
    "sha256", Buffer.from(machineMaterial(), "utf8"), salt,
    Buffer.from(CONFIG_AAD, "utf8"), 32,
  ));
}

function encryptMachineBound(key) {
  const salt = randomBytes(16);
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", machineKey(salt), iv);
  cipher.setAAD(Buffer.from(CONFIG_AAD, "utf8"));
  const data = Buffer.concat([cipher.update(key, "utf8"), cipher.final()]);
  return {
    storage: "aes-256-gcm-machine",
    salt: salt.toString("base64"),
    iv: iv.toString("base64"),
    tag: cipher.getAuthTag().toString("base64"),
    ciphertext: data.toString("base64"),
  };
}

function decryptMachineBound(raw) {
  try {
    const decipher = createDecipheriv(
      "aes-256-gcm",
      machineKey(Buffer.from(raw.salt, "base64")),
      Buffer.from(raw.iv, "base64"),
    );
    decipher.setAAD(Buffer.from(CONFIG_AAD, "utf8"));
    decipher.setAuthTag(Buffer.from(raw.tag, "base64"));
    return Buffer.concat([
      decipher.update(Buffer.from(raw.ciphertext, "base64")),
      decipher.final(),
    ]).toString("utf8").trim();
  } catch { return ""; }
}

function preservedSelectedSpace(fp) {
  try {
    if (!existsSync(fp)) return "";
    const raw = JSON.parse(readFileSync(fp, "utf8"));
    const s = raw && typeof raw.selectedSpace === "string" ? raw.selectedSpace.trim() : "";
    return /^[a-z0-9][a-z0-9_-]{0,79}$/i.test(s) ? s : "";
  } catch { return ""; }
}

function writeConfigFile(record) {
  const fp = baizeConfigPath();
  mkdirSync(dirname(fp), { recursive: true, mode: 0o700 });
  const tmp = `${fp}.tmp-${process.pid}`;
  const keepSpace = record && typeof record.selectedSpace === "string" ? "" : preservedSelectedSpace(fp);
  writeFileSync(tmp, JSON.stringify({
    version: 1, updatedAt: new Date().toISOString(), ...record,
    ...(keepSpace ? { selectedSpace: keepSpace } : {}),
  }, null, 2) + "\n", { mode: 0o600 });
  renameSync(tmp, fp);
  try { chmodSync(fp, 0o600); } catch {}
}

function deleteLegacyPlaintext() {
  for (const fp of legacyPlaintextPaths()) {
    try { if (existsSync(fp)) unlinkSync(fp); } catch {}
  }
}

/** Persist the key non-plaintext. Returns the storage kind used. */
function writeStoredApiKey(apiKey) {
  const key = String(apiKey || "").trim();
  if (!key) throw new Error("empty api key");
  let record;
  if (keychainWrite(key)) {
    record = {
      storage: "keychain",
      service: KEYCHAIN_SERVICE, account: KEYCHAIN_ACCOUNT,
    };
  } else if (platform() === "win32"
    && process.env.BAIZE_SECRET_STORE !== "machine") {
    const blob = dpapi("protect", key);
    record = blob
      ? { storage: "dpapi-current-user", ciphertext: blob }
      : encryptMachineBound(key);
  } else {
    record = encryptMachineBound(key);
  }
  writeConfigFile(record);
  deleteLegacyPlaintext();
  return record.storage;
}

function readConfigRecord() {
  try {
    const fp = baizeConfigPath();
    if (!existsSync(fp)) return null;
    return JSON.parse(readFileSync(fp, "utf8"));
  } catch { return null; }
}

function keyFromRecord(raw) {
  if (!raw || typeof raw !== "object") return "";
  if (raw.storage === "keychain") return keychainRead();
  if (raw.storage === "dpapi-current-user") {
    return dpapi("unprotect", String(raw.ciphertext || ""));
  }
  if (raw.storage === "aes-256-gcm-machine") return decryptMachineBound(raw);
  // Legacy plaintext shape in the canonical location: migrate below.
  if (typeof raw.apiKey === "string") return raw.apiKey.trim();
  if (typeof raw.BAIZE_API_KEY === "string") return raw.BAIZE_API_KEY.trim();
  return "";
}

function readLegacyPlaintextKey() {
  for (const fp of legacyPlaintextPaths()) {
    try {
      if (!existsSync(fp)) continue;
      const raw = JSON.parse(readFileSync(fp, "utf8"));
      const key = (typeof raw?.apiKey === "string" && raw.apiKey.trim())
        || (typeof raw?.BAIZE_API_KEY === "string" && raw.BAIZE_API_KEY.trim())
        || "";
      if (key) return key;
    } catch {}
  }
  return "";
}

/**
 * Resolve the stored key, migrating any legacy plaintext copy into the
 * encrypted/keychain store (and deleting the plaintext) on first read.
 */
function readStoredApiKey() {
  const raw = readConfigRecord();
  const fromConfig = keyFromRecord(raw);
  if (fromConfig) {
    const wasPlaintext = raw && !raw.storage;
    if (wasPlaintext) {
      try { writeStoredApiKey(fromConfig); } catch {}
    } else {
      deleteLegacyPlaintext();
    }
    return fromConfig;
  }
  const legacy = readLegacyPlaintextKey();
  if (legacy) {
    try { writeStoredApiKey(legacy); } catch {}
    return legacy;
  }
  // Config file lost but keychain entry survives: recover from keychain.
  const fromKeychain = keychainRead();
  if (fromKeychain) {
    try {
      writeConfigFile({
        storage: "keychain",
        service: KEYCHAIN_SERVICE, account: KEYCHAIN_ACCOUNT,
      });
    } catch {}
    return fromKeychain;
  }
  return "";
}

/**
 * Full resolution used by hooks/plugins: env var wins; a differing env
 * key is persisted non-plaintext so it can be unset afterwards.
 */
function resolveBaizeApiKey() {
  const envKey = (process.env.BAIZE_API_KEY || "").trim();
  const stored = readStoredApiKey();
  // GB-17: a key the user already saved must survive plugin updates and
  // any process that happens to carry a different BAIZE_API_KEY (tests,
  // CI, another tool's shell). The env var is only adopted and persisted
  // when nothing is stored yet; replacing a saved key is done explicitly
  // by saving a new key in the plugin UI.
  if (stored) return stored;
  if (envKey) {
    try { writeStoredApiKey(envKey); } catch {}
    return envKey;
  }
  return "";
}

function resolveApiKey() {
  return resolveBaizeApiKey();
}

export function loadState() {
  try {
    if (!existsSync(STATE_PATH)) return { hashes: {}, sessions: {}, pending: {} };
    const raw = JSON.parse(readFileSync(STATE_PATH, "utf8"));
    return {
      hashes: raw?.hashes && typeof raw.hashes === "object" ? raw.hashes : {},
      sessions: raw?.sessions && typeof raw.sessions === "object" ? raw.sessions : {},
      pending: raw?.pending && typeof raw.pending === "object" ? raw.pending : {},
    };
  } catch {
    return { hashes: {}, sessions: {}, pending: {} };
  }
}

export function saveState(state) {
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
    const prunedPending = {};
    const pendingEntries = Object.entries(state.pending || {})
      .filter(([, info]) => Number(info?.at || 0) > now - PENDING_TTL_MS)
      .sort((a, b) => Number(b[1]?.at || 0) - Number(a[1]?.at || 0))
      .slice(0, PENDING_MAX_ENTRIES);
    for (const [k, v] of pendingEntries) prunedPending[k] = v;
    mkdirSync(dirname(STATE_PATH), { recursive: true, mode: 0o700 });
    writeFileSync(
      STATE_PATH,
      JSON.stringify({ hashes: pruned, sessions: prunedSessions, pending: prunedPending }, null, 2) + "\n",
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

// ---------- payload field extraction (real host fields first) ----------

export function sessionIdOf(payload) {
  return String(
    payload?.session_id || payload?.conversation_id || payload?.sessionId
    || payload?.conversationId || "default"
  );
}

export function turnIdOf(payload) {
  return String(
    payload?.turn_id || payload?.generation_id || payload?.prompt_id
    || payload?.request_set_id || ""
  );
}

/** The user's submitted text. `prompt` is the real field on every host. */
export function extractPromptText(payload) {
  if (!payload || typeof payload !== "object") return "";
  const nested = payload.tool_info && typeof payload.tool_info === "object"
    ? payload.tool_info.user_prompt : "";
  const direct = [payload.prompt, payload.user_prompt, payload.input,
    payload.lastUserInput, nested]
    .find((v) => typeof v === "string" && v.trim());
  return direct ? direct.trim() : "";
}

function pendingKeys(host, payload) {
  const sid = sessionIdOf(payload);
  const turn = turnIdOf(payload);
  const keys = [];
  if (turn) keys.push(`${host}:${sid}:${turn}`);
  keys.push(`${host}:${sid}`);
  return keys;
}

/**
 * Stash the user's exact words at prompt-submit time so the Stop hook —
 * whose payload has no user text — can still capture them.
 * Secret-like prompts are never written to disk.
 */
export function stashPendingPrompt(host, payload, promptText) {
  const text = String(promptText || "").trim();
  if (!text || isSecretLike(text)) return false;
  const state = loadState();
  const entry = { text: text.slice(0, MAX_STASH_CHARS), at: Date.now(), host };
  for (const key of pendingKeys(host, payload)) state.pending[key] = entry;
  saveState(state);
  return true;
}

export function readPendingPrompt(host, payload) {
  const state = loadState();
  for (const key of pendingKeys(host, payload)) {
    const hit = state.pending[key];
    if (hit && typeof hit.text === "string" && hit.text.trim()
      && Number(hit.at || 0) > Date.now() - PENDING_TTL_MS) {
      return hit.text.trim();
    }
  }
  return "";
}

function clearPendingPrompt(host, payload) {
  const state = loadState();
  let changed = false;
  for (const key of pendingKeys(host, payload)) {
    if (state.pending[key]) { delete state.pending[key]; changed = true; }
  }
  if (changed) saveState(state);
}

// ---------- transcript parsing ----------

/** Join text blocks from any host's content-block array; skip tool blocks. */
export function contentBlocksToText(content) {
  if (typeof content === "string") return content;
  if (!Array.isArray(content)) return "";
  const parts = [];
  for (const block of content) {
    if (!block || typeof block !== "object") continue;
    const type = String(block.type || "");
    if (type === "tool_result" || type === "tool_use" || type === "thinking"
      || type === "reasoning" || type === "image" || type === "input_image") continue;
    // Claude {type:"text",text} · Codex {type:"input_text",text} ·
    // Gemini {text} · dsh {type:"text",text}
    if (typeof block.text === "string" && block.text.trim()) parts.push(block.text);
  }
  return parts.join("\n").trim();
}

export function cleanUserText(raw) {
  let text = String(raw || "").trim();
  if (!text) return "";
  // Cursor wraps the typed prompt in <user_query>…</user_query>
  const wrapped = text.match(/<user_query>\s*([\s\S]*?)\s*<\/user_query>/);
  if (wrapped) text = wrapped[1].trim();
  // Drop trailing host-injected reminder blocks glued onto the prompt.
  text = text.replace(/\n*<(?:system-reminder|system_reminder)>[\s\S]*$/i, "").trim();
  if (!text) return "";
  for (const prefix of INJECTED_TEXT_PREFIXES) {
    if (text.startsWith(prefix)) return "";
  }
  return text;
}

/** Extract a real user message from one transcript record, or "". */
export function userTextFromTranscriptRecord(rec) {
  if (!rec || typeof rec !== "object") return "";
  // Codex rollout: {type:"event_msg", payload:{type:"user_message", message}}
  if (rec.type === "event_msg" && rec.payload?.type === "user_message") {
    return cleanUserText(rec.payload.message);
  }
  // Codex rollout: {type:"response_item", payload:{type:"message", role:"user", content:[input_text]}}
  if (rec.type === "response_item" && rec.payload?.type === "message"
    && rec.payload?.role === "user") {
    const blocks = Array.isArray(rec.payload.content) ? rec.payload.content : [];
    const kept = blocks
      .map((b) => cleanUserText(typeof b?.text === "string" ? b.text : ""))
      .filter(Boolean);
    return kept.join("\n").trim();
  }
  // Claude Code / Qoder / WorkBuddy JSONL: {type:"user", isMeta?, message:{role,content}}
  // Cursor JSONL: {role:"user", message:{content:[{type:"text",text}]}}
  const msg = rec.message && typeof rec.message === "object" ? rec.message : null;
  if ((rec.type === "user" || rec.role === "user" || msg?.role === "user")
    && rec.isMeta !== true && !rec.toolUseResult) {
    return cleanUserText(contentBlocksToText(msg ? msg.content : rec.content));
  }
  // Claude queued prompt while busy: {type:"attachment", attachment:{type:"queued_command", prompt}}
  if (rec.type === "attachment" && rec.attachment?.type === "queued_command") {
    return cleanUserText(contentBlocksToText(rec.attachment.prompt));
  }
  // Gemini session JSON messages[] entry: {type:"user", content:[{text}] | string}
  if (rec.type === "user" && rec.content !== undefined && !msg) {
    return cleanUserText(contentBlocksToText(rec.content));
  }
  // dsh session log: {type:"user/message", data:{content:[blocks], source:{kind:"user"}}}
  if ((rec.type === "user/message" || rec.type === "steering/message")
    && rec.data?.source?.kind === "user") {
    return cleanUserText(contentBlocksToText(rec.data.content));
  }
  return "";
}

function readTranscriptTail(filePath) {
  const fd = openSync(filePath, "r");
  try {
    const size = fstatSync(fd).size;
    const start = Math.max(0, size - TRANSCRIPT_TAIL_BYTES);
    const length = size - start;
    if (length <= 0) return "";
    const buf = Buffer.alloc(length);
    readSync(fd, buf, 0, length, start);
    let text = buf.toString("utf8");
    if (start > 0) {
      const nl = text.indexOf("\n");
      if (nl >= 0) text = text.slice(nl + 1); // drop partial first line
    }
    return text;
  } finally {
    closeSync(fd);
  }
}

/**
 * Last real user message from a host transcript file.
 * Handles JSONL (Claude/Codex/Qoder/WorkBuddy/Cursor) and Gemini's
 * whole-session JSON ({messages:[...]}). Transcript formats are internal
 * and may lag the current turn, so this is best-effort by design.
 */
export function lastUserMessageFromTranscript(transcriptPath) {
  const fp = String(transcriptPath || "").trim();
  if (!fp) return "";
  try {
    if (!existsSync(fp)) return "";
    const raw = readTranscriptTail(fp);
    if (!raw.trim()) return "";
    // Gemini: single JSON document with a messages array. A one-line
    // JSONL file also parses as JSON, so only take this path when a
    // messages array is actually present.
    if (raw.trimStart().startsWith("{")) {
      try {
        const doc = JSON.parse(raw);
        if (Array.isArray(doc?.messages)) {
          for (let i = doc.messages.length - 1; i >= 0; i--) {
            const text = userTextFromTranscriptRecord(doc.messages[i]);
            if (text) return text;
          }
          return "";
        }
      } catch { /* fall through to JSONL */ }
    }
    const lines = raw.split("\n");
    let lastPromptFallback = "";
    for (let i = lines.length - 1; i >= 0; i--) {
      const line = lines[i].trim();
      if (!line) continue;
      let rec;
      try { rec = JSON.parse(line); } catch { continue; }
      const text = userTextFromTranscriptRecord(rec);
      if (text) return text;
      // Claude {type:"last-prompt", lastPrompt} — only if nothing better.
      if (!lastPromptFallback && rec?.type === "last-prompt"
        && typeof rec.lastPrompt === "string") {
        lastPromptFallback = cleanUserText(rec.lastPrompt);
      }
    }
    return lastPromptFallback;
  } catch {
    return "";
  }
}

/**
 * Resolve capture candidate text for a Stop/AfterAgent/stop payload.
 * Returns {text, source} where source names the real field it came from.
 */
export function resolveCaptureCandidate(host, payload) {
  // 1. Gemini AfterAgent carries the exact original request in `prompt`.
  const directPrompt = extractPromptText(payload);
  if (directPrompt) return { text: directPrompt, source: "payload.prompt" };
  // 2. Transcript: last real user message.
  const fromTranscript = lastUserMessageFromTranscript(
    payload?.transcript_path || payload?.transcriptPath
  );
  if (fromTranscript) return { text: fromTranscript, source: "transcript_path" };
  // 3. Pending stash written at prompt-submit time.
  const stashed = readPendingPrompt(host, payload);
  if (stashed) return { text: stashed, source: "pending_stash" };
  // 4. Assistant-side real fields, last resort (gate still applies).
  const assistant = [payload?.last_assistant_message, payload?.prompt_response,
    payload?.summary, payload?.last_user_message, payload?.note]
    .find((v) => typeof v === "string" && v.trim());
  if (assistant) return { text: assistant.trim(), source: "assistant_fallback" };
  if (Array.isArray(payload?.messages)) {
    for (let i = payload.messages.length - 1; i >= 0; i--) {
      const text = userTextFromTranscriptRecord(payload.messages[i]);
      if (text) return { text, source: "payload.messages" };
    }
  }
  return { text: "", source: "none" };
}

function readSelectedSpaceForHooks() {
  const envSpace = (process.env.BAIZE_SPACE || process.env.BAIZE_MEMORY_SPACE || "").trim();
  if (/^[a-z0-9][a-z0-9_-]{0,79}$/i.test(envSpace)) return envSpace;
  try {
    const fp = baizeConfigPath();
    if (!existsSync(fp)) return "";
    const raw = JSON.parse(readFileSync(fp, "utf8"));
    const v = raw && typeof raw.selectedSpace === "string" ? raw.selectedSpace.trim() : "";
    return /^[a-z0-9][a-z0-9_-]{0,79}$/i.test(v) ? v : "";
  } catch { return ""; }
}

function withSelectedSpace(args) {
  const base = args && typeof args === "object" ? { ...args } : {};
  if (typeof base.space === "string" && base.space.trim()) return base;
  const space = readSelectedSpaceForHooks();
  if (space) base.space = space;
  return base;
}

// ---------- MCP call ----------

async function callMcpTool(apiKey, toolName, args) {
  const finalArgs = withSelectedSpace(args);
  if (DRY_RUN) {
    const line = JSON.stringify({ tool: toolName, args: finalArgs }) + "\n";
    const logPath = (process.env.BAIZE_HOOK_DRY_RUN_LOG || "").trim();
    try {
      if (logPath) appendFileSync(logPath, line);
      else process.stderr.write(`[baize-hook dry-run] ${line}`);
    } catch {}
    return "dry-run-ok";
  }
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
        params: { name: toolName, arguments: finalArgs },
      }),
      signal: controller.signal,
    });
    if (!res.ok) return "";
    const text = await res.text();
    let json = null;
    try {
      json = JSON.parse(text);
    } catch {
      for (const line of text.split(/\r?\n/)) {
        if (!line.startsWith("data:")) continue;
        const chunk = line.slice(5).trim();
        if (!chunk) continue;
        try {
          const parsed = JSON.parse(chunk);
          if (parsed?.result || parsed?.error) { json = parsed; break; }
        } catch {}
      }
    }
    if (!json || json.error || json?.result?.isError) return "";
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

// Host of the current invocation (set by main). Agent Plugins 1.1 portable
// hosts treat {} as invalid output, so "no opinion" must be empty stdout.
let CURRENT_HOST = "";
const EMPTY_STDOUT_HOSTS = new Set(["antigravity"]);

function emitJson(obj) {
  if (EMPTY_STDOUT_HOSTS.has(CURRENT_HOST) && obj && typeof obj === "object"
    && !Array.isArray(obj) && Object.keys(obj).length === 0) {
    return;
  }
  process.stdout.write(JSON.stringify(obj) + "\n");
}

/**
 * Context injection output differs per host:
 *  - Cursor: flat {"additional_context": ...} on sessionStart;
 *    beforeSubmitPrompt officially only takes {"continue": bool}
 *    (additional_context included too — ignored where unsupported).
 *  - Antigravity (Agent Plugins 1.1 portable): flat {"additional_context": ...};
 *    no opinion is empty stdout.
 *  - Everyone else (Claude Code, Codex, Qoder, WorkBuddy, Devin/Windsurf):
 *    {"hookSpecificOutput":{hookEventName, additionalContext}}
 */
function emitContext(host, hostEvent, text) {
  const bounded = text && text.length > 1800 ? text.slice(0, 1800) + "\n…" : text;
  if (host === "cursor") {
    if (/beforesubmit/i.test(hostEvent)) {
      emitJson(bounded
        ? { continue: true, additional_context: `[Baize Memory]\n${bounded}` }
        : { continue: true });
    } else {
      emitJson(bounded ? { additional_context: `[Baize Memory]\n${bounded}` } : {});
    }
    return;
  }
  if (host === "antigravity") {
    if (bounded) emitJson({ additional_context: "[Baize Memory]\n" + bounded });
    return;
  }
  if (!bounded) {
    if (host === "gemini") emitJson({});
    return;
  }
  emitJson({
    hookSpecificOutput: {
      hookEventName: hostEvent || "UserPromptSubmit",
      additionalContext: `[Baize Memory]\n${bounded}`,
    },
  });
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

function stripInternalMarkers(text) {
  return String(text || "")
    .replace(/^\s*-\s*\[(?:portrait|memory)\s+#\d+[^\]]*\]\s*/gim, "- ")
    .replace(/\[(?:portrait|memory)\s+#\d+[^\]]*\]\s*/gi, "")
    .replace(/\[portrait_id=\d+[^\]]*\]\s*/gi, "");
}

async function main() {
  if (process.argv.includes("--self-test")) {
    runSelfTest();
    return;
  }
  const host = parseArg("--host=", "generic");
  CURRENT_HOST = host;
  const modeArg = parseArg("--event=", "");
  const rawStdin = await readStdin();
  let payload = {};
  try {
    payload = rawStdin.trim() ? JSON.parse(rawStdin) : {};
  } catch {
    payload = {};
  }

  const hostEvent = String(payload.hook_event_name || payload.hookEventName
    || payload.agent_action_name || payload.event || "").trim();
  const mode = modeArg || (/sessionstart|start/i.test(hostEvent) ? "start"
    : /prompt|beforeagent|beforesubmit/i.test(hostEvent) ? "prompt" : "capture");

  if (mode === "prompt") {
    // Stash first, before any early return: Stop payloads carry no user
    // text, so this is the capture path's most reliable source.
    const prompt = extractPromptText(payload);
    stashPendingPrompt(host, payload, prompt);
    const apiKey = resolveApiKey();
    const promptEvent = hostEvent || (host === "gemini" ? "BeforeAgent" : "UserPromptSubmit");
    if (!apiKey || !shouldRecallPrompt(prompt)) {
      emitContext(host, promptEvent, "");
      return;
    }
    const query = normalizeText(prompt).slice(0, 200);
    const recalled = await callMcpTool(apiKey, "memory_search", { query, scope: "auto", limit: 6 });
    const usable = recalled && !/abstain|未命中|暂无相关/i.test(recalled) ? stripInternalMarkers(recalled) : "";
    emitContext(host, promptEvent, usable);
    return;
  }

  const apiKey = resolveApiKey();

  if (mode === "start") {
    if (!apiKey) { emitContext(host, hostEvent, ""); return; }
    const idx = await callMcpTool(apiKey, "memory_index", {});
    emitContext(host, hostEvent || "SessionStart", stripInternalMarkers(idx));
    return;
  }

  if (mode === "capture") {
    // Cursor stop with aborted/error: the turn was cancelled, do not
    // capture it as a durable statement. Still consume the stash.
    const status = String(payload.status || "").trim().toLowerCase();
    if (host === "cursor" && status && status !== "completed") {
      clearPendingPrompt(host, payload);
      emitJson({});
      return;
    }
    if (!apiKey) { emitJson({}); return; }
    const candidate = resolveCaptureCandidate(host, payload);
    const verdict = filterCaptureCandidate(candidate.text);
    if (!verdict.ok) {
      // Gate rejected: consume the stash so it cannot leak into a later turn.
      clearPendingPrompt(host, payload);
      emitJson({});
      return;
    }

    const state = loadState();
    const sid = sessionIdOf(payload);
    const sInfo = state.sessions[sid] || { count: 0, at: Date.now() };
    if (sInfo.count >= MAX_CAPTURES_PER_SESSION) {
      clearPendingPrompt(host, payload);
      emitJson({});
      return;
    }

    const hash = sha256(verdict.text);
    const now = Date.now();
    if (state.hashes[hash] && Number(state.hashes[hash]) > now - DEDUP_TTL_MS) {
      clearPendingPrompt(host, payload);
      emitJson({});
      return;
    }

    const workspaceRoots = Array.isArray(payload.workspace_roots)
      ? payload.workspace_roots.filter((v) => typeof v === "string").join(", ")
      : "";
    const sourceContext = {
      cwd: String(payload.cwd || workspaceRoots || process.cwd() || "").slice(0, 300),
      workspace: String(payload.workspace || payload.workspace_name || workspaceRoots || "").slice(0, 300),
      gitRepo: String(payload.git_repo || payload.gitRepo || payload.repo || "").slice(0, 300),
      client: host, sessionId: sid, captureSource: candidate.source,
    };
    const written = await callMcpTool(apiKey, "memory_write", {
      text: verdict.text,
      source: `hook:${host}`.slice(0, 60),
      context: sourceContext,
    });
    if (written) {
      state.hashes[hash] = now;
      state.sessions[sid] = { count: sInfo.count + 1, at: now };
      saveState(state);
      clearPendingPrompt(host, payload);
    }
    // On write failure the stash stays for the next Stop/SessionEnd.
    emitJson({});
  }
}

const isDirectRun = (() => {
  try {
    const arg1 = process.argv[1] || "";
    return arg1.endsWith("baize-hook.mjs") || arg1.endsWith("baize-hook.js")
      || arg1.endsWith("hook-core.js");
  } catch {
    return false;
  }
})();

if (isDirectRun) {
  main().catch(() => {
    // Fail silent, but still answer hosts that require JSON on stdout.
    try { CURRENT_HOST = parseArg("--host=", "generic"); emitJson({}); } catch {}
  });
}
