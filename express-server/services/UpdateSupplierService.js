const Service = require('./Service');
const { findSupplier, withTransaction } = require('../utils/records');
const { validateId, validateSupplier, databaseError } = require('../utils/validation');

async function updateSupplier({ supplierId, body }) {
  const id = validateId(supplierId, 'supplierId');
  const changes = validateSupplier(body, true);
  try {
    const supplier = await withTransaction(async (connection) => {
      await findSupplier(id, connection, true);
      const fields = Object.keys(changes);
      await connection.execute(
        `UPDATE \`Supplier\` SET ${fields.map(field => `\`${field}\` = ?`).join(', ')} WHERE supplierId = ?`,
        [...Object.values(changes), id],
      );
      return findSupplier(id, connection);
    });
    return Service.successResponse(supplier);
  } catch (error) {
    return databaseError(error);
  }
}

module.exports = { updateSupplier };
