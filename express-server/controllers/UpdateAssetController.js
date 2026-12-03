const Controller = require('./Controller');
const service = require('../services/UpdateAssetService');

const updateAsset = async (request, response) => {
  await Controller.handleRequest(request, response, service.updateAsset);
};

module.exports = { updateAsset };
