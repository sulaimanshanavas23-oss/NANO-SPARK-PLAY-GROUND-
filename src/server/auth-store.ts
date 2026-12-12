import { promises as fs } from "node:fs";
import path from "node:path";

type ResetRecord = { email: string; exp: number };
type StoredState = {
  passwordHash?: string;
  resets?: Record<string, ResetRecord>;
};

const KV_URL =
  process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL ?? "";
const KV_TOKEN =
  process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN ?? "";
const hasRemoteStore = Boolean(KV_URL && KV_TOKEN);
const canUseFileStore = !process.env.VERCEL;
const STORE_FILE = path.join(process.cwd(), ".data", "nano-admin-auth.json");
const PASSWORD_KEY = "nano:auth:password-hash";

let writeQueue: Promise<unknown> = Promise.resolve();

function withLock<T>(task: () => Promise<T>): Promise<T> {
  const run = writeQueue.then(task, task);
  writeQueue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

async function kvCommand<T>(command: Array<string | number>): Promise<T | null> {
  try {
    const response = await fetch(KV_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${KV_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(command),
      cache: "no-store",
    });
    if (!response.ok) return null;
    const data = (await response.json()) as { result?: T };
    return data.result ?? null;
  } catch {
    return null;
  }
}

async function readState(): Promise<StoredState> {
  try {
    const raw = await fs.readFile(STORE_FILE, "utf8");
    return JSON.parse(raw) as StoredState;
  } catch {
    return {};
  }
}

async function writeState(state: StoredState): Promise<boolean> {
  try {
    await fs.mkdir(path.dirname(STORE_FILE), { recursive: true });
    await fs.writeFile(STORE_FILE, JSON.stringify(state, null, 2), {
      mode: 0o600,
    });
    return true;
  } catch {
    return false;
  }
}

export function resetStorageAvailable(): boolean {
  return hasRemoteStore || canUseFileStore;
}

export function describeResetStorage(): "remote" | "file" | "unavailable" {
  if (hasRemoteStore) return "remote";
  if (canUseFileStore) return "file";
  return "unavailable";
}

export async function getPasswordOverride(): Promise<string | null> {
  if (hasRemoteStore) {
    return kvCommand<string>(["GET", PASSWORD_KEY]);
  }
  if (!canUseFileStore) return null;
  const state = await readState();
  return state.passwordHash ?? null;
}

export async function setPasswordOverride(hash: string): Promise<boolean> {
  if (hasRemoteStore) {
    return withLock(async () => {
      const result = await kvCommand<string>(["SET", PASSWORD_KEY, hash]);
      return result === "OK";
    });
  }
  if (!canUseFileStore) return false;
  return withLock(async () => {
    const state = await readState();
    return writeState({ ...state, passwordHash: hash });
  });
}

export async function saveResetToken(
  tokenHash: string,
  email: string,
  ttlSeconds: number,
): Promise<boolean> {
  const record: ResetRecord = {
    email,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  if (hasRemoteStore) {
    return withLock(async () => {
      const result = await kvCommand<string>([
        "SET",
        `nano:auth:reset:${tokenHash}`,
        JSON.stringify(record),
        "EX",
        ttlSeconds,
      ]);
      return result === "OK";
    });
  }
  if (!canUseFileStore) return false;
  return withLock(async () => {
    const state = await readState();
    const resets = { ...(state.resets ?? {}), [tokenHash]: record };
    return writeState({ ...state, resets });
  });
}

export async function takeResetToken(
  tokenHash: string,
): Promise<ResetRecord | null> {
  if (hasRemoteStore) {
    const raw = await kvCommand<string>([
      "GETDEL",
      `nano:auth:reset:${tokenHash}`,
    ]);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as ResetRecord;
    } catch {
      return null;
    }
  }
  if (!canUseFileStore) return null;
  return withLock(async () => {
    const state = await readState();
    const record = state.resets?.[tokenHash];
    if (!record) return null;
    const resets = { ...(state.resets ?? {}) };
    delete resets[tokenHash];
    await writeState({ ...state, resets });
    return record;
  });
}
