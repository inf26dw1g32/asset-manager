const Controller = require('./Controller');
const service = require('../services/GetUserByIdService');

const getUserById = async (request, response) => {
  await Controller.handleRequest(request, response, service.getUserById);
};

module.exports = { getUserById };
