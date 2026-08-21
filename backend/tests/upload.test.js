const request = require('supertest');
const path = require('path');
const { Readable } = require('stream');

// Load app without calling listen
const express = require('express');
const cors = require('cors');
const uploadRoutes = require('../routes/upload');

const app = express();
app.use(cors());
app.use(express.json());
app.use('/api/upload', uploadRoutes);

describe('POST /api/upload', () => {
  it('returns tasks array for valid CSV', async () => {
    const csv = 'id,name,startDate,endDate\n1,Task A,2026-01-01,2026-01-10\n';
    const res = await request(app)
      .post('/api/upload')
      .attach('file', Buffer.from(csv), { filename: 'test.csv', contentType: 'text/csv' });
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('tasks');
    expect(Array.isArray(res.body.tasks)).toBe(true);
    expect(res.body.tasks[0]).toMatchObject({ id: '1', name: 'Task A' });
  });

  it('returns 400 when no file is uploaded', async () => {
    const res = await request(app).post('/api/upload');
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('returns tasks array (possibly empty) for malformed CSV', async () => {
    const csv = 'not,valid\n,,\n';
    const res = await request(app)
      .post('/api/upload')
      .attach('file', Buffer.from(csv), { filename: 'bad.csv', contentType: 'text/csv' });
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.tasks)).toBe(true);
  });
});