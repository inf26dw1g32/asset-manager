const Service = require('./Service');
const db = require('../utils/db');
const { findUser } = require('../utils/records');
const { validateId, validateUser, databaseError } = require('../utils/validation');

async function updateUser({ userId, body }) {
  const id = validateId(userId, 'userId');
  const changes = validateUser(body, true);
  try {
    await findUser(id);
    const fields = Object.keys(changes);
    await db.execute(
      `UPDATE \`User\` SET ${fields.map(field => `\`${field}\` = ?`).join(', ')} WHERE userId = ?`,
      [...Object.values(changes), id],
    );
    return Service.successResponse(await findUser(id));
  } catch (error) {
    return databaseError(error);
  }
}

module.exports = { updateUser };
