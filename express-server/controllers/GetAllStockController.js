const Controller = require('./Controller');
const service = require('../services/GetAllStockService');

const getAllStock = async (request, response) => {
  await Controller.handleRequest(request, response, service.getAllStock);
};

module.exports = { getAllStock };
