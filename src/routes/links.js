const express = require('express');
const db = require('../db');
const { generateCode } = require('../codes');
const { badRequest, notFound, conflict } = require('../errors');
const { CODE_RE, validateCreate, validateUpdate } = require('../validation');
const router = express.Router();
const BASE_URL = process.env.BASE_URL || 'http://localhost:8080';
const MAX_ATTEMPTS = 5;

function toLink(row) {
  return {
    code: row.code,
    url: row.url,
    shortUrl: `${BASE_URL}/${row.code}`,
    clicks: row.clicks,
    createdAt: row.created_at,
  };
}

const isUniqueViolation = (err) => err.code === '23505';

function insertLink(code, url) {
  return db.one(
    'INSERT INTO links (code, url) VALUES ($1, $2) RETURNING *',
    [code, url]
  );
}

router.param('code', (req, res, next, code) => {
  if (!CODE_RE.test(code)) {
    return next(badRequest("Path parameter 'code' has invalid format"));
  }
  next();
});

router.post('/', async (req, res) => {
  const { url, alias } = validateCreate(req.body);
  let row;

  if (alias) {
    try {
      row = await insertLink(alias, url);
    } catch (err) {
      if (isUniqueViolation(err)) throw conflict(`Alias '${alias}' is already taken`);
      throw err;
    }
  } else {
    for (let i = 0; i < MAX_ATTEMPTS && !row; i++) {
      try {
        row = await insertLink(generateCode(), url);
      } catch (err) {
        if (!isUniqueViolation(err)) throw err;
      }
    }
    if (!row) throw new Error('Could not generate a unique code');
  }

  res.status(201).location(`/api/links/${row.code}`).json(toLink(row));
});

router.get('/', async (req, res) => {
  const rows = await db.any('SELECT * FROM links ORDER BY created_at DESC, id DESC');
  res.json(rows.map(toLink));
});

router.get('/:code', async (req, res) => {
  const row = await db.oneOrNone('SELECT * FROM links WHERE code = $1', [req.params.code]);
  if (!row) throw notFound(req.params.code);
  res.json(toLink(row));
});

router.patch('/:code', async (req, res) => {
  const { url } = validateUpdate(req.body);
  const row = await db.oneOrNone(
    'UPDATE links SET url = $2 WHERE code = $1 RETURNING *',
    [req.params.code, url]
  );
  if (!row) throw notFound(req.params.code);
  res.json(toLink(row));
});

router.delete('/:code', async (req, res) => {
  const result = await db.result('DELETE FROM links WHERE code = $1', [req.params.code]);
  if (result.rowCount === 0) throw notFound(req.params.code);
  res.status(204).end();
});

module.exports = router;