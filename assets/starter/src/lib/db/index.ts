import "server-only";
import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import { defaultLocale } from "@/i18n/config";
import { DB_FILE, inData } from "@/lib/data-dir";
import { seed } from "./seed";

/*
  One SQLite file (data/site.db), opened once per server process and created with sample content on the first start.
  Localised text columns are JSON: {"en":"…","fr":"…"}. Read them with tr(json, locale).
  Rows with sample = 1 hold indicative data the company must confirm (shown with a small notice).
*/

const g = globalThis as unknown as { __sitedb?: DatabaseSync };

function open() {
  fs.mkdirSync(inData(), { recursive: true });
  const db = new DatabaseSync(DB_FILE);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    PRAGMA busy_timeout = 3000;

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      family TEXT NOT NULL,          -- key of FAMILIES (src/site/business.ts)
      name TEXT NOT NULL,            -- model code or short name (not translated)
      title TEXT NOT NULL,           -- i18n JSON
      summary TEXT NOT NULL,         -- i18n JSON
      figure REAL, figure2 REAL,     -- the key figure and its companion (FIGURE)
      facets TEXT NOT NULL DEFAULT '{}',   -- {facetKey: value} (FACETS)
      specs TEXT NOT NULL DEFAULT '{}',    -- {specKey: text} (SPECS)
      images TEXT NOT NULL DEFAULT '[]',   -- JSON array of /photos/... names (without -800/.webp)
      datasheet TEXT,                      -- /downloads/xxx.pdf
      sample INTEGER NOT NULL DEFAULT 1,
      published INTEGER NOT NULL DEFAULT 1,
      sort INTEGER NOT NULL DEFAULT 0,
      updated_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,          -- i18n JSON
      sector TEXT NOT NULL,         -- slug of SECTORS
      city TEXT NOT NULL,
      client TEXT,                  -- i18n JSON or null when confidential
      need TEXT NOT NULL,           -- i18n JSON
      solution TEXT NOT NULL,       -- i18n JSON
      figure REAL,
      photos TEXT NOT NULL DEFAULT '[]',
      date TEXT,                    -- YYYY-MM
      sample INTEGER NOT NULL DEFAULT 0,
      published INTEGER NOT NULL DEFAULT 1,
      updated_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS posts (
      id INTEGER PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      category TEXT NOT NULL,       -- advice | guides | news
      title TEXT NOT NULL,          -- i18n JSON
      excerpt TEXT NOT NULL,        -- i18n JSON
      body TEXT NOT NULL,           -- i18n JSON (markdown)
      cover TEXT,
      date TEXT NOT NULL,           -- YYYY-MM-DD
      sample INTEGER NOT NULL DEFAULT 1,
      published INTEGER NOT NULL DEFAULT 1,
      updated_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS leads (
      id INTEGER PRIMARY KEY,
      kind TEXT NOT NULL,           -- quote | callback | contact | support | newsletter
      status TEXT NOT NULL DEFAULT 'new',  -- new | contacted | quoted | won | lost
      name TEXT, company TEXT, email TEXT, phone TEXT, city TEXT, sector TEXT,
      figure TEXT, usage TEXT, deadline TEXT, product_slug TEXT, message TEXT,
      attachment TEXT,              -- stored file path under data/uploads
      locale TEXT, source TEXT,     -- page path
      assignee TEXT,                -- staff user name
      notes TEXT NOT NULL DEFAULT '',
      version INTEGER NOT NULL DEFAULT 1,   -- optimistic concurrency
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS lead_events (
      id INTEGER PRIMARY KEY,
      lead_id INTEGER NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
      actor TEXT NOT NULL,
      action TEXT NOT NULL,         -- created | status | assign | note
      detail TEXT,
      ts INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS staff (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      pass_hash TEXT NOT NULL,      -- scrypt: salt:hash (hex)
      role TEXT NOT NULL DEFAULT 'staff'  -- admin | staff
    );

    CREATE TABLE IF NOT EXISTS events_log (   -- analytics: page views and conversions
      id INTEGER PRIMARY KEY, kind TEXT NOT NULL, path TEXT, detail TEXT, ts INTEGER NOT NULL
    );
  `);
  const count = (db.prepare("SELECT COUNT(*) AS n FROM products").get() as { n: number }).n;
  if (count === 0) seed(db);
  return db;
}

export function db(): DatabaseSync {
  if (!g.__sitedb) g.__sitedb = open();
  return g.__sitedb;
}

export function tr(json: string | null | undefined, locale: string): string {
  if (!json) return "";
  try {
    const o = JSON.parse(json) as Record<string, string>;
    return o[locale] || o[defaultLocale] || Object.values(o).find(Boolean) || "";
  } catch {
    return json;
  }
}

export const LEAD_STATUSES = ["new", "contacted", "quoted", "won", "lost"] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];
