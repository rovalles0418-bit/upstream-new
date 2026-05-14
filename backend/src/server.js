const express = require('express');
const cors = require('cors');
const { config } = require('./config');
const logger = require('./utils/logger');
const apiRoutes = require('./routes');
const { notFound } = require('./middleware/notFound');
const { errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(
  cors({
    origin: config.corsOrigin,
    credentials: true,
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
  res.json({
    message: 'upstream-new API',
    docs: `${req.protocol}://${req.get('host')}/api`,
  });
});

app.use('/api', apiRoutes);

app.use(notFound);
app.use(errorHandler);

const server = app.listen(config.port, () => {
  logger.info(`Server listening on http://localhost:${config.port}`, {
    nodeEnv: config.nodeEnv,
    corsOrigin: config.corsOrigin,
  });
});

function shutdown(signal) {
  logger.info(`${signal} received, closing server`);
  server.close(() => {
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

module.exports = app;
