const Controller = require('./Controller');
const service = require('../services/GetSupplierByIdService');

const getSupplierById = async (request, response) => {
  await Controller.handleRequest(request, response, service.getSupplierById);
};

module.exports = { getSupplierById };
