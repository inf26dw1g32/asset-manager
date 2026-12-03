const Service = require('./Service');
const db = require('../utils/db');
const { validateSupplier, databaseError } = require('../utils/validation');

async function createSupplier({ body }) {
  const supplier = validateSupplier(body);
  try {
    const [result] = await db.execute(
      'INSERT INTO `Supplier` (name, address, contact, email, vatNumber) VALUES (?, ?, ?, ?, ?)',
      [supplier.name, supplier.address, supplier.contact, supplier.email, supplier.vatNumber],
    );
    return Service.successResponse({ supplierId: result.insertId, ...supplier }, 201);
  } catch (error) {
    return databaseError(error);
  }
}

module.exports = { createSupplier };
