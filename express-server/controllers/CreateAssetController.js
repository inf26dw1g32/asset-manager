const Controller = require('./Controller');
const service = require('../services/CreateAssetService');

const createAsset = async (request, response) => {
  await Controller.handleRequest(request, response, service.createAsset);
};

module.exports = { createAsset };
