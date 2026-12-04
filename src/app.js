require('dotenv').config();

const redirectRouter = require('./routes/redirect');
const linksRouter = require('./routes/links');
const express = require('express');
const db = require('./db');
const { notFoundHandler, errorHandler } = require('./errors');
const fs = require('fs');
const path = require('path');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yaml');
const app = express();
const spec = YAML.parse(
  fs.readFileSync(path.join(__dirname, '..', 'openapi.yaml'), 'utf8')
);

app.use(express.json());
app.use('/docs', swaggerUi.serve, swaggerUi.setup(spec));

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
app.use('/api/links', linksRouter);
app.use('/', redirectRouter); 
app.use(notFoundHandler);
app.use(errorHandler);

const port = Number(process.env.NODE_DOCKER_PORT) || 8080;
app.listen(port, () => {
  console.log(`Server: http://localhost:${port}`);
  console.log(`Docs:   http://localhost:${port}/docs`);
});