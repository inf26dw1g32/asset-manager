const Controller = require('./Controller');
const service = require('../services/CreateUserService');

const createUser = async (request, response) => {
  await Controller.handleRequest(request, response, service.createUser);
};

module.exports = { createUser };
