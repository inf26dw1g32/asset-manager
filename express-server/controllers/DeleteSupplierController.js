const Controller = require('./Controller');
const service = require('../services/DeleteSupplierService');

const deleteSupplier = async (request, response) => {
  await Controller.handleRequest(request, response, service.deleteSupplier);
};

module.exports = { deleteSupplier };
