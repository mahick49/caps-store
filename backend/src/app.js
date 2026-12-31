const express = require('express');
const cors = require('cors');
const { createDb } = require('./db');

function createApp(dbPath) {
  const app = express();
  const db = createDb(dbPath);

  app.use(cors());
  app.use(express.json());

  const run = (sql, params = []) =>
    new Promise((resolve, reject) => {
      db.run(sql, params, function (err) {
        if (err) reject(err);
        else resolve(this);
      });
    });

  const get = (sql, params = []) =>
    new Promise((resolve, reject) => {
      db.get(sql, params, (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });

  const all = (sql, params = []) =>
    new Promise((resolve, reject) => {
      db.all(sql, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });

  app.get('/api/categories', async (req, res) => {
    try {
      res.status(200).json(await all('SELECT * FROM categories ORDER BY name'));
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  });

  app.get('/api/caps', async (req, res) => {
    try {
      const { categoryId, q } = req.query;
      let sql = `SELECT c.*, cat.name AS category_name
                 FROM caps c JOIN categories cat ON c.category_id = cat.id WHERE 1=1`;
      const params = [];
      if (categoryId) { sql += ' AND c.category_id = ?'; params.push(categoryId); }
      if (q) { sql += ' AND (c.name LIKE ? OR c.brand LIKE ?)'; params.push(`%${q}%`, `%${q}%`); }
      sql += ' ORDER BY c.id DESC';
      res.status(200).json(await all(sql, params));
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  });

  app.get('/api/caps/:id', async (req, res) => {
    try {
      const row = await get(
        `SELECT c.*, cat.name AS category_name FROM caps c
         JOIN categories cat ON c.category_id = cat.id WHERE c.id = ?`,
        [req.params.id]
      );
      if (!row) return res.status(404).json({ error: 'Gorra no encontrada' });
      res.status(200).json(row);
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  });

  app.post('/api/caps', async (req, res) => {
    const { category_id, name, brand, price, stock, color, description = '' } = req.body;
    if (!category_id || !name || !brand || !color || Number(price) < 0 || Number(stock) < 0 || Number.isNaN(Number(price))) {
      return res.status(400).json({ error: 'Datos inválidos' });
    }
    try {
      const cat = await get('SELECT id FROM categories WHERE id = ?', [category_id]);
      if (!cat) return res.status(400).json({ error: 'Categoría no existe' });
      const info = await run(
        `INSERT INTO caps (category_id, name, brand, price, stock, color, description)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [category_id, name.trim(), brand.trim(), Number(price), Number(stock), color.trim(), description]
      );
      const created = await get('SELECT * FROM caps WHERE id = ?', [info.lastID]);
      res.status(201).json(created);
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  });

  app.put('/api/caps/:id', async (req, res) => {
    const { category_id, name, brand, price, stock, color, description = '' } = req.body;
    const existing = await get('SELECT * FROM caps WHERE id = ?', [req.params.id]);
    if (!existing) return res.status(404).json({ error: 'Gorra no encontrada' });
    if (Number(price) < 0 || Number(stock) < 0) {
      return res.status(400).json({ error: 'Precio o stock inválido' });
    }
    try {
      await run(
        `UPDATE caps SET category_id=?, name=?, brand=?, price=?, stock=?, color=?, description=?
         WHERE id=?`,
        [
          category_id ?? existing.category_id,
          (name ?? existing.name).trim(),
          (brand ?? existing.brand).trim(),
          Number(price ?? existing.price),
          Number(stock ?? existing.stock),
          (color ?? existing.color).trim(),
          description,
          req.params.id,
        ]
      );
      res.status(200).json(await get('SELECT * FROM caps WHERE id = ?', [req.params.id]));
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  });

  app.delete('/api/caps/:id', async (req, res) => {
    try {
      const info = await run('DELETE FROM caps WHERE id = ?', [req.params.id]);
      if (info.changes === 0) return res.status(404).json({ error: 'Gorra no encontrada' });
      res.status(200).json({ deleted: true, id: Number(req.params.id) });
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  });

  return app;
}

module.exports = { createApp };
