const Service = require('./Service');
const { findSupplier } = require('../utils/records');
const { validateId, databaseError } = require('../utils/validation');

async function getSupplierById({ supplierId }) {
  const id = validateId(supplierId, 'supplierId');
  try {
    return Service.successResponse(await findSupplier(id));
  } catch (error) {
    return databaseError(error);
  }
}

module.exports = { getSupplierById };
