const Controller = require('./Controller');
const service = require('../services/UpdateSupplierService');

const updateSupplier = async (request, response) => {
  await Controller.handleRequest(request, response, service.updateSupplier);
};

module.exports = { updateSupplier };
