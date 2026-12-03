const Controller = require('./Controller');
const service = require('../services/DeleteAssetService');

const deleteAsset = async (request, response) => {
  await Controller.handleRequest(request, response, service.deleteAsset);
};

module.exports = { deleteAsset };
