const test = require('node:test');
const assert = require('node:assert/strict');
function cardinality(values, predicate) { return values.filter(predicate); }
function validateReceptionLink(oiId, ot) { return ot && String(ot.oiId) === String(oiId); }
test('DATA-44 mock: OI-OT cardinality is not silently assumed one-to-one', () => {
 const ots=[{id:'OT-1',oiId:'OI-1'},{id:'OT-2',oiId:'OI-1'}];
 assert.equal(cardinality(ots,x=>x.oiId==='OI-1').length,2);
});
test('DATA-44 mock: reception cross-link mismatch is detected by contract helper', () => {
 assert.equal(validateReceptionLink('OI-1',{id:'OT-2',oiId:'OI-2'}),false);
 assert.equal(validateReceptionLink('OI-1',{id:'OT-1',oiId:'OI-1'}),true);
});
test('DATA-44 mock: VIN duplicate orders and multiple receptions remain collections', () => {
 const orders=[{id:'OI-1',vin:'VIN-X'},{id:'OI-2',vin:'VIN-X'}];
 const recs=[{id:'R-1',orderId:'OI-1'},{id:'R-2',orderId:'OI-1'},{id:'R-3',orderId:'OI-2'}];
 assert.equal(orders.filter(x=>x.vin==='VIN-X').length,2);
 assert.equal(recs.filter(x=>x.orderId==='OI-1').length,2);
});
test('DATA-44 mock: case/trim normalization can expose duplicate usernames instead of choosing first', () => {
 const users=['Alice',' alice ','ALICE'];
 const normalized=users.map(x=>x.trim().toLowerCase());
 assert.equal(normalized.filter(x=>x==='alice').length,3);
});
