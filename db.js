// db.js
import sqlite3 from "sqlite3";

sqlite3.verbose();
export const db = new sqlite3.Database("./mdxxpro.db");

export function initDb() {
  db.serialize(() => {
    // Users table
    db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE,
        password TEXT,
        role TEXT,
        balance REAL,
        verified INTEGER,
        code TEXT
      )
    `);

    // Activity logs
    db.run(`
      CREATE TABLE IF NOT EXISTS logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        userId INTEGER,
        email TEXT,
        action TEXT,
        ts DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Market ticks
    db.run(`
      CREATE TABLE IF NOT EXISTS ticks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        symbol TEXT,
        price REAL,
        ts INTEGER
      )
    `);

    // Admin overrides
    db.run(`
      CREATE TABLE IF NOT EXISTS overrides (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        symbol TEXT,
        price REAL,
        ts INTEGER
      )
    `);

    console.log("✅ Database initialized");
  });
}
