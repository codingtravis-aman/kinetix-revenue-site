export const SNAPSHOT_KEY_PREFIX = "snapshot:";
const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

export class SnapshotExistsError extends Error {
  constructor(month) {
    super(`Snapshot for ${month} already exists and cannot be overwritten.`);
    this.name = "SnapshotExistsError";
    this.code = "SNAPSHOT_EXISTS";
    this.status = 409;
    this.month = month;
  }
}

export class StoreConfigError extends Error {
  constructor(message) {
    super(message);
    this.name = "StoreConfigError";
    this.status = 503;
  }
}

export function snapshotKeyForMonth(month) {
  if (typeof month !== "string" || !MONTH_PATTERN.test(month)) {
    throw new Error(`Invalid snapshot month "${month}". Expected YYYY-MM.`);
  }
  return `${SNAPSHOT_KEY_PREFIX}${month}`;
}

export class MemorySnapshotStore {
  #snapshots = new Map();

  constructor(initialSnapshots = []) {
    const entries = Array.isArray(initialSnapshots)
      ? initialSnapshots
      : Object.values(initialSnapshots || {});
    for (const snap of entries) {
      if (snap && MONTH_PATTERN.test(snap.month)) {
        this.#snapshots.set(snap.month, structuredClone(snap));
      }
    }
  }

  async hasSnapshot(month) {
    snapshotKeyForMonth(month);
    return this.#snapshots.has(month);
  }

  async getSnapshot(month) {
    snapshotKeyForMonth(month);
    const found = this.#snapshots.get(month);
    return found ? structuredClone(found) : null;
  }

  async saveSnapshot(snapshot) {
    const month = snapshot?.month;
    snapshotKeyForMonth(month);
    if (this.#snapshots.has(month)) {
      throw new SnapshotExistsError(month);
    }
    const copy = structuredClone(snapshot);
    this.#snapshots.set(month, copy);
    return structuredClone(copy);
  }

  async listMonths() {
    return Array.from(this.#snapshots.keys()).sort((a, b) => (a < b ? 1 : a > b ? -1 : 0));
  }
}

const kvSaveLocks = new WeakMap();

async function withKvMonthLock(kvNamespace, month, fn) {
  let monthLocks = kvSaveLocks.get(kvNamespace);
  if (!monthLocks) {
    monthLocks = new Map();
    kvSaveLocks.set(kvNamespace, monthLocks);
  }

  const prev = monthLocks.get(month) ?? Promise.resolve();
  let releaseCurrent;
  const current = new Promise((resolve) => {
    releaseCurrent = resolve;
  });
  const tail = prev.then(() => current);
  monthLocks.set(month, tail);

  await prev;
  try {
    return await fn();
  } finally {
    releaseCurrent();
    if (monthLocks.get(month) === tail) {
      monthLocks.delete(month);
    }
  }
}

export class KvSnapshotStore {
  #kv;

  constructor(kvNamespace) {
    if (
      !kvNamespace ||
      typeof kvNamespace.get !== "function" ||
      typeof kvNamespace.put !== "function" ||
      typeof kvNamespace.list !== "function"
    ) {
      throw new StoreConfigError("RANK_TRACKER_KV binding is invalid or missing get/put/list.");
    }
    this.#kv = kvNamespace;
  }

  async hasSnapshot(month) {
    const key = snapshotKeyForMonth(month);
    const existing = await this.#kv.get(key, "text");
    return existing !== null && existing !== undefined;
  }

  async getSnapshot(month) {
    const key = snapshotKeyForMonth(month);
    const raw = await this.#kv.get(key, "json");
    if (raw === null || raw === undefined) {
      return null;
    }
    return typeof raw === "string" ? JSON.parse(raw) : raw;
  }

  async saveSnapshot(snapshot) {
    const month = snapshot?.month;
    const key = snapshotKeyForMonth(month);
    return withKvMonthLock(this.#kv, month, async () => {
      if (await this.hasSnapshot(month)) {
        throw new SnapshotExistsError(month);
      }
      const serialized = JSON.stringify(snapshot);
      await this.#kv.put(key, serialized);
      return JSON.parse(serialized);
    });
  }

  async listMonths() {
    const months = new Set();
    let cursor;

    do {
      const page = await this.#kv.list({
        prefix: SNAPSHOT_KEY_PREFIX,
        ...(cursor ? { cursor } : {}),
      });
      const keys = Array.isArray(page?.keys) ? page.keys : [];
      for (const entry of keys) {
        const name = String(entry?.name || "");
        if (name.startsWith(SNAPSHOT_KEY_PREFIX)) {
          const month = name.slice(SNAPSHOT_KEY_PREFIX.length);
          if (MONTH_PATTERN.test(month)) {
            months.add(month);
          }
        }
      }
      cursor = page?.list_complete === true ? undefined : page?.cursor || undefined;
    } while (cursor);

    return Array.from(months).sort((a, b) => (a < b ? 1 : a > b ? -1 : 0));
  }
}

export function createSnapshotStore(env) {
  if (env?.RANK_TRACKER_STORE) {
    return env.RANK_TRACKER_STORE;
  }
  if (env?.RANK_TRACKER_KV) {
    return new KvSnapshotStore(env.RANK_TRACKER_KV);
  }
  throw new StoreConfigError(
    "Snapshot storage is not configured. Bind a Cloudflare KV namespace to RANK_TRACKER_KV.",
  );
}
