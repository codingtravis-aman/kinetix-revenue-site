import fs from "node:fs/promises";
import path from "node:path";
import { SnapshotExistsError, snapshotKeyForMonth } from "../../functions/_lib/rank-tracker/store.js";

const SNAPSHOT_FILE_PATTERN = /^snapshot-(\d{4}-(?:0[1-9]|1[0-2]))\.json$/;

export class FileSnapshotStore {
  #baseDir;

  constructor(baseDir) {
    if (typeof baseDir !== "string" || baseDir.trim() === "") {
      throw new Error("FileSnapshotStore requires a non-empty directory path.");
    }
    this.#baseDir = path.resolve(baseDir);
  }

  get baseDir() {
    return this.#baseDir;
  }

  #filePathForMonth(month) {
    // Validate month via shared snapshotKeyForMonth (`snapshot:<YYYY-MM>`),
    // while using a cross-platform filename (`snapshot-<YYYY-MM>.json`) safe on Windows NTFS.
    snapshotKeyForMonth(month);
    return path.join(this.#baseDir, `snapshot-${month}.json`);
  }

  async hasSnapshot(month) {
    const filePath = this.#filePathForMonth(month);
    try {
      await fs.access(filePath);
      return true;
    } catch (err) {
      if (err && err.code === "ENOENT") {
        return false;
      }
      throw err;
    }
  }

  async getSnapshot(month) {
    const filePath = this.#filePathForMonth(month);
    try {
      const raw = await fs.readFile(filePath, "utf8");
      return JSON.parse(raw);
    } catch (err) {
      if (err && err.code === "ENOENT") {
        return null;
      }
      throw err;
    }
  }

  async saveSnapshot(snapshot) {
    const month = snapshot?.month;
    const filePath = this.#filePathForMonth(month);
    await fs.mkdir(this.#baseDir, { recursive: true });
    const serialized = JSON.stringify(snapshot, null, 2);

    try {
      await fs.writeFile(filePath, serialized, { encoding: "utf8", flag: "wx" });
    } catch (err) {
      if (err && err.code === "EEXIST") {
        throw new SnapshotExistsError(month);
      }
      throw err;
    }

    return JSON.parse(serialized);
  }

  async listMonths() {
    let entries;
    try {
      entries = await fs.readdir(this.#baseDir, { withFileTypes: true });
    } catch (err) {
      if (err && err.code === "ENOENT") {
        return [];
      }
      throw err;
    }

    const months = new Set();
    for (const entry of entries) {
      if (!entry.isFile()) continue;
      const match = entry.name.match(SNAPSHOT_FILE_PATTERN);
      if (match) {
        months.add(match[1]);
      }
    }

    return Array.from(months).sort((a, b) => (a < b ? 1 : a > b ? -1 : 0));
  }
}
