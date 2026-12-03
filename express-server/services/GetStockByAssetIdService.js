const Service = require('./Service');
const { findStock } = require('../utils/records');
const { validateId, databaseError } = require('../utils/validation');

async function getStockByAssetId({ assetId }) {
  const id = validateId(assetId, 'assetId');
  try {
    return Service.successResponse(await findStock(id));
  } catch (error) {
    return databaseError(error);
  }
}

module.exports = { getStockByAssetId };
