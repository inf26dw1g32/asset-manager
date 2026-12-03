const Service = require('./Service');
const db = require('../utils/db');
const { assetColumns, formatAsset } = require('../utils/records');
const { databaseError } = require('../utils/validation');

async function getAllAssets() {
  try {
    const [assets] = await db.execute(`SELECT ${assetColumns} FROM \`Asset\` ORDER BY assetId`);
    return Service.successResponse(assets.map(formatAsset));
  } catch (error) {
    return databaseError(error);
  }
}

module.exports = { getAllAssets };
