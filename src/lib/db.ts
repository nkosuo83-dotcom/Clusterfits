import Database from "better-sqlite3";
import path from "node:path";
import fs from "node:fs";

const dbDirectory = path.join(process.cwd(), "data");
fs.mkdirSync(dbDirectory, { recursive: true });
const db = new Database(path.join(dbDirectory, "cluster-fits.sqlite"));
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    category TEXT NOT NULL DEFAULT '',
    specifications TEXT NOT NULL DEFAULT '',
    material TEXT NOT NULL DEFAULT '',
    tags TEXT NOT NULL DEFAULT '[]',
    price REAL NOT NULL,
    sale_price REAL,
    sizes TEXT NOT NULL DEFAULT '[]',
    colours TEXT NOT NULL DEFAULT '[]',
    variants TEXT NOT NULL DEFAULT '{}',
    images TEXT NOT NULL DEFAULT '[]',
    variant_images TEXT NOT NULL DEFAULT '{}',
    status TEXT NOT NULL DEFAULT 'draft',
    is_new INTEGER NOT NULL DEFAULT 0,
    is_featured INTEGER NOT NULL DEFAULT 0,
    is_trending INTEGER NOT NULL DEFAULT 0,
    is_sale INTEGER NOT NULL DEFAULT 0,
    supplier_name TEXT NOT NULL DEFAULT '',
    supplier_cost REAL,
    supplier_notes TEXT NOT NULL DEFAULT '',
    low_stock_threshold INTEGER NOT NULL DEFAULT 5,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    customer_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    whatsapp TEXT,
    email TEXT,
    region TEXT,
    city TEXT,
    delivery_location TEXT,
    address TEXT,
    instructions TEXT,
    notes TEXT,
    items TEXT NOT NULL,
    subtotal REAL NOT NULL,
    delivery_fee REAL NOT NULL DEFAULT 0,
    total REAL NOT NULL,
    status TEXT NOT NULL DEFAULT 'Pending',
    stock_reserved INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS order_status_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id TEXT NOT NULL,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(order_id) REFERENCES orders(id) ON DELETE CASCADE
  );
  CREATE TABLE IF NOT EXISTS store_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS admin_login_attempts (
    ip_hash TEXT PRIMARY KEY,
    attempts INTEGER NOT NULL DEFAULT 0,
    window_started_at INTEGER NOT NULL,
    locked_until INTEGER NOT NULL DEFAULT 0
  );
`);

const productColumns = db.prepare("PRAGMA table_info(products)").all() as Array<{ name: string }>;
if (!productColumns.some((column) => column.name === "variant_images")) {
  db.exec("ALTER TABLE products ADD COLUMN variant_images TEXT NOT NULL DEFAULT '{}'");
}

const orderColumns = db.prepare("PRAGMA table_info(orders)").all() as Array<{ name: string }>;
if (!orderColumns.some((column) => column.name === "stock_reserved")) {
  db.exec("ALTER TABLE orders ADD COLUMN stock_reserved INTEGER NOT NULL DEFAULT 0");
}

export default db;
