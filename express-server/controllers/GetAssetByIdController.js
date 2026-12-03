const Controller = require('./Controller');
const service = require('../services/GetAssetByIdService');

const getAssetById = async (request, response) => {
  await Controller.handleRequest(request, response, service.getAssetById);
};

module.exports = { getAssetById };
