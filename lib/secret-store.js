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
import { spawnSync } from "node:child_process";
import {
  createCipheriv, createDecipheriv, hkdfSync, randomBytes,
} from "node:crypto";
import {
  chmodSync, existsSync, mkdirSync, readFileSync, renameSync,
  unlinkSync, writeFileSync,
} from "node:fs";
import { homedir, hostname, platform, userInfo } from "node:os";
import { dirname, join } from "node:path";

const KEYCHAIN_SERVICE = "com.baizememory.api-key";
const KEYCHAIN_ACCOUNT = "baize-memory";
const CONFIG_AAD = "baize-memory-config:v1";

export function baizeConfigPath() {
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

// GB-11: keep the non-secret "selectedSpace" preference when the key
// record is rewritten (key rotation, env-key persistence, migration).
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
export function writeStoredApiKey(apiKey) {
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
export function readStoredApiKey() {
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
/** Return the storage kind recorded in the config file ("keychain" | "dpapi-current-user" | "aes-256-gcm-machine" | ""). */
export function readStoredApiKeyStorage() {
  const raw = readConfigRecord();
  return raw && typeof raw.storage === "string" ? raw.storage : "";
}

export function resolveBaizeApiKey() {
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

const SPACE_SLUG_RE = /^[a-z0-9][a-z0-9_-]{0,79}$/i;

/** Selected memory space slug persisted in the config file ("" = none). */
export function readSelectedSpace() {
  return preservedSelectedSpace(baizeConfigPath());
}

/**
 * Persist the selected memory space slug next to the key pointer.
 * Only the non-secret selectedSpace field changes; key storage fields
 * (storage / ciphertext / keychain pointer) are kept as-is. An empty
 * slug removes the preference.
 */
export function writeSelectedSpace(slug) {
  const s = String(slug || "").trim();
  if (s && !SPACE_SLUG_RE.test(s)) throw new Error("invalid space slug");
  const fp = baizeConfigPath();
  let raw = {};
  try { if (existsSync(fp)) raw = JSON.parse(readFileSync(fp, "utf8")) || {}; } catch { raw = {}; }
  if (typeof raw !== "object" || Array.isArray(raw)) raw = {};
  if (s) raw.selectedSpace = s; else delete raw.selectedSpace;
  raw.version = raw.version || 1;
  raw.updatedAt = new Date().toISOString();
  mkdirSync(dirname(fp), { recursive: true, mode: 0o700 });
  const tmp = `${fp}.tmp-space-${process.pid}`;
  writeFileSync(tmp, JSON.stringify(raw, null, 2) + "\n", { mode: 0o600 });
  renameSync(tmp, fp);
  try { chmodSync(fp, 0o600); } catch {}
  return s;
}
