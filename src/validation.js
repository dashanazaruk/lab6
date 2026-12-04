const { badRequest, conflict } = require('./errors');

const CODE_RE = /^[A-Za-z0-9_-]{3,32}$/;
const MAX_URL_LENGTH = 2048;
const RESERVED = ['api', 'docs', 'health'];

function requireObject(body, allowed) {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    throw badRequest('Request body must be a JSON object (Content-Type: application/json)');
  }
  for (const key of Object.keys(body)) {
    if (!allowed.includes(key)) {
      throw badRequest(`Unknown field '${key}'`);
    }
  }
}

function validateUrl(url) {
  if (typeof url !== 'string' || url.trim() === '') {
    throw badRequest("Field 'url' is required and must be a string");
  }
  if (url.length > MAX_URL_LENGTH) {
    throw badRequest(`Field 'url' must be at most ${MAX_URL_LENGTH} characters`);
  }
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    throw badRequest("Field 'url' must be an absolute http(s) URL");
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw badRequest("Field 'url' must use http or https");
  }
  return url;
}

function validateAlias(alias) {
  if (typeof alias !== 'string' || !CODE_RE.test(alias)) {
    throw badRequest("Field 'alias' must be 3-32 characters: letters, digits, '_' or '-'");
  }
  if (RESERVED.includes(alias.toLowerCase())) {
    throw conflict(`Alias '${alias}' is reserved`);
  }
  return alias;
}

function validateCreate(body) {
  requireObject(body, ['url', 'alias']);
  return {
    url: validateUrl(body.url),
    alias: body.alias === undefined ? undefined : validateAlias(body.alias),
  };
}

function validateUpdate(body) {
  requireObject(body, ['url']);
  return { url: validateUrl(body.url) };
}

module.exports = { CODE_RE, validateCreate, validateUpdate };