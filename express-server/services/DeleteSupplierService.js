const Service = require('./Service');
const db = require('../utils/db');
const { validateId, fail, databaseError } = require('../utils/validation');

async function deleteSupplier({ supplierId }) {
  const id = validateId(supplierId, 'supplierId');
  try {
    // The database clears Asset.supplierId using ON DELETE SET NULL.
    const [result] = await db.execute('DELETE FROM `Supplier` WHERE supplierId = ?', [id]);
    if (result.affectedRows === 0) fail('Supplier not found.', 404);
    return Service.successResponse(null, 204);
  } catch (error) {
    return databaseError(error);
  }
}

module.exports = { deleteSupplier };
