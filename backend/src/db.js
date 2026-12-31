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
      (3, 'Trucker', 'trucker'),
      (NULL, 'Deportiva', 'deportiva'),
      (NULL, 'Cachucha clasica', 'cachucha-clasica'),
      (NULL, 'Bucket Hat', 'bucket-hat')`);

    db.run(`INSERT OR IGNORE INTO caps (id, category_id, name, brand, price, stock, color, description) VALUES
      (1, 1, 'NY Classic 9FIFTY', 'New Era', 145000, 12, 'Negro', 'Visera plana estructurada'),
      (2, 2, 'Washed Cotton Cap', 'UrbanFit', 75000, 20, 'Beige', 'Ajuste relajado de algodon'),
      (3, 3, 'Trucker Street', 'UrbanFit', 85000, 15, 'Gris', 'Gorra estilo trucker'),
      (4, 4, 'Sport Performance', 'SportMax', 110000, 18, 'Negro', 'Gorra deportiva'),
      (5, 5, 'Cachucha Clasica', 'UrbanFit', 65000, 25, 'Azul', 'Cachucha de uso diario'),
      (6, 6, 'Bucket Hat Beige', 'UrbanFit', 90000, 10, 'Beige', 'Sombrero estilo pescador'),
      (7, 1, 'NY Street Black', 'New Era', 135000, 12, 'Negro', 'Gorra urbana'),
      (8, 4, 'Sport Running', 'SportMax', 95000, 14, 'Azul', 'Gorra ligera deportiva'),
      (9, 4, 'Sport Performance Pro', 'SportMax', 110000, 18, 'Negro', 'Gorra deportiva ligera para entrenamiento'),
      (10, 5, 'Cachucha Urban Classic', 'UrbanFit', 65000, 25, 'Azul', 'Cachucha clasica ajustable para uso diario'),
      (11, 6, 'Bucket Hat Beige', 'UrbanFit', 90000, 10, 'Beige', 'Sombrero estilo pescador para uso casual')`);
  });

  return db;
}

module.exports = { createDb };


