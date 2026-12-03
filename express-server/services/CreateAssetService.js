const Service = require('./Service');
const { withTransaction, syncStock } = require('../utils/records');
const { validateAsset, validateAssignment, databaseError } = require('../utils/validation');

async function createAsset({ body }) {
  const asset = { userId: null, supplierId: null, ...validateAsset(body) };
  validateAssignment(asset);
  try {
    const assetId = await withTransaction(async (connection) => {
      const [result] = await connection.execute(
        'INSERT INTO `Asset` (category, brand, serialNumber, status, userId, supplierId) VALUES (?, ?, ?, ?, ?, ?)',
        [asset.category, asset.brand, asset.serialNumber, asset.status, asset.userId, asset.supplierId],
      );
      await syncStock(connection, result.insertId, asset.status);
      return result.insertId;
    });
    return Service.successResponse({ assetId, ...asset }, 201);
  } catch (error) {
    return databaseError(error);
  }
}

module.exports = { createAsset };
