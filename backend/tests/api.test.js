const request = require('supertest');
const { createApp } = require('../src/app');

describe('API Caps Store', () => {
  const app = createApp(':memory:');

  test('GET /api/caps devuelve 200 y lista inicial', async () => {
    const res = await request(app).get('/api/caps');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThanOrEqual(2);
  });

  test('POST /api/caps crea gorra con 201', async () => {
    const res = await request(app).post('/api/caps').send({
      category_id: 1, name: 'LA Dodgers Cap', brand: 'New Era', price: 130000, stock: 5, color: 'Azul'
    });
    expect(res.status).toBe(201);
    expect(res.body.name).toBe('LA Dodgers Cap');
  });

  test('POST /api/caps con precio negativo devuelve 400', async () => {
    const res = await request(app).post('/api/caps').send({
      category_id: 1, name: 'Mala', brand: 'X', price: -10, stock: 1, color: 'Rojo'
    });
    expect(res.status).toBe(400);
  });

  test('GET /api/caps/99999 devuelve 404', async () => {
    const res = await request(app).get('/api/caps/99999');
    expect(res.status).toBe(404);
  });
});
