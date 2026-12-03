const Service = require('./Service');
const db = require('../utils/db');
const { validateUser, databaseError } = require('../utils/validation');

async function createUser({ body }) {
  const user = validateUser(body);
  try {
    const [result] = await db.execute(
      'INSERT INTO `User` (name, email, department) VALUES (?, ?, ?)',
      [user.name, user.email, user.department],
    );
    return Service.successResponse({ userId: result.insertId, ...user }, 201);
  } catch (error) {
    return databaseError(error);
  }
}

module.exports = { createUser };
