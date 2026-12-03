const Service = require('../services/Service');

const categories = ['Monitor', 'Mouse', 'Keyboard', 'Laptop', 'Desktop', 'MobilePhone', 'Headset', 'Backpack'];
const userFields = { name: 150, email: 254, department: 100 };
const supplierFields = { name: 150, address: 255, contact: 32, email: 254, vatNumber: 32 };
const assetFields = { category: null, brand: 100, serialNumber: 150, status: null, userId: null, supplierId: null };

function fail(message, code = 400) {
  throw Service.rejectResponse({ message }, code);
}

function validateId(value, field) {
  if (!/^[1-9]\d*$/.test(String(value)) || !Number.isSafeInteger(Number(value))) {
    fail(`${field} must be a positive safe integer.`);
  }
  return Number(value);
}

function validateBody(body, fields, required = []) {
  if (!body || typeof body !== 'object' || Array.isArray(body)
      || Object.keys(body).length === 0) fail('A non-empty JSON object is required.');
  if (Object.keys(body).some(key => !Object.hasOwn(fields, key))) fail('Unknown or read-only field.');
  if (required.some(key => !Object.hasOwn(body, key))) fail('Required fields are missing.');
  const result = { ...body };
  Object.entries(fields).forEach(([key, maxLength]) => {
    if (!Object.hasOwn(body, key) || maxLength === null) return;
    if (typeof body[key] !== 'string' || !body[key].trim()
        || body[key].length > maxLength) fail(`${key} is empty, invalid or too long.`);
    result[key] = body[key].trim();
  });
  return result;
}

function validateUser(body, partial = false) {
  const result = validateBody(body, userFields, partial ? [] : Object.keys(userFields));
  if (Object.hasOwn(result, 'email') && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(result.email)) {
    fail('Invalid email address.');
  }
  return result;
}

function validateSupplier(body, partial = false) {
  const result = validateBody(body, supplierFields, partial ? [] : Object.keys(supplierFields));
  if (Object.hasOwn(result, 'email') && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(result.email)) {
    fail('Invalid email address.');
  }
  return result;
}

function validateAsset(body, partial = false) {
  const result = validateBody(body, assetFields, partial ? [] : ['category', 'brand', 'serialNumber', 'status']);
  if (Object.hasOwn(result, 'category') && !categories.includes(result.category)) fail('Invalid category.');
  if (Object.hasOwn(result, 'status') && typeof result.status !== 'boolean') fail('status must be a boolean.');
  ['userId', 'supplierId'].forEach(field => {
    if (Object.hasOwn(result, field) && result[field] !== null) {
      if (typeof result[field] !== 'number') fail(`${field} must be an integer or null.`);
      result[field] = validateId(result[field], field);
    }
  });
  return result;
}

function validateAssignment(asset) {
  if (asset.status !== (asset.userId !== null && asset.userId !== undefined)) {
    fail('status must be true with a userId, or false with a null userId.');
  }
}

function databaseError(error) {
  if (Number.isInteger(error.code) && error.error) throw error;
  if (error.code === 'ER_DUP_ENTRY') fail('The email, VAT number or serial number already exists.', 409);
  if (error.code === 'ER_NO_REFERENCED_ROW_2') fail('Referenced user or supplier not found.', 404);
  fail('Database operation failed.', 500);
}

module.exports = { fail, validateId, validateUser, validateSupplier, validateAsset, validateAssignment, databaseError };
