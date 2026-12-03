const Service = require('./Service');
const db = require('../utils/db');
const { supplierColumns } = require('../utils/records');
const { databaseError } = require('../utils/validation');

async function getAllSuppliers() {
  try {
    const [suppliers] = await db.execute(`SELECT ${supplierColumns} FROM \`Supplier\` ORDER BY supplierId`);
    return Service.successResponse(suppliers);
  } catch (error) {
    return databaseError(error);
  }
}

module.exports = { getAllSuppliers };
