const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const yaml = require('js-yaml');
const { IncomingMessage, ServerResponse } = require('node:http');
const { Duplex } = require('node:stream');

// Exercise the real HTTP router, validator, controllers and services.
// Only the MySQL connection is replaced: these tests do not require Docker.
const queries = [];
const transactionEvents = [];
const queryErrors = [];
const database = {
  async execute(sql, params = []) {
    const expected = queries.shift();
    try {
      assert.ok(expected, `Unexpected SQL: ${sql}`);
      assert.match(sql, expected.sql);
      assert.deepEqual(params, expected.params || []);
    } catch (error) {
      queryErrors.push(error);
      throw error;
    }
    if (expected.error) throw expected.error;
    return [expected.rows];
  },
  async getConnection() { return this; },
  async beginTransaction() { transactionEvents.push('begin'); },
  async commit() { transactionEvents.push('commit'); },
  async rollback() { transactionEvents.push('rollback'); },
  release() { transactionEvents.push('release'); },
};
const databasePath = require.resolve('../utils/db');
require.cache[databasePath] = { id: databasePath, filename: databasePath, loaded: true, exports: database };
const ExpressServer = require('../expressServer');
const config = require('../config');

const user = { userId: 1, name: 'Joao Pinto', email: 'joao@example.com', department: 'IT' };
const asset = { assetId: 2, category: 'Laptop', brand: 'Dell', serialNumber: 'SN-001', status: 0, userId: null, supplierId: null };
const supplier = { supplierId: 3, name: 'Fornecedor Teste', address: 'Rua de Exemplo, 10, Porto', contact: '+351 910 000 003', email: 'fornecedor@example.com', vatNumber: 'PT500000003' };
const stock = { assetId: 2, quantityAvailable: 1, quantityTotal: 1, quantityInUse: 0 };
const supplierSelect = /SELECT .* FROM `Supplier` WHERE supplierId = \?/;
const stockSelect = /SELECT .* FROM `Stock` WHERE assetId = \?/;
const userSelect = /SELECT .* FROM `User` WHERE userId = \?/;
const assetSelect = /SELECT .* FROM `Asset` WHERE assetId = \?/;

function plan(sql, params, rows, error) {
  queries.push({ sql, params, rows, error });
}

test('API contract and HTTP behaviour', async (t) => {
  const server = new ExpressServer(0, config.OPENAPI_YAML);
  server.launch();
  if (!server.server.listening) await new Promise(resolve => server.server.once('listening', resolve));
  t.after(() => server.close());

  async function request(method, url, body) {
    // Send a real IncomingMessage through Express without opening a network connection.
    const response = await new Promise((resolve, reject) => {
      const socket = new Duplex({ read() {}, write(chunk, encoding, callback) { callback(); } });
      const incoming = new IncomingMessage(socket);
      incoming.method = method;
      incoming.url = url;
      incoming.httpVersion = '1.1';
      incoming.httpVersionMajor = 1;
      incoming.httpVersionMinor = 1;
      incoming.headers = { host: 'localhost', 'content-type': 'application/json' };
      // Body parsing is bypassed; OpenAPI still validates this JSON body.
      incoming._body = true;
      incoming.body = body;
      const outgoing = new ServerResponse(incoming);
      outgoing.end = function end(payload) {
        try {
          const text = payload === undefined ? '' : payload.toString();
          resolve({ status: this.statusCode, body: text ? JSON.parse(text) : null });
        } catch (error) { reject(error); }
        return this;
      };
      server.app.handle(incoming, outgoing);
    });
    assert.equal(queryErrors.length, 0, queryErrors[0] && queryErrors[0].message);
    assert.equal(queries.length, 0, 'Expected SQL was not executed');
    return response;
  }

  await t.test('canonical OpenAPI defines four resources and all handlers exist', () => {
    const spec = yaml.safeLoad(fs.readFileSync(config.OPENAPI_YAML, 'utf8'));
    assert.deepEqual(Object.keys(spec.components.schemas).filter(name => ['User', 'Asset', 'Stock', 'Supplier'].includes(name)).sort(), ['Asset', 'Stock', 'Supplier', 'User']);
    const ids = new Set();
    Object.values(spec.paths).forEach(item => Object.values(item).forEach(operation => {
      assert.match(operation.operationId, /^[a-z][a-zA-Z0-9]*$/);
      assert.ok(!ids.has(operation.operationId));
      ids.add(operation.operationId);
      const controller = require(path.join('..', operation['x-eov-operation-handler']));
      assert.equal(typeof controller[operation.operationId], 'function');
      const tag = operation.operationId[0].toUpperCase() + operation.operationId.slice(1);
      assert.deepEqual(operation.tags, [tag]);
      assert.equal(operation['x-eov-operation-handler'], `controllers/${tag}Controller`);
      assert.deepEqual(Object.keys(controller), [operation.operationId]);
      const service = require(`../services/${tag}Service`);
      assert.deepEqual(Object.keys(service), [operation.operationId]);
    }));
  });

  await t.test('GET /user returns records', async () => {
    plan(/SELECT .* FROM `User` ORDER BY userId/, [], [user]);
    assert.deepEqual(await request('GET', '/user'), { status: 200, body: [user] });
  });
  await t.test('GET /user returns an empty list', async () => {
    plan(/SELECT .* FROM `User` ORDER BY userId/, [], []);
    assert.deepEqual(await request('GET', '/user'), { status: 200, body: [] });
  });
  await t.test('GET /user/1 passes the path ID correctly', async () => {
    plan(userSelect, [1], [user]);
    assert.deepEqual(await request('GET', '/user/1'), { status: 200, body: user });
  });
  await t.test('missing user returns 404', async () => {
    plan(userSelect, [50], []);
    assert.equal((await request('GET', '/user/50')).status, 404);
  });
  await t.test('invalid IDs are rejected before reaching MySQL', async () => {
    for (const id of ['0', '-1', 'abc', '1.5', '9007199254740992']) {
      assert.equal((await request('GET', `/user/${id}`)).status, 400);
    }
  });
  await t.test('POST /user inserts and returns 201', async () => {
    plan(/INSERT INTO `User`/, ['Joao Pinto', user.email, 'IT'], { insertId: 1 });
    assert.deepEqual(await request('POST', '/user', {
      name: ' Joao Pinto ', email: user.email, department: 'IT',
    }), { status: 201, body: user });
  });
  await t.test('invalid user bodies are rejected', async () => {
    for (const body of [undefined, {}, { name: 'A' }, { name: 'A', email: 'bad', department: 'IT' },
      { name: '   ', email: user.email, department: 'IT' },
      { name: 'A', email: user.email, department: 'IT', Nome: 'old field' }]) {
      assert.equal((await request('POST', '/user', body)).status, 400);
    }
  });
  await t.test('duplicate email returns 409', async () => {
    plan(/INSERT INTO `User`/, ['A', user.email, 'IT'], null, { code: 'ER_DUP_ENTRY' });
    assert.equal((await request('POST', '/user', { name: 'A', email: user.email, department: 'IT' })).status, 409);
  });
  await t.test('PATCH /user/1 updates only the supplied field', async () => {
    plan(userSelect, [1], [user]);
    plan(/UPDATE `User` SET `department` = \? WHERE userId = \?/, ['Logistics', 1], { affectedRows: 1 });
    plan(userSelect, [1], [{ ...user, department: 'Logistics' }]);
    assert.deepEqual(await request('PATCH', '/user/1', { department: 'Logistics' }), {
      status: 200, body: { ...user, department: 'Logistics' },
    });
  });
  await t.test('empty patches and ID changes are rejected', async () => {
    assert.equal((await request('PATCH', '/user/1', {})).status, 400);
    assert.equal((await request('PATCH', '/user/1', { userId: 2 })).status, 400);
  });
  await t.test('GET /asset returns booleans instead of MySQL integers', async () => {
    plan(/SELECT .* FROM `Asset` ORDER BY assetId/, [], [asset]);
    assert.deepEqual(await request('GET', '/asset'), { status: 200, body: [{ ...asset, status: false }] });
  });
  await t.test('GET /asset/2 finds an asset', async () => {
    plan(assetSelect, [2], [asset]);
    assert.deepEqual(await request('GET', '/asset/2'), { status: 200, body: { ...asset, status: false } });
  });
  await t.test('POST /asset creates an available asset', async () => {
    const body = { category: 'Laptop', brand: 'Dell', serialNumber: 'SN-001', status: false };
    plan(/INSERT INTO `Asset`/, ['Laptop', 'Dell', 'SN-001', false, null, null], { insertId: 2 });
    plan(/INSERT INTO `Stock`/, [2, 1, 0, 1, 0], { affectedRows: 1 });
    assert.deepEqual(await request('POST', '/asset', body), { status: 201, body: { ...asset, status: false } });
  });
  await t.test('invalid assignments are rejected', async () => {
    const base = { category: 'Laptop', brand: 'Dell', serialNumber: 'SN-001' };
    assert.equal((await request('POST', '/asset', { ...base, status: true })).status, 400);
    assert.equal((await request('POST', '/asset', { ...base, status: false, userId: 1 })).status, 400);
    assert.equal((await request('POST', '/asset', { ...base, category: 'Portatil', status: false })).status, 400);
  });
  await t.test('unknown assigned user returns 404', async () => {
    plan(/INSERT INTO `Asset`/, ['Laptop', 'Dell', 'SN-001', true, 50, null], null, { code: 'ER_NO_REFERENCED_ROW_2' });
    assert.equal((await request('POST', '/asset', {
      category: 'Laptop', brand: 'Dell', serialNumber: 'SN-001', status: true, userId: 50,
    })).status, 404);
  });
  await t.test('PATCH assignment locks and updates the asset in a transaction', async () => {
    transactionEvents.length = 0;
    plan(/SELECT .* FROM `Asset` WHERE assetId = \? FOR UPDATE/, [2], [asset]);
    plan(/UPDATE `Asset` SET `status` = \?, `userId` = \? WHERE assetId = \?/, [true, 1, 2], { affectedRows: 1 });
    plan(/INSERT INTO `Stock`/, [2, 0, 1, 0, 1], { affectedRows: 1 });
    plan(assetSelect, [2], [{ ...asset, status: 1, userId: 1 }]);
    assert.deepEqual(await request('PATCH', '/asset/2', { status: true, userId: 1 }), {
      status: 200, body: { ...asset, status: true, userId: 1 },
    });
    assert.deepEqual(transactionEvents, ['begin', 'commit', 'release']);
  });
  await t.test('invalid patch rolls back and releases the connection', async () => {
    transactionEvents.length = 0;
    plan(assetSelect, [2], [asset]);
    assert.equal((await request('PATCH', '/asset/2', { status: true })).status, 400);
    assert.deepEqual(transactionEvents, ['begin', 'rollback', 'release']);
  });
  await t.test('GET /user/1/assets returns assigned assets', async () => {
    plan(userSelect, [1], [user]);
    plan(/SELECT .* FROM `Asset` WHERE userId = \? ORDER BY assetId/, [1], [{ ...asset, status: 1, userId: 1 }]);
    assert.deepEqual(await request('GET', '/user/1/assets'), {
      status: 200, body: [{ ...asset, status: true, userId: 1 }],
    });
  });
  await t.test('known user with no assets returns []', async () => {
    plan(userSelect, [1], [user]);
    plan(/SELECT .* FROM `Asset` WHERE userId = \? ORDER BY assetId/, [1], []);
    assert.deepEqual(await request('GET', '/user/1/assets'), { status: 200, body: [] });
  });
  await t.test('DELETE returns 204 with no body', async () => {
    plan(/DELETE FROM `Asset` WHERE assetId = \?/, [2], { affectedRows: 1 });
    assert.deepEqual(await request('DELETE', '/asset/2'), { status: 204, body: null });
  });
  await t.test('DELETE missing asset returns 404', async () => {
    plan(/DELETE FROM `Asset` WHERE assetId = \?/, [50], { affectedRows: 0 });
    assert.equal((await request('DELETE', '/asset/50')).status, 404);
  });
  await t.test('database failures return 500 without SQL details', async () => {
    plan(/SELECT .* FROM `User` ORDER BY userId/, [], null, new Error('Secret SQL details'));
    assert.deepEqual(await request('GET', '/user'), { status: 500, body: { message: 'Database operation failed.' } });
  });

  await t.test('GET /supplier returns suppliers', async () => {
    plan(/SELECT .* FROM `Supplier` ORDER BY supplierId/, [], [supplier]);
    assert.deepEqual(await request('GET', '/supplier'), { status: 200, body: [supplier] });
  });
  await t.test('GET /supplier returns an empty list', async () => {
    plan(/SELECT .* FROM `Supplier` ORDER BY supplierId/, [], []);
    assert.deepEqual(await request('GET', '/supplier'), { status: 200, body: [] });
  });
  await t.test('GET /supplier/3 reads the requested supplier', async () => {
    plan(supplierSelect, [3], [supplier]);
    assert.deepEqual(await request('GET', '/supplier/3'), { status: 200, body: supplier });
  });
  await t.test('missing supplier returns 404', async () => {
    plan(supplierSelect, [50], []);
    assert.equal((await request('GET', '/supplier/50')).status, 404);
  });
  await t.test('POST /supplier inserts and returns 201', async () => {
    const { supplierId, ...body } = supplier;
    plan(/INSERT INTO `Supplier`/, Object.values(body), { insertId: supplierId });
    assert.deepEqual(await request('POST', '/supplier', { ...body, name: ` ${body.name} ` }), {
      status: 201, body: supplier,
    });
  });
  await t.test('invalid supplier bodies are rejected without database access', async () => {
    const { supplierId, ...body } = supplier;
    for (const invalid of [{}, { name: 'Fornecedor' }, { ...body, email: 'invalid' },
      { ...body, vatNumber: ' ' }, { ...body, contact: 'x'.repeat(33) },
      { ...body, unknown: true }, { ...body, supplierId }]) {
      assert.equal((await request('POST', '/supplier', invalid)).status, 400);
    }
  });
  await t.test('duplicate supplier email or VAT returns 409', async () => {
    const { supplierId, ...body } = supplier;
    plan(/INSERT INTO `Supplier`/, Object.values(body), null, { code: 'ER_DUP_ENTRY' });
    assert.equal((await request('POST', '/supplier', body)).status, 409);
  });
  await t.test('PATCH supplier changes only the requested field', async () => {
    transactionEvents.length = 0;
    plan(/SELECT .* FROM `Supplier` WHERE supplierId = \? FOR UPDATE/, [3], [supplier]);
    plan(/UPDATE `Supplier` SET `address` = \? WHERE supplierId = \?/, ['Rua Nova, 20, Braga', 3], { affectedRows: 1 });
    plan(supplierSelect, [3], [{ ...supplier, address: 'Rua Nova, 20, Braga' }]);
    assert.deepEqual(await request('PATCH', '/supplier/3', { address: 'Rua Nova, 20, Braga' }), {
      status: 200, body: { ...supplier, address: 'Rua Nova, 20, Braga' },
    });
    assert.deepEqual(transactionEvents, ['begin', 'commit', 'release']);
  });
  await t.test('PATCH missing supplier returns 404 and rolls back', async () => {
    transactionEvents.length = 0;
    plan(supplierSelect, [50], []);
    assert.equal((await request('PATCH', '/supplier/50', { name: 'Fornecedor' })).status, 404);
    assert.deepEqual(transactionEvents, ['begin', 'rollback', 'release']);
  });
  await t.test('PATCH duplicate supplier VAT rolls back', async () => {
    transactionEvents.length = 0;
    plan(supplierSelect, [3], [supplier]);
    plan(/UPDATE `Supplier`/, ['PT500000004', 3], null, { code: 'ER_DUP_ENTRY' });
    assert.equal((await request('PATCH', '/supplier/3', { vatNumber: 'PT500000004' })).status, 409);
    assert.deepEqual(transactionEvents, ['begin', 'rollback', 'release']);
  });
  await t.test('supplier patch rejects empty bodies and ID changes', async () => {
    assert.equal((await request('PATCH', '/supplier/3', {})).status, 400);
    assert.equal((await request('PATCH', '/supplier/3', { supplierId: 4 })).status, 400);
  });
  await t.test('DELETE supplier uses the database foreign key policy and returns 204', async () => {
    plan(/DELETE FROM `Supplier` WHERE supplierId = \?/, [3], { affectedRows: 1 });
    assert.deepEqual(await request('DELETE', '/supplier/3'), { status: 204, body: null });
  });
  await t.test('DELETE missing supplier returns 404', async () => {
    plan(/DELETE FROM `Supplier` WHERE supplierId = \?/, [50], { affectedRows: 0 });
    assert.equal((await request('DELETE', '/supplier/50')).status, 404);
  });
  await t.test('GET /stock returns stock rows', async () => {
    plan(/SELECT .* FROM `Stock` ORDER BY assetId/, [], [stock]);
    assert.deepEqual(await request('GET', '/stock'), { status: 200, body: [stock] });
  });
  await t.test('GET /stock returns an empty list', async () => {
    plan(/SELECT .* FROM `Stock` ORDER BY assetId/, [], []);
    assert.deepEqual(await request('GET', '/stock'), { status: 200, body: [] });
  });
  await t.test('GET /stock/2 reads the requested stock row', async () => {
    plan(stockSelect, [2], [stock]);
    assert.deepEqual(await request('GET', '/stock/2'), { status: 200, body: stock });
  });
  await t.test('missing stock returns 404', async () => {
    plan(stockSelect, [50], []);
    assert.equal((await request('GET', '/stock/50')).status, 404);
  });
  await t.test('invalid supplier and stock IDs are rejected', async () => {
    for (const resource of ['supplier', 'stock']) {
      for (const id of ['0', '-1', 'abc', '1.5', '9007199254740992']) {
        assert.equal((await request('GET', `/${resource}/${id}`)).status, 400);
      }
    }
  });
  await t.test('asset creation persists supplier and assigned stock in one transaction', async () => {
    transactionEvents.length = 0;
    plan(/INSERT INTO `Asset`/, ['Laptop', 'Dell', 'SN-001', true, 1, 3], { insertId: 2 });
    plan(/INSERT INTO `Stock`/, [2, 0, 1, 0, 1], { affectedRows: 1 });
    assert.deepEqual(await request('POST', '/asset', {
      category: 'Laptop', brand: 'Dell', serialNumber: 'SN-001', status: true, userId: 1, supplierId: 3,
    }), { status: 201, body: { ...asset, status: true, userId: 1, supplierId: 3 } });
    assert.deepEqual(transactionEvents, ['begin', 'commit', 'release']);
  });
  await t.test('unknown supplier rolls asset creation back', async () => {
    transactionEvents.length = 0;
    plan(/INSERT INTO `Asset`/, ['Laptop', 'Dell', 'SN-001', false, null, 50], null, { code: 'ER_NO_REFERENCED_ROW_2' });
    assert.equal((await request('POST', '/asset', {
      category: 'Laptop', brand: 'Dell', serialNumber: 'SN-001', status: false, supplierId: 50,
    })).status, 404);
    assert.deepEqual(transactionEvents, ['begin', 'rollback', 'release']);
  });
  await t.test('stock failure prevents asset creation from committing', async () => {
    transactionEvents.length = 0;
    plan(/INSERT INTO `Asset`/, ['Laptop', 'Dell', 'SN-001', false, null, null], { insertId: 2 });
    plan(/INSERT INTO `Stock`/, [2, 1, 0, 1, 0], null, new Error('Storage failure'));
    assert.equal((await request('POST', '/asset', {
      category: 'Laptop', brand: 'Dell', serialNumber: 'SN-001', status: false,
    })).status, 500);
    assert.deepEqual(transactionEvents, ['begin', 'rollback', 'release']);
  });
  await t.test('unassigning an asset makes its stock available', async () => {
    transactionEvents.length = 0;
    plan(assetSelect, [2], [{ ...asset, status: 1, userId: 1 }]);
    plan(/UPDATE `Asset` SET `status` = \?, `userId` = \? WHERE assetId = \?/, [false, null, 2], { affectedRows: 1 });
    plan(/INSERT INTO `Stock`/, [2, 1, 0, 1, 0], { affectedRows: 1 });
    plan(assetSelect, [2], [asset]);
    assert.deepEqual(await request('PATCH', '/asset/2', { status: false, userId: null }), {
      status: 200, body: { ...asset, status: false },
    });
    assert.deepEqual(transactionEvents, ['begin', 'commit', 'release']);
  });
  await t.test('changing an asset supplier preserves assignment and stock', async () => {
    plan(assetSelect, [2], [asset]);
    plan(/UPDATE `Asset` SET `supplierId` = \? WHERE assetId = \?/, [3, 2], { affectedRows: 1 });
    plan(/INSERT INTO `Stock`/, [2, 1, 0, 1, 0], { affectedRows: 1 });
    plan(assetSelect, [2], [{ ...asset, supplierId: 3 }]);
    assert.deepEqual(await request('PATCH', '/asset/2', { supplierId: 3 }), {
      status: 200, body: { ...asset, status: false, supplierId: 3 },
    });
  });
  await t.test('invalid supplier field values and unsupported categories return 400', async () => {
    for (const supplierId of [-1, 0, 'abc', 1.5]) {
      assert.equal((await request('PATCH', '/asset/2', { supplierId })).status, 400);
    }
    assert.equal((await request('PATCH', '/asset/2', { category: 'PPE' })).status, 400);
  });
  await t.test('stock update failure rolls the asset patch back', async () => {
    transactionEvents.length = 0;
    plan(assetSelect, [2], [asset]);
    plan(/UPDATE `Asset`/, [true, 1, 2], { affectedRows: 1 });
    plan(/INSERT INTO `Stock`/, [2, 0, 1, 0, 1], null, new Error('Storage failure'));
    assert.equal((await request('PATCH', '/asset/2', { status: true, userId: 1 })).status, 500);
    assert.deepEqual(transactionEvents, ['begin', 'rollback', 'release']);
  });
  await t.test('stock database failures return a safe error', async () => {
    plan(/SELECT .* FROM `Stock` ORDER BY assetId/, [], null, new Error('Sensitive SQL details'));
    assert.deepEqual(await request('GET', '/stock'), { status: 500, body: { message: 'Database operation failed.' } });
  });
});
