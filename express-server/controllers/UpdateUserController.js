const Controller = require('./Controller');
const service = require('../services/UpdateUserService');

const updateUser = async (request, response) => {
  await Controller.handleRequest(request, response, service.updateUser);
};

module.exports = { updateUser };
