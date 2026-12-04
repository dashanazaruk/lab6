const express = require('express');
const db = require('../db');
const { notFound } = require('../errors');
const { CODE_RE } = require('../validation');
const router = express.Router();

router.get('/:code', async (req, res) => {
  const { code } = req.params;

  if (!CODE_RE.test(code)) throw notFound(code);

  const row = await db.oneOrNone(
    'UPDATE links SET clicks = clicks + 1 WHERE code = $1 RETURNING url',
    [code]
  );
  if (!row) throw notFound(code);

  res.redirect(302, row.url);
});

module.exports = router;