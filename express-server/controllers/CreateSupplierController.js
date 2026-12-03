const Controller = require('./Controller');
const service = require('../services/CreateSupplierService');

const createSupplier = async (request, response) => {
  await Controller.handleRequest(request, response, service.createSupplier);
};

module.exports = { createSupplier };
