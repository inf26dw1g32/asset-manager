const Service = require('./Service');
const { findAsset } = require('../utils/records');
const { validateId, databaseError } = require('../utils/validation');

async function getAssetById({ assetId }) {
  const id = validateId(assetId, 'assetId');
  try {
    return Service.successResponse(await findAsset(id));
  } catch (error) {
    return databaseError(error);
  }
}

module.exports = { getAssetById };
