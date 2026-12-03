const config = require('./config');
const logger = require('./logger');
const ExpressServer = require('./expressServer');

function launchServer() {
  try {
    const server = new ExpressServer(config.URL_PORT, config.OPENAPI_YAML);
    server.launch();
  } catch (error) {
    logger.error('Express server failed to start', { message: error.message });
    process.exitCode = 1;
  }
}

launchServer();
