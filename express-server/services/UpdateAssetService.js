const Service = require('./Service');
const { findAsset, withTransaction, syncStock } = require('../utils/records');
const { validateId, validateAsset, validateAssignment, databaseError } = require('../utils/validation');

async function updateAsset({ assetId, body }) {
  const id = validateId(assetId, 'assetId');
  const changes = validateAsset(body, true);
  try {
    const asset = await withTransaction(async (connection) => {
      const current = await findAsset(id, connection, true);
      const updated = { ...current, ...changes };
      validateAssignment(updated);
      const fields = Object.keys(changes);
      await connection.execute(
        `UPDATE \`Asset\` SET ${fields.map(field => `\`${field}\` = ?`).join(', ')} WHERE assetId = ?`,
        [...Object.values(changes), id],
      );
      await syncStock(connection, id, updated.status);
      return findAsset(id, connection);
    });
    return Service.successResponse(asset);
  } catch (error) {
    return databaseError(error);
  }
}

module.exports = { updateAsset };
