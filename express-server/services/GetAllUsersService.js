const Service = require('./Service');
const db = require('../utils/db');
const { userColumns } = require('../utils/records');
const { databaseError } = require('../utils/validation');

async function getAllUsers() {
  try {
    const [users] = await db.execute(`SELECT ${userColumns} FROM \`User\` ORDER BY userId`);
    return Service.successResponse(users);
  } catch (error) {
    return databaseError(error);
  }
}

module.exports = { getAllUsers };
