const Controller = require('./Controller');
const service = require('../services/GetStockByAssetIdService');

const getStockByAssetId = async (request, response) => {
  await Controller.handleRequest(request, response, service.getStockByAssetId);
};

module.exports = { getStockByAssetId };
