const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '../..');
const main = fs.readFileSync(path.join(root, 'main.js'), 'utf8');
const portal = fs.readFileSync(
  path.join(root, 'Interfaces/HTML/portal.html'),
  'utf8'
);
const core = fs.readFileSync(
  path.join(root, 'services/gos/gos-core.js'),
  'utf8'
);

function collectRouteCalls(source) {
  const calls = [...source.matchAll(
    /routeAction\(\s*['"]([^'"]+)['"]\s*,\s*['"]([^'"]+)['"]/g
  )].map((match) => ({
    service: match[1],
    action: match[2]
  }));
  const occurrences = (source.match(/routeAction\s*\(/g) || []).length;
  assert.equal(calls.length, occurrences, 'all routeAction calls must use literal service/action pairs');
  return calls;
}

function collectDispatcherActions(source) {
  const start = source.indexOf('function doPost(e)');
  const end = source.indexOf('\nfunction ', start + 20);
  assert.ok(start >= 0 && end > start, 'GOS_CORE doPost dispatcher must exist');
  const dispatcher = source.slice(start, end);
  return [...dispatcher.matchAll(/case\s*'([^']+)'\s*:/g)].map((match) => match[1]);
}

test('DATA-163: active GOS frontend does not call GPSpedia USERS, WRITE or FEEDBACK services', () => {
  const calls = [
    ...collectRouteCalls(main),
    ...collectRouteCalls(portal)
  ];

  assert.ok(calls.some((call) => call.service === 'AUTH' && call.action === 'login'));
  assert.ok(calls.some((call) => call.service === 'CATALOG' && call.action === 'getCatalogData'));
  assert.equal(
    calls.some((call) => ['USERS', 'WRITE', 'FEEDBACK'].includes(call.service)),
    false
  );
  assert.equal(
    calls.every((call) => ['AUTH', 'CATALOG', 'GOS_CORE'].includes(call.service)),
    true
  );
});

test('DATA-163: every GOS_CORE route used by the frontend is declared in doPost', () => {
  const calls = [
    ...collectRouteCalls(main),
    ...collectRouteCalls(portal)
  ];
  const supported = new Set(collectDispatcherActions(core));
  const requested = [...new Set(
    calls.filter((call) => call.service === 'GOS_CORE').map((call) => call.action)
  )];

  assert.ok(requested.length > 0);
  assert.deepEqual(requested.filter((action) => !supported.has(action)), []);
});

test('DATA-163: portal uses the GOS_CORE portal action and stays outside GPSpedia Legacy router', () => {
  const calls = collectRouteCalls(portal);
  assert.deepEqual(calls, [{ service: 'GOS_CORE', action: 'getClientPortalData' }]);
  assert.doesNotMatch(main, /Legacy\/gpspedia\/api-config/);
  assert.doesNotMatch(portal, /Legacy\/gpspedia\/api-config/);
});
