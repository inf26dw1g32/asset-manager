const Service = require('./Service');
const db = require('../utils/db');
const { validateId, fail, databaseError } = require('../utils/validation');

async function deleteAsset({ assetId }) {
  const id = validateId(assetId, 'assetId');
  try {
    // The database deletes the matching Stock row using ON DELETE CASCADE.
    const [result] = await db.execute('DELETE FROM `Asset` WHERE assetId = ?', [id]);
    if (result.affectedRows === 0) fail('Asset not found.', 404);
    return Service.successResponse(null, 204);
  } catch (error) {
    return databaseError(error);
  }
}

module.exports = { deleteAsset };
