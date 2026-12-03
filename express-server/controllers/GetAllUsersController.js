const Controller = require('./Controller');
const service = require('../services/GetAllUsersService');

const getAllUsers = async (request, response) => {
  await Controller.handleRequest(request, response, service.getAllUsers);
};

module.exports = { getAllUsers };
