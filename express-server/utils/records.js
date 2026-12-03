const db = require('./db');
const { fail } = require('./validation');

const userColumns = 'userId, name, email, department';
const supplierColumns = 'supplierId, name, address, contact, email, vatNumber';
const stockColumns = 'assetId, quantityAvailable, quantityTotal, quantityInUse';
const assetColumns = 'assetId, category, brand, serialNumber, status, userId, supplierId';

function formatAsset(asset) {
  return { ...asset, status: Boolean(asset.status) };
}

async function findUser(userId, connection = db) {
  const [rows] = await connection.execute(`SELECT ${userColumns} FROM \`User\` WHERE userId = ?`, [userId]);
  if (!rows.length) fail('User not found.', 404);
  return rows[0];
}

async function findAsset(assetId, connection = db, lock = false) {
  const [rows] = await connection.execute(
    `SELECT ${assetColumns} FROM \`Asset\` WHERE assetId = ?${lock ? ' FOR UPDATE' : ''}`, [assetId],
  );
  if (!rows.length) fail('Asset not found.', 404);
  return formatAsset(rows[0]);
}


async function findSupplier(supplierId, connection = db, lock = false) {
  const [rows] = await connection.execute(
    `SELECT ${supplierColumns} FROM \`Supplier\` WHERE supplierId = ?${lock ? ' FOR UPDATE' : ''}`,
    [supplierId],
  );
  if (!rows.length) fail('Supplier not found.', 404);
  return rows[0];
}

async function findStock(assetId) {
  const [rows] = await db.execute(`SELECT ${stockColumns} FROM \`Stock\` WHERE assetId = ?`, [assetId]);
  if (!rows.length) fail('Stock not found.', 404);
  return rows[0];
}

async function withTransaction(operation) {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    const result = await operation(connection);
    await connection.commit();
    return result;
  } catch (error) {
    // Preserve the original operation error even if the connection was lost.
    await connection.rollback().catch(() => undefined);
    throw error;
  } finally {
    connection.release();
  }
}

async function syncStock(connection, assetId, assigned) {
  // Each serialized asset represents one physical unit.
  const available = assigned ? 0 : 1;
  const inUse = assigned ? 1 : 0;
  await connection.execute(
    'INSERT INTO `Stock` (assetId, quantityAvailable, quantityTotal, quantityInUse) VALUES (?, ?, 1, ?) '
      + 'ON DUPLICATE KEY UPDATE quantityAvailable = ?, quantityTotal = 1, quantityInUse = ?',
    [assetId, available, inUse, available, inUse],
  );
}

module.exports = {
  userColumns, assetColumns, supplierColumns, stockColumns, formatAsset,
  findUser, findAsset, findSupplier, findStock, withTransaction, syncStock,
};
