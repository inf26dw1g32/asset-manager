const Service = require('./Service');
const { findUser } = require('../utils/records');
const { validateId, databaseError } = require('../utils/validation');

async function getUserById({ userId }) {
  const id = validateId(userId, 'userId');
  try {
    return Service.successResponse(await findUser(id));
  } catch (error) {
    return databaseError(error);
  }
}

module.exports = { getUserById };
