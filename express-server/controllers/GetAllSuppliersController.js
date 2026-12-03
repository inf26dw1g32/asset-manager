const Controller = require('./Controller');
const service = require('../services/GetAllSuppliersService');

const getAllSuppliers = async (request, response) => {
  await Controller.handleRequest(request, response, service.getAllSuppliers);
};

module.exports = { getAllSuppliers };
