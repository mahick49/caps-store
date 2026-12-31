const sqlite3 = require('sqlite3').verbose();
const path = require('path');

function createDb(dbPath = process.env.DB_PATH || path.join(__dirname, '..', 'caps.db')) {
  const db = new sqlite3.Database(dbPath);
  db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      slug TEXT NOT NULL UNIQUE
    )`);
    db.run(`CREATE TABLE IF NOT EXISTS caps (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      brand TEXT NOT NULL,
      price REAL NOT NULL CHECK(price >= 0),
      stock INTEGER NOT NULL DEFAULT 0 CHECK(stock >= 0),
      color TEXT NOT NULL,
      description TEXT DEFAULT '',
      FOREIGN KEY (category_id) REFERENCES categories(id)
    )`);
    db.run(`INSERT OR IGNORE INTO categories (id, name, slug) VALUES
      (1, 'Snapback', 'snapback'),
      (2, 'Dad Hat', 'dad-hat'),
      (3, 'Trucker', 'trucker')`);
    db.run(`INSERT OR IGNORE INTO caps (id, category_id, name, brand, price, stock, color, description) VALUES
      (1, 1, 'NY Classic 9FIFTY', 'New Era', 145000, 12, 'Negro', 'Visera plana estructurada'),
      (2, 2, 'Washed Cotton Cap', 'UrbanFit', 75000, 20, 'Beige', 'Ajuste relajado de algodÃ³n')`);
  });
  return db;
}

module.exports = { createDb };
