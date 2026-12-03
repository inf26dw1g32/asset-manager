const Service = require('./Service');
const db = require('../utils/db');
const { stockColumns } = require('../utils/records');
const { databaseError } = require('../utils/validation');

async function getAllStock() {
  try {
    const [stock] = await db.execute(`SELECT ${stockColumns} FROM \`Stock\` ORDER BY assetId`);
    return Service.successResponse(stock);
  } catch (error) {
    return databaseError(error);
  }
}

module.exports = { getAllStock };
