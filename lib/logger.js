// Structured JSONL request/error logger for SIYAM API.
// Set LOG_DIR to a persistent mounted directory in production.
const fs = require('fs');
const path = require('path');

const logDir = process.env.LOG_DIR || path.join(process.cwd(), 'logs');
const logFile = path.join(logDir, 'api.log');
let ready = false;

function write(level, event, details = {}) {
  const entry = {
    time: new Date().toISOString(),
    level,
    event,
    ...details,
  };
  try {
    if (!ready) {
      fs.mkdirSync(logDir, { recursive: true });
      ready = true;
    }
    fs.appendFile(logFile, JSON.stringify(entry) + '\n', () => {});
  } catch (error) {
    // Logging must never interrupt API responses.
    console.error('[SIYAM API logger]', error.message);
  }
}

function requestLogger(req, res, next) {
  const started = Date.now();
  res.on('finish', () => {
    write(res.statusCode >= 500 ? 'error' : res.statusCode >= 400 ? 'warn' : 'info', 'http_request', {
      method: req.method,
      path: req.path,
      status: res.statusCode,
      duration_ms: Date.now() - started,
      ip: req.ip,
    });
  });
  next();
}

function logError(error, context = {}) {
  write('error', 'application_error', {
    message: String(error?.message || error || 'Unknown error').slice(0, 1000),
    ...context,
  });
}

module.exports = { requestLogger, logError, logFile };
