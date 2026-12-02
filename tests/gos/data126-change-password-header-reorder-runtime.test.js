const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

function prepare(headers, row) {
  const env = createAppsScriptEnvironment(core);
  const users = env.users.insertSheet('Users');
  users.appendRow(headers);
  users.appendRow(row);
  env.context.verifyPassword = () => true;
  return { env, users };
}

function change(env) {
  return env.context.handleChangePassword({
    username: 'supervisor',
    currentPassword: 'old-secret',
    newPassword: 'new-secret'
  });
}

test('DATA-126 runtime: changePassword reads username/password and writes column C by position', () => {
  const canonical = prepare(
    ['ID', 'username', 'password', 'privilegios'],
    ['U-126', 'supervisor', 'old-hash', 'Jefe']
  );

  const canonicalResult = change(canonical.env);
  assert.equal(canonicalResult.status, 'success');
  assert.notEqual(canonical.users.rows[1][2], 'new-secret');
  assert.ok(canonical.users.rows[1][2]);

  const reordered = prepare(
    ['ID', 'password', 'username', 'privilegios'],
    ['U-126', 'old-hash', 'supervisor', 'Jefe']
  );

  const reorderedResult = change(reordered.env);
  assert.equal(reorderedResult.status, 'error');
  assert.equal(reordered.users.rows[1][1], 'old-hash');
  assert.equal(reordered.users.rows[1][2], 'supervisor');
});
