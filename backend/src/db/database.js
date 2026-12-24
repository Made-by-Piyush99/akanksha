import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { env } from '../config/env.js';

/**
 * Database Abstraction Layer
 * --------------------------
 * Currently backed by Node.js built-in SQLite (`node:sqlite` DatabaseSync)
 * for zero-dependency local development on Windows/Linux/macOS.
 *
 * All queries are exposed as async methods (`query`, `get`, `run`, `transaction`)
 * so that migrating to PostgreSQL (`pg` Pool) later only requires swapping
 * this adapter file and replacing `?` placeholders with `$1, $2, ...`.
 */
class SQLiteAdapter {
  constructor(dbPath) {
    this.dbPath = dbPath;
    this.client = null;
  }

  connect() {
    if (this.client) return this.client;
    const dir = path.dirname(this.dbPath);
    fs.mkdirSync(dir, { recursive: true });

    this.client = new DatabaseSync(this.dbPath);
    this.client.exec('PRAGMA journal_mode = WAL;');
    this.client.exec('PRAGMA foreign_keys = ON;');
    this.client.exec('PRAGMA busy_timeout = 5000;');
    return this.client;
  }

  async exec(sql) {
    const db = this.connect();
    db.exec(sql);
  }

  async query(sql, params = []) {
    const db = this.connect();
    const stmt = db.prepare(sql);
    return stmt.all(...params);
  }

  async get(sql, params = []) {
    const db = this.connect();
    const stmt = db.prepare(sql);
    return stmt.get(...params) || null;
  }

  async run(sql, params = []) {
    const db = this.connect();
    const stmt = db.prepare(sql);
    const result = stmt.run(...params);
    return {
      changes: Number(result.changes || 0),
      lastInsertRowid: Number(result.lastInsertRowid || 0),
    };
  }

  async transaction(fn) {
    const db = this.connect();
    db.exec('BEGIN IMMEDIATE;');
    try {
      const result = await fn(this);
      db.exec('COMMIT;');
      return result;
    } catch (error) {
      db.exec('ROLLBACK;');
      throw error;
    }
  }

  close() {
    if (this.client) {
      this.client.close();
      this.client = null;
    }
  }
}

export const db = new SQLiteAdapter(env.dbPath);
