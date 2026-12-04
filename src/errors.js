class ApiError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

const badRequest = (message) => new ApiError(400, 'VALIDATION_ERROR', message);
const notFound = (code) => new ApiError(404, 'NOT_FOUND', `Link '${code}' not found`);
const conflict = (message) => new ApiError(409, 'ALIAS_TAKEN', message);

function sendError(res, status, code, message) {
  res.status(status).json({ error: { code, message } });
}

function notFoundHandler(req, res) {
  sendError(res, 404, 'NOT_FOUND', `Route ${req.method} ${req.path} not found`);
}

function errorHandler(err, req, res, next) {
  if (err instanceof ApiError) {
    return sendError(res, err.status, err.code, err.message);
  }
  if (err.type && err.type.startsWith('entity.')) {
    return sendError(res, 400, 'INVALID_JSON', 'Request body is not valid JSON');
  }
  console.error(err);
  sendError(res, 500, 'INTERNAL_ERROR', 'Internal server error');
}

module.exports = { ApiError, badRequest, notFound, conflict, notFoundHandler, errorHandler };