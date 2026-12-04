require('dotenv').config();

const express = require('express');
const db = require('./db');

const app = express();
app.use(express.json());

app.get('/health', async (req, res) => {
  try {
    await db.one('SELECT 1');
    res.json({ status: 'ok', database: 'up' });
  } catch {
    res.status(503).json({
      error: { code: 'DB_UNAVAILABLE', message: 'Database is not available' },
    });
  }
});

const port = Number(process.env.NODE_DOCKER_PORT) || 8080;
app.listen(port, () => {
  console.log(`Server: http://localhost:${port}`);
});