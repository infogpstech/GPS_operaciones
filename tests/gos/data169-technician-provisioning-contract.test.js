const test = require('node:test');
const assert = require('node:assert/strict');

/**
 * DATA-169 reference contract, deliberately isolated from Apps Script/runtime.
 *
 * GOS-Admin owns user + technician profiles and the Tecnico role assignment.
 * GOS-Auth owns credentials only. The coordinator calls each owner through
 * approved adapters; this test double does not invent deployment URLs/endpoints.
 *
 * A provisioning user remains non-operational until Auth confirms an
 * idempotent credential write and Admin atomically activates the profile+role.
 */
async function provisionTechnician(input, password, ports) {
  validateRequest(input, password);
  const prepared = await ports.admin.prepareTechnician({
    requestId: input.requestId,
    username: input.username,
    fullName: input.fullName,
    technicianId: input.technicianId,
    baseSectorId: input.baseSectorId,
    tecnicoRoleId: input.tecnicoRoleId
  });

  // Password crosses only the GOS-Auth adapter boundary, never GOS-Admin.
  await ports.auth.ensureCredential({
    requestId: input.requestId,
    usuarioId: prepared.usuarioId,
    password
  });

  // Admin performs one owner-local atomic transition: assign RoleID and
  // activate the linked profile together, after credential provisioning.
  return ports.admin.activateTechnician({
    requestId: input.requestId,
    usuarioId: prepared.usuarioId,
    tecnicoId: prepared.tecnicoId,
    tecnicoRoleId: input.tecnicoRoleId
  });
}

function validateRequest(input, password) {
  for (const key of [
    'requestId', 'username', 'fullName', 'technicianId',
    'baseSectorId', 'tecnicoRoleId'
  ]) {
    if (typeof input[key] !== 'string' || !input[key].trim()) {
      throw new Error(`INVALID_${key.toUpperCase()}`);
    }
  }
  if (typeof password !== 'string' || !password) throw new Error('PASSWORD_REQUIRED');
}

function assertD26Integrity(admin, tecnicoRoleId) {
  const technicianByUser = new Map();
  for (const technician of admin.technicians.values()) {
    if (!technician.usuarioId || !admin.users.has(technician.usuarioId)) {
      throw new Error('TECHNICIAN_WITHOUT_GOS_ACCOUNT');
    }
    if (!admin.users.get(technician.usuarioId).roleIds.includes(tecnicoRoleId)) {\n      throw new Error('TECHNICIAN_ACCOUNT_MISSING_TECHNICO_ROLE');\n    }\n    if (technicianByUser.has(technician.usuarioId)) {
      throw new Error('MULTIPLE_TECHNICIANS_FOR_ACCOUNT');
    }
    technicianByUser.set(technician.usuarioId, technician.tecnicoId);
  }
  for (const user of admin.users.values()) {
    if (user.roleIds.includes(tecnicoRoleId) && !technicianByUser.has(user.usuarioId)) {
      throw new Error('TECHNICO_ROLE_WITHOUT_PROFILE');
    }
  }
  return true;
}

function createProvisioningFixture(options = {}) {
  const admin = {
    users: new Map(),
    technicians: new Map(),
    requestFingerprints: new Map(),
    prepareCalls: 0,
    activateCalls: 0,
    async prepareTechnician(command) {
      this.prepareCalls++;
      const fingerprint = JSON.stringify(command);
      const previous = this.requestFingerprints.get(command.requestId);
      if (previous && previous !== fingerprint) throw new Error('IDEMPOTENCY_KEY_REUSED');
      this.requestFingerprints.set(command.requestId, fingerprint);

      const existing = [...this.technicians.values()].find(
        row => row.tecnicoId === command.technicianId
      );
      if (existing) {
        if (existing.requestId !== command.requestId) throw new Error('TECHNICIAN_ID_CONFLICT');
        return { usuarioId: existing.usuarioId, tecnicoId: existing.tecnicoId };
      }

      const username = command.username.trim().toLowerCase();
      if ([...this.users.values()].some(row => row.username === username)) {
        throw new Error('USERNAME_CONFLICT');
      }
      const usuarioId = `USR-${this.users.size + 1}`;
      const user = {
        usuarioId, username, fullName: command.fullName,
        status: 'PROVISIONING', roleIds: [], requestId: command.requestId
      };
      const technician = {
        tecnicoId: command.technicianId, usuarioId,
        baseSectorId: command.baseSectorId, status: 'PROVISIONING',
        requestId: command.requestId
      };
      this.users.set(usuarioId, user);
      this.technicians.set(technician.tecnicoId, technician);
      return { usuarioId, tecnicoId: technician.tecnicoId };
    },
    async activateTechnician(command) {
      this.activateCalls++;
      const user = this.users.get(command.usuarioId);
      const technician = this.technicians.get(command.tecnicoId);
      if (!user || !technician || technician.usuarioId !== user.usuarioId) {
        throw new Error('TECHNICIAN_ACCOUNT_LINK_INVALID');
      }
      if (user.requestId !== command.requestId || technician.requestId !== command.requestId) {
        throw new Error('PROVISIONING_REQUEST_MISMATCH');
      }
      if (options.failActivation) throw new Error('ADMIN_ACTIVATION_FAILED');

      // Owner-local atomic transition: no intermediate active-without-role state.
      user.roleIds = [...new Set([...user.roleIds, command.tecnicoRoleId])];
      user.status = 'ACTIVE';
      technician.status = 'ACTIVE';
      return {
        status: 'success',
        usuarioId: user.usuarioId,
        tecnicoId: technician.tecnicoId,
        userStatus: user.status,
        technicianStatus: technician.status
      };
    }
  };

  const auth = {
    credentials: new Map(),
    requests: new Map(),
    ensureCalls: 0,
    async ensureCredential(command) {
      this.ensureCalls++;
      const existingRequest = this.requests.get(command.requestId);
      if (existingRequest && existingRequest !== command.usuarioId) {
        throw new Error('AUTH_IDEMPOTENCY_KEY_REUSED');
      }
      this.requests.set(command.requestId, command.usuarioId);
      const existingCredential = this.credentials.get(command.usuarioId);
      if (existingCredential) return { status: 'success', idempotent: true };
      if (options.failCredentialOnce && !options.credentialFailureUsed) {
        options.credentialFailureUsed = true;
        throw new Error('AUTH_CREDENTIAL_WRITE_FAILED');
      }
      this.credentials.set(command.usuarioId, {
        usuarioId: command.usuarioId,
        passwordDigest: `synthetic:${command.password}`,
        status: 'ACTIVE'
      });
      return { status: 'success', idempotent: false };
    }
  };

  return { admin, auth, ports: { admin, auth } };
}

const request = {
  requestId: 'REQ-D169-001',
  username: 'tecnico.demo',
  fullName: 'Técnico Sintético',
  technicianId: 'TEC-001',
  baseSectorId: 'SEC-BASE',
  tecnicoRoleId: 'ROLE-TECNICO'
};

test('DATA-169: provisions account, credential and technician profile in owner order', async () => {
  const fixture = createProvisioningFixture();
  const result = await provisionTechnician(request, 'synthetic-password', fixture.ports);
  assert.equal(result.status, 'success');
  assert.equal(fixture.admin.users.get('USR-1').status, 'ACTIVE');
  assert.deepEqual(fixture.admin.users.get('USR-1').roleIds, ['ROLE-TECNICO']);
  assert.equal(fixture.admin.technicians.get('TEC-001').usuarioId, 'USR-1');
  assert.equal(fixture.auth.credentials.has('USR-1'), true);
  assert.equal(fixture.admin.users.get('USR-1').passwordDigest, undefined);
});

test('DATA-169: retry after Auth failure resumes the same pending identity', async () => {
  const fixture = createProvisioningFixture({ failCredentialOnce: true });
  await assert.rejects(
    provisionTechnician(request, 'synthetic-password', fixture.ports),
    /AUTH_CREDENTIAL_WRITE_FAILED/
  );
  assert.equal(fixture.admin.users.get('USR-1').status, 'PROVISIONING');
  assert.deepEqual(fixture.admin.users.get('USR-1').roleIds, []);
  const result = await provisionTechnician(request, 'synthetic-password', fixture.ports);
  assert.equal(result.status, 'success');
  assert.equal(fixture.admin.users.size, 1);
  assert.equal(fixture.admin.technicians.size, 1);
  assert.equal(fixture.auth.credentials.size, 1);
});

test('DATA-169: retry after credential success is idempotent', async () => {
  const fixture = createProvisioningFixture();
  await provisionTechnician(request, 'synthetic-password', fixture.ports);
  await provisionTechnician(request, 'synthetic-password', fixture.ports);
  assert.equal(fixture.admin.users.size, 1);
  assert.equal(fixture.admin.technicians.size, 1);
  assert.equal(fixture.auth.credentials.size, 1);
  assert.equal(fixture.admin.activateCalls, 2);
});

test('DATA-169: Admin activation failure leaves a recoverable non-operational profile', async () => {
  const fixture = createProvisioningFixture({ failActivation: true });
  await assert.rejects(
    provisionTechnician(request, 'synthetic-password', fixture.ports),
    /ADMIN_ACTIVATION_FAILED/
  );
  assert.equal(fixture.auth.credentials.size, 1);
  assert.equal(fixture.admin.users.get('USR-1').status, 'PROVISIONING');
  assert.deepEqual(fixture.admin.users.get('USR-1').roleIds, []);
  fixture.admin.activateTechnician = async function(command) {
    this.activateCalls++;
    const user = this.users.get(command.usuarioId);
    const technician = this.technicians.get(command.tecnicoId);
    user.roleIds = [...new Set([...user.roleIds, command.tecnicoRoleId])];
    user.status = technician.status = 'ACTIVE';
    return { status: 'success', usuarioId: user.usuarioId, tecnicoId: technician.tecnicoId };
  };
  const result = await provisionTechnician(request, 'synthetic-password', fixture.ports);
  assert.equal(result.status, 'success');
  assert.equal(fixture.auth.credentials.size, 1);
});

test('DATA-169: same idempotency key cannot be reused with different input', async () => {
  const fixture = createProvisioningFixture();
  await provisionTechnician(request, 'synthetic-password', fixture.ports);
  await assert.rejects(
    provisionTechnician({ ...request, username: 'another.user' }, 'synthetic-password', fixture.ports),
    /IDEMPOTENCY_KEY_REUSED/
  );
});

test('DATA-169: required identity fields and password are validated before writes', async () => {
  const fixture = createProvisioningFixture();
  await assert.rejects(
    provisionTechnician({ ...request, technicianId: '' }, 'synthetic-password', fixture.ports),
    /INVALID_TECHNICIANID/
  );
  await assert.rejects(
    provisionTechnician(request, '', fixture.ports),
    /PASSWORD_REQUIRED/
  );
  assert.equal(fixture.admin.users.size, 0);
  assert.equal(fixture.auth.credentials.size, 0);
});

test('DATA-169: a technician ID cannot be claimed by a second provisioning request', async () => {
  const fixture = createProvisioningFixture();
  await provisionTechnician(request, 'synthetic-password', fixture.ports);
  await assert.rejects(
    provisionTechnician({ ...request, requestId: 'REQ-D169-002' }, 'synthetic-password', fixture.ports),
    /TECHNICIAN_ID_CONFLICT/
  );
});

test('DATA-169: operational activation requires a resolved RoleID, not a hardcoded role name', async () => {
  const fixture = createProvisioningFixture();
  await assert.rejects(
    provisionTechnician({ ...request, tecnicoRoleId: '' }, 'synthetic-password', fixture.ports),
    /INVALID_TECNICOROLEID/
  );
  assert.equal(fixture.admin.users.size, 0);
});

test('DATA-169: credential material is never included in Admin commands', async () => {
  const fixture = createProvisioningFixture();
  let adminCommand;
  const original = fixture.admin.prepareTechnician;
  fixture.admin.prepareTechnician = async function(command) {
    adminCommand = command;
    return original.call(this, command);
  };
  await provisionTechnician(request, 'synthetic-password', fixture.ports);
  assert.equal(JSON.stringify(adminCommand).includes('synthetic-password'), false);
});

test('DATA-169: changing the catalog RoleID under the same key is rejected', async () => {
  const fixture = createProvisioningFixture();
  await provisionTechnician(request, 'synthetic-password', fixture.ports);
  await assert.rejects(
    provisionTechnician({ ...request, tecnicoRoleId: 'ROLE-OTHER' }, 'synthetic-password', fixture.ports),
    /IDEMPOTENCY_KEY_REUSED/
  );
});

test('DATA-169 D26: validates both directions of the mandatory 1:1 relationship', async () => {
  const fixture = createProvisioningFixture();
  await provisionTechnician(request, 'synthetic-password', fixture.ports);
  assert.equal(assertD26Integrity(fixture.admin, request.tecnicoRoleId), true);
});

test('DATA-169 D26: rejects an account with Tecnico role but no technician profile', () => {
  const fixture = createProvisioningFixture();
  fixture.admin.users.set('USR-ORPHAN', {
    usuarioId: 'USR-ORPHAN', username: 'orphan', status: 'ACTIVE',
    roleIds: ['ROLE-TECNICO'], requestId: 'REQ-ORPHAN'
  });
  assert.throws(
    () => assertD26Integrity(fixture.admin, 'ROLE-TECNICO'),
    /TECHNICO_ROLE_WITHOUT_PROFILE/
  );
});

test('DATA-169 D26: rejects a technician profile without a linked GOS account', () => {
  const fixture = createProvisioningFixture();
  fixture.admin.technicians.set('TEC-ORPHAN', {
    tecnicoId: 'TEC-ORPHAN', usuarioId: 'USR-MISSING',
    status: 'ACTIVE', requestId: 'REQ-ORPHAN'
  });
  assert.throws(
    () => assertD26Integrity(fixture.admin, 'ROLE-TECNICO'),
    /TECHNICIAN_WITHOUT_GOS_ACCOUNT/
  );
});

test('DATA-169 D26: rejects two technician profiles linked to the same account', () => {
  const fixture = createProvisioningFixture();
  fixture.admin.users.set('USR-1', {
    usuarioId: 'USR-1', username: 'user', status: 'ACTIVE',
    roleIds: ['ROLE-TECNICO'], requestId: 'REQ-1'
  });
  fixture.admin.technicians.set('TEC-1', { tecnicoId: 'TEC-1', usuarioId: 'USR-1' });
  fixture.admin.technicians.set('TEC-2', { tecnicoId: 'TEC-2', usuarioId: 'USR-1' });
  assert.throws(
    () => assertD26Integrity(fixture.admin, 'ROLE-TECNICO'),
    /MULTIPLE_TECHNICIANS_FOR_ACCOUNT/
  );
});

test('DATA-169 D26: rejects a technician account without the catalog Tecnico RoleID', () => {
  const fixture = createProvisioningFixture();
  fixture.admin.users.set('USR-1', {
    usuarioId: 'USR-1', username: 'user', status: 'ACTIVE',
    roleIds: ['ROLE-OTHER'], requestId: 'REQ-1'
  });
  fixture.admin.technicians.set('TEC-1', { tecnicoId: 'TEC-1', usuarioId: 'USR-1' });
  assert.throws(
    () => assertD26Integrity(fixture.admin, 'ROLE-TECNICO'),
    /TECHNICIAN_ACCOUNT_MISSING_TECHNICO_ROLE/
  );
});
