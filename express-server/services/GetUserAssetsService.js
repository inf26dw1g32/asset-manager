const Service = require('./Service');
const db = require('../utils/db');
const { assetColumns, formatAsset, findUser } = require('../utils/records');
const { validateId, databaseError } = require('../utils/validation');

async function getUserAssets({ userId }) {
  const id = validateId(userId, 'userId');
  try {
    await findUser(id);
    const [assets] = await db.execute(`SELECT ${assetColumns} FROM \`Asset\` WHERE userId = ? ORDER BY assetId`, [id]);
    return Service.successResponse(assets.map(formatAsset));
  } catch (error) {
    return databaseError(error);
  }
}

module.exports = { getUserAssets };
