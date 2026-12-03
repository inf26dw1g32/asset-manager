const Controller = require('./Controller');
const service = require('../services/GetUserAssetsService');

const getUserAssets = async (request, response) => {
  await Controller.handleRequest(request, response, service.getUserAssets);
};

module.exports = { getUserAssets };
