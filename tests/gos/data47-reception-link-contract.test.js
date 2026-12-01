const test = require('node:test');
const assert = require('node:assert/strict');

// Synthetic fixture model of related identifiers; no GOS runtime/API calls.
function indexUnique(records, key) {
  const buckets = new Map();
  for (const record of records) {
    const value = record?.[key];
    if (value === null || value === undefined || String(value).trim() === '') continue;
    const normalized = String(value);
    buckets.set(normalized, [...(buckets.get(normalized) || []), record]);
  }
  return buckets;
}
function checkReception(reception, orders, ots) {
  const orderMatches = indexUnique(orders, 'id').get(String(reception.orderId)) || [];
  const otMatches = reception.otId ? (indexUnique(ots, 'id').get(String(reception.otId)) || []) : [];
  if (orderMatches.length !== 1) return orderMatches.length ? 'order-ambiguous' : 'order-missing';
  if (reception.otId && otMatches.length !== 1) return otMatches.length ? 'ot-ambiguous' : 'ot-missing';
  if (reception.otId && otMatches[0].oiId !== orderMatches[0].id) return 'link-conflict';
  return 'consistent';
}
const orders=[{id:'OI-1',vin:'VIN-A'},{id:'OI-2',vin:'VIN-A'}];
const ots=[{id:'OT-1',oiId:'OI-1'},{id:'OT-2',oiId:'OI-1'},{id:'OT-3',oiId:'OI-2'}];

test('DATA-47: reception cross-link checks valid linked OT and OI',()=>{
 assert.equal(checkReception({orderId:'OI-1',otId:'OT-2'},orders,ots),'consistent');
});
test('DATA-47: missing OT does not silently pass when reception provides an OT ID',()=>{
 assert.equal(checkReception({orderId:'OI-1',otId:'OT-X'},orders,ots),'ot-missing');
});
test('DATA-47: OT linked to another OI is detected as contradiction',()=>{
 assert.equal(checkReception({orderId:'OI-1',otId:'OT-3'},orders,ots),'link-conflict');
});
test('DATA-47: missing OT ID can remain optional, but OI itself must resolve uniquely',()=>{
 assert.equal(checkReception({orderId:'OI-1'},orders,ots),'consistent');
 assert.equal(checkReception({orderId:'OI-X'},orders,ots),'order-missing');
});
test('DATA-47: duplicated order ID is explicit ambiguity',()=>{
 assert.equal(checkReception({orderId:'OI-1',otId:'OT-1'},[...orders,{id:'OI-1',vin:'VIN-C'}],ots),'order-ambiguous');
});
test('DATA-47: duplicated OT ID is explicit ambiguity',()=>{
 assert.equal(checkReception({orderId:'OI-1',otId:'OT-1'},orders,[...ots,{id:'OT-1',oiId:'OI-2'}]),'ot-ambiguous');
});
