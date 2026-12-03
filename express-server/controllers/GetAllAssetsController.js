const Controller = require('./Controller');
const service = require('../services/GetAllAssetsService');

const getAllAssets = async (request, response) => {
  await Controller.handleRequest(request, response, service.getAllAssets);
};

module.exports = { getAllAssets };
