function info(message, meta) {
  const line = meta ? `${message} ${JSON.stringify(meta)}` : message;
  // eslint-disable-next-line no-console
  console.log(`[${new Date().toISOString()}] INFO  ${line}`);
}

function warn(message, meta) {
  const line = meta ? `${message} ${JSON.stringify(meta)}` : message;
  // eslint-disable-next-line no-console
  console.warn(`[${new Date().toISOString()}] WARN  ${line}`);
}

function error(message, err) {
  // eslint-disable-next-line no-console
  console.error(`[${new Date().toISOString()}] ERROR ${message}`, err || '');
}

module.exports = { info, warn, error };
