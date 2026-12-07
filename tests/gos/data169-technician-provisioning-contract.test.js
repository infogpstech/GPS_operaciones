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

function normalizeUsername(value) {
  if (typeof value !== 'string') throw new Error('USERNAME_REQUIRED');
  return value.normalize('NFC').trim().toLowerCase();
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

function assertSingleRolePerAccount(admin) {
  for (const user of admin.users.values()) {
    if (Object.hasOwn(user, 'roleIds') || Object.hasOwn(user, 'roles')) {
      throw new Error('ACCOUNT_ROLE_COLLECTION_NOT_ALLOWED');
    }
    if (user.status === 'PROVISIONING' && user.roleId == null) continue;
    if (typeof user.roleId !== 'string' || !user.roleId.trim()) {
      throw new Error('ACTIVE_ACCOUNT_REQUIRES_SINGLE_ROLE');
    }
  }
  return true;
}

function assertAdminAuthIntegrity(admin, auth) {
  assertSingleRolePerAccount(admin);
  const seenCredentialUsers = new Set();
  const seenCredentialIds = new Set();
  for (const credential of auth.credentials.values()) {
    if (typeof credential.credentialId !== 'string' || !credential.credentialId.trim()) throw new Error('CREDENTIAL_ID_REQUIRED');
    if (seenCredentialIds.has(credential.credentialId)) throw new Error('CREDENTIAL_ID_DUPLICATE');
    seenCredentialIds.add(credential.credentialId);
    if (!admin.users.has(credential.usuarioId)) throw new Error('CREDENTIAL_WITHOUT_ACCOUNT');
    if (seenCredentialUsers.has(credential.usuarioId)) throw new Error('MULTIPLE_CREDENTIALS_FOR_ACCOUNT');
    seenCredentialUsers.add(credential.usuarioId);
  }
  for (const user of admin.users.values()) {
    if (user.roleId != null && !admin.roles.has(user.roleId)) throw new Error('USER_ROLE_REFERENCE_MISSING');
    const credential = [...auth.credentials.values()].find(item => item.usuarioId === user.usuarioId);
    if (user.status === 'ACTIVE' && !credential) throw new Error('ACTIVE_ACCOUNT_REQUIRES_CREDENTIAL');
    if (user.status === 'ACTIVE' && credential.status !== 'ACTIVE') throw new Error('ACTIVE_ACCOUNT_REQUIRES_ACTIVE_CREDENTIAL');
  }
  return true;
}

function assertD26Integrity(admin, tecnicoRoleId) {
  assertSingleRolePerAccount(admin);
  const technicianByUser = new Map();
  for (const technician of admin.technicians.values()) {
    if (!technician.usuarioId || !admin.users.has(technician.usuarioId)) {
      throw new Error('TECHNICIAN_WITHOUT_GOS_ACCOUNT');
    }
    if (admin.users.get(technician.usuarioId).roleId !== tecnicoRoleId) {
      throw new Error('TECHNICIAN_ACCOUNT_MISSING_TECHNICO_ROLE');
    }
    if (technicianByUser.has(technician.usuarioId)) {
      throw new Error('MULTIPLE_TECHNICIANS_FOR_ACCOUNT');
    }
    technicianByUser.set(technician.usuarioId, technician.tecnicoId);
  }
  for (const user of admin.users.values()) {
    if (user.roleId === tecnicoRoleId && !technicianByUser.has(user.usuarioId)) {
      throw new Error('TECHNICO_ROLE_WITHOUT_PROFILE');
    }
  }
  return true;
}

function createProvisioningFixture(options = {}) {
  const admin = {
    users: new Map(),
    technicians: new Map(),
    roles: new Map((options.roles || [{ roleId: 'ROLE-TECNICO', name: 'Técnico', status: 'ACTIVE' }]).map(role => [role.roleId, { ...role } ])),
    requestFingerprints: new Map(),
    prepareCalls: 0,
    activateCalls: 0,
    async prepareTechnician(command) {
      this.prepareCalls++;
      const fingerprint = JSON.stringify(command);
      const previous = this.requestFingerprints.get(command.requestId);
      if (previous && previous !== fingerprint) throw new Error('IDEMPOTENCY_KEY_REUSED');
      this.requestFingerprints.set(command.requestId, fingerprint);
      const role = this.roles.get(command.tecnicoRoleId);
      if (!role || role.status !== 'ACTIVE') throw new Error('TECHNICO_ROLE_NOT_ACTIVE');

      const existing = [...this.technicians.values()].find(
        row => row.tecnicoId === command.technicianId
      );
      if (existing) {
        if (existing.requestId !== command.requestId) throw new Error('TECHNICIAN_ID_CONFLICT');
        return { usuarioId: existing.usuarioId, tecnicoId: existing.tecnicoId };
      }

      const username = normalizeUsername(command.username);
      if ([...this.users.values()].some(row => row.username === username)) {
        throw new Error('USERNAME_CONFLICT');
      }
      const usuarioId = `USR-${this.users.size + 1}`;
      const user = {
        usuarioId, username, fullName: command.fullName,
        status: 'PROVISIONING', roleId: null, requestId: command.requestId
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
      const role = this.roles.get(command.tecnicoRoleId);
      if (!role || role.status !== 'ACTIVE') throw new Error('TECHNICO_ROLE_NOT_ACTIVE');
      if (options.failActivation) throw new Error('ADMIN_ACTIVATION_FAILED');

      // Owner-local atomic transition: no intermediate active-without-role state.
      user.roleId = command.tecnicoRoleId;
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
        credentialId: `CRD-${this.credentials.size + 1}`,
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
  assert.equal(fixture.admin.users.get('USR-1').roleId, 'ROLE-TECNICO');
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
  assert.equal(fixture.admin.users.get('USR-1').roleId, null);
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
  assert.equal(fixture.admin.users.get('USR-1').roleId, null);
  fixture.admin.activateTechnician = async function(command) {
    this.activateCalls++;
    const user = this.users.get(command.usuarioId);
    const technician = this.technicians.get(command.tecnicoId);
    user.roleId = command.tecnicoRoleId;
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

test('DATA-169 R2: Admin rejects unknown or inactive RoleID before creating an account', async () => {
  const unknownFixture = createProvisioningFixture();
  await assert.rejects(
    provisionTechnician({ ...request, tecnicoRoleId: 'ROLE-MISSING' }, 'synthetic-password', unknownFixture.ports),
    /TECHNICO_ROLE_NOT_ACTIVE/
  );
  const inactiveFixture = createProvisioningFixture();
  inactiveFixture.admin.roles.get('ROLE-TECNICO').status = 'INACTIVE';
  await assert.rejects(
    provisionTechnician(request, 'synthetic-password', inactiveFixture.ports),
    /TECHNICO_ROLE_NOT_ACTIVE/
  );
  assert.equal(unknownFixture.admin.users.size, 0);
  assert.equal(inactiveFixture.admin.users.size, 0);
  assert.equal(unknownFixture.auth.ensureCalls, 0);
  assert.equal(inactiveFixture.auth.ensureCalls, 0);
});

test('DATA-169 R2: role deactivation during provisioning blocks activation and recovers idempotently', async () => {
  const fixture = createProvisioningFixture();
  const ensureCredential = fixture.auth.ensureCredential;
  let roleDeactivated = false;
  fixture.auth.ensureCredential = async function(command) {
    const result = await ensureCredential.call(this, command);
    if (!roleDeactivated) {
      fixture.admin.roles.get('ROLE-TECNICO').status = 'INACTIVE';
      roleDeactivated = true;
    }
    return result;
  };
  await assert.rejects(provisionTechnician(request, 'synthetic-password', fixture.ports), /TECHNICO_ROLE_NOT_ACTIVE/);
  assert.equal(fixture.admin.users.get('USR-1').status, 'PROVISIONING');
  assert.equal(fixture.auth.credentials.size, 1);
  fixture.admin.roles.get('ROLE-TECNICO').status = 'ACTIVE';
  const result = await provisionTechnician(request, 'synthetic-password', fixture.ports);
  assert.equal(result.status, 'success');
  assert.equal(fixture.admin.users.size, 1);
  assert.equal(fixture.admin.technicians.size, 1);
  assert.equal(fixture.auth.credentials.size, 1);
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
    roleId: 'ROLE-TECNICO', requestId: 'REQ-ORPHAN'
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
    roleId: 'ROLE-TECNICO', requestId: 'REQ-1'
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
    roleId: 'ROLE-OTHER', requestId: 'REQ-1'
  });
  fixture.admin.technicians.set('TEC-1', { tecnicoId: 'TEC-1', usuarioId: 'USR-1' });
  assert.throws(
    () => assertD26Integrity(fixture.admin, 'ROLE-TECNICO'),
    /TECHNICIAN_ACCOUNT_MISSING_TECHNICO_ROLE/
  );
});


function projectFrontendRole(user) {
  if (!user || typeof user.roleId !== 'string' || !user.roleId.trim()) throw new Error('USER_ROLE_REQUIRED');
  return { usuarioId: user.usuarioId, roleId: user.roleId };
}

test('DATA-169 D27: one account stores one scalar RoleID, not a role collection', async () => {
  const fixture = createProvisioningFixture();
  await provisionTechnician(request, 'synthetic-password', fixture.ports);
  const user = fixture.admin.users.get('USR-1');
  assert.equal(user.roleId, 'ROLE-TECNICO');
  assert.equal(Object.hasOwn(user, 'roleIds'), false);
  assert.equal(Object.hasOwn(user, 'roles'), false);
});

test('DATA-169 D27: rejects multiple-role payloads instead of silently merging them', () => {
  assert.throws(() => projectFrontendRole({ usuarioId: 'USR-1', roleId: ['ROLE-A', 'ROLE-B'] }), /USER_ROLE_REQUIRED/);
});

test('DATA-169 D27: frontend projection receives only the single RoleID needed for UI configuration', () => {
  assert.deepEqual(projectFrontendRole({ usuarioId: 'USR-1', roleId: 'ROLE-CONFIGURABLE', internalNotes: 'not projected' }), { usuarioId: 'USR-1', roleId: 'ROLE-CONFIGURABLE' });
});

test('DATA-169 D27: integrity contract rejects a role collection', async () => {
  const fixture = createProvisioningFixture();
  await provisionTechnician(request, 'synthetic-password', fixture.ports);
  fixture.admin.users.get('USR-1').roleId = ['ROLE-TECNICO', 'ROLE-OTHER'];
  assert.throws(() => assertD26Integrity(fixture.admin, 'ROLE-TECNICO'), /ACTIVE_ACCOUNT_REQUIRES_SINGLE_ROLE/);
});


test('DATA-169 D27: every active account must have exactly one scalar RoleID', () => {
  const fixture = createProvisioningFixture();
  fixture.admin.users.set('USR-NO-ROLE', {
    usuarioId: 'USR-NO-ROLE', username: 'no-role', status: 'ACTIVE', roleId: null
  });
  assert.throws(() => assertSingleRolePerAccount(fixture.admin), /ACTIVE_ACCOUNT_REQUIRES_SINGLE_ROLE/);
});

test('DATA-169 D27: provisioning account may temporarily have no RoleID', () => {
  const fixture = createProvisioningFixture();
  fixture.admin.users.set('USR-PENDING', {
    usuarioId: 'USR-PENDING', username: 'pending', status: 'PROVISIONING', roleId: null
  });
  assert.equal(assertSingleRolePerAccount(fixture.admin), true);
});

test('DATA-169 D27: rejects legacy role collections on any account', () => {
  const fixture = createProvisioningFixture();
  fixture.admin.users.set('USR-MULTI', {
    usuarioId: 'USR-MULTI', username: 'multi', status: 'ACTIVE',
    roleId: 'ROLE-A', roleIds: ['ROLE-A', 'ROLE-B']
  });
  assert.throws(() => assertSingleRolePerAccount(fixture.admin), /ACCOUNT_ROLE_COLLECTION_NOT_ALLOWED/);
});


function resolveFrontendPermissions(user, roles, permissions) {
  const { roleId } = projectFrontendRole(user);
  const role = roles.find(item => item.roleId === roleId && item.status === 'ACTIVE');
  if (!role) return [];
  return permissions
    .filter(item => item.roleId === roleId && item.status === 'ACTIVE')
    .map(item => ({ module: item.module, action: item.action }));
}

test('DATA-169 D27: frontend resolves permissions dynamically by RoleID, not role name', () => {
  const user = { usuarioId: 'USR-UI', roleId: 'ROLE-CUSTOM-01' };
  const roles = [{ roleId: 'ROLE-CUSTOM-01', name: 'Coordinación', status: 'ACTIVE' }];
  const permissions = [
    { roleId: 'ROLE-CUSTOM-01', module: 'Agenda', action: 'view', status: 'ACTIVE' },
    { roleId: 'ROLE-CUSTOM-01', module: 'Reportes', action: 'export', status: 'ACTIVE' },
    { roleId: 'ROLE-OTHER', module: 'Admin', action: 'manage', status: 'ACTIVE' }
  ];
  assert.deepEqual(resolveFrontendPermissions(user, roles, permissions), [
    { module: 'Agenda', action: 'view' },
    { module: 'Reportes', action: 'export' }
  ]);
});

test('DATA-169 D27: inactive or unknown RoleID produces no configured UI permissions', () => {
  const permissions = [{ roleId: 'ROLE-OFF', module: 'Admin', action: 'manage', status: 'ACTIVE' }];
  assert.deepEqual(
    resolveFrontendPermissions(
      { usuarioId: 'USR-UI', roleId: 'ROLE-OFF' },
      [{ roleId: 'ROLE-OFF', name: 'Old label', status: 'INACTIVE' }],
      permissions
    ),
    []
  );
  assert.deepEqual(
    resolveFrontendPermissions(
      { usuarioId: 'USR-UI', roleId: 'ROLE-MISSING' },
      [],
      permissions
    ),
    []
  );
});

test('DATA-169 D27: GOS-Auth credential command never receives RoleID or UI permissions', async () => {
  const fixture = createProvisioningFixture();
  let authCommand;
  const original = fixture.auth.ensureCredential;
  fixture.auth.ensureCredential = async function(command) {
    authCommand = command;
    return original.call(this, command);
  };
  await provisionTechnician(request, 'synthetic-password', fixture.ports);
  assert.deepEqual(Object.keys(authCommand).sort(), ['password', 'requestId', 'usuarioId']);
  assert.equal(Object.hasOwn(authCommand, 'tecnicoRoleId'), false);
  assert.equal(Object.hasOwn(authCommand, 'permissions'), false);
});


test('DATA-169 R2: ACTIVE accounts require an active credential; PROVISIONING may await Auth', async () => {
  const fixture = createProvisioningFixture();
  fixture.admin.users.set('USR-PENDING', {
    usuarioId: 'USR-PENDING', username: 'pending', status: 'PROVISIONING', roleId: null
  });
  assert.equal(assertAdminAuthIntegrity(fixture.admin, fixture.auth), true);
  await provisionTechnician(request, 'synthetic-password', fixture.ports);
  assert.equal(assertAdminAuthIntegrity(fixture.admin, fixture.auth), true);
  const provisionedUser = [...fixture.admin.users.values()].find(user => user.requestId === request.requestId);
  fixture.auth.credentials.delete(provisionedUser.usuarioId);
  assert.throws(() => assertAdminAuthIntegrity(fixture.admin, fixture.auth), /ACTIVE_ACCOUNT_REQUIRES_CREDENTIAL/);
});

test('DATA-169 R2: rejects credentials whose UsuarioID has no Admin account', () => {
  const fixture = createProvisioningFixture();
  fixture.auth.credentials.set('USR-MISSING', {
    credentialId: 'CRD-ORPHAN', usuarioId: 'USR-MISSING', passwordDigest: 'synthetic:digest', status: 'ACTIVE'
  });
  assert.throws(() => assertAdminAuthIntegrity(fixture.admin, fixture.auth), /CREDENTIAL_WITHOUT_ACCOUNT/);
});

test('DATA-169 R2: CredentialID is independent from UsuarioID', () => {
  const fixture = createProvisioningFixture();
  fixture.admin.users.set('USR-1', {
    usuarioId: 'USR-1', username: 'user', status: 'PROVISIONING', roleId: null
  });
  fixture.auth.credentials.set('USR-1', {
    credentialId: 'CRED-1', usuarioId: 'USR-1', passwordDigest: 'synthetic:digest', status: 'ACTIVE'
  });
  assert.equal(assertAdminAuthIntegrity(fixture.admin, fixture.auth), true);
});

test('DATA-169 R2: rejects multiple credentials associated with one UsuarioID', () => {
  const fixture = createProvisioningFixture();
  fixture.admin.users.set('USR-1', {
    usuarioId: 'USR-1', username: 'user', status: 'PROVISIONING', roleId: null
  });
  fixture.auth.credentials.set('USR-1', { credentialId: 'CRED-1', usuarioId: 'USR-1', passwordDigest: 'synthetic:one', status: 'ACTIVE' });
  fixture.auth.credentials.set('USR-1-DUP', { credentialId: 'CRED-2', usuarioId: 'USR-1', passwordDigest: 'synthetic:two', status: 'ACTIVE' });
  assert.throws(() => assertAdminAuthIntegrity(fixture.admin, fixture.auth), /MULTIPLE_CREDENTIALS_FOR_ACCOUNT/);
});

test('DATA-169 R2: ACTIVE account rejects an inactive credential', () => {
  const fixture = createProvisioningFixture();
  fixture.admin.users.set('USR-1', {
    usuarioId: 'USR-1', username: 'user', status: 'ACTIVE', roleId: 'ROLE-TECNICO'
  });
  fixture.auth.credentials.set('USR-1', {
    credentialId: 'CRD-1', usuarioId: 'USR-1', passwordDigest: 'synthetic:digest', status: 'INACTIVE'
  });
  assert.throws(() => assertAdminAuthIntegrity(fixture.admin, fixture.auth), /ACTIVE_ACCOUNT_REQUIRES_ACTIVE_CREDENTIAL/);
});

test('DATA-169 R2: custom RoleID is resolved from the configurable Admin catalog', async () => {
  const customRoleId = 'ROLE-CUSTOM-OPS';
  const fixture = createProvisioningFixture({
    roles: [{ roleId: customRoleId, name: 'Operación de campo', status: 'ACTIVE' }]
  });
  const customRequest = {
    ...request, requestId: 'REQ-CUSTOM-ROLE', technicianId: 'TEC-CUSTOM',
    tecnicoRoleId: customRoleId
  };
  const result = await provisionTechnician(customRequest, 'synthetic-password', fixture.ports);
  assert.equal(result.status, 'success');
  assert.equal(fixture.admin.users.get('USR-1').roleId, customRoleId);
});

test('DATA-169 R2: Admin command allowlists exclude password and credential fields', async () => {
  const fixture = createProvisioningFixture();
  let prepareCommand;
  let activateCommand;
  const prepare = fixture.admin.prepareTechnician;
  const activate = fixture.admin.activateTechnician;
  fixture.admin.prepareTechnician = async function(command) {
    prepareCommand = command;
    return prepare.call(this, command);
  };
  fixture.admin.activateTechnician = async function(command) {
    activateCommand = command;
    return activate.call(this, command);
  };
  await provisionTechnician(request, 'synthetic-password', fixture.ports);
  assert.deepEqual(Object.keys(prepareCommand).sort(), [
    'baseSectorId', 'fullName', 'requestId', 'technicianId', 'tecnicoRoleId', 'username'
  ]);
  assert.deepEqual(Object.keys(activateCommand).sort(), [
    'requestId', 'tecnicoId', 'tecnicoRoleId', 'usuarioId'
  ]);
  for (const command of [prepareCommand, activateCommand]) {
    assert.equal(Object.hasOwn(command, 'password'), false);
    assert.equal(Object.hasOwn(command, 'passwordHash'), false);
    assert.equal(Object.hasOwn(command, 'passwordDigest'), false);
  }
});

test('DATA-169 R2: account RoleID must reference a catalog entry', () => {
  const fixture = createProvisioningFixture();
  fixture.admin.users.set('USR-UNKNOWN-ROLE', {
    usuarioId: 'USR-UNKNOWN-ROLE', username: 'unknown-role',
    status: 'ACTIVE', roleId: 'ROLE-NOT-IN-CATALOG'
  });
  assert.throws(
    () => assertAdminAuthIntegrity(fixture.admin, fixture.auth),
    /USER_ROLE_REFERENCE_MISSING/
  );
});

test('DATA-169 R2: CredentialID primary keys must be unique', () => {
  const fixture = createProvisioningFixture();
  fixture.admin.users.set('USR-1', {
    usuarioId: 'USR-1', username: 'one', status: 'PROVISIONING', roleId: null
  });
  fixture.admin.users.set('USR-2', {
    usuarioId: 'USR-2', username: 'two', status: 'PROVISIONING', roleId: null
  });
  fixture.auth.credentials.set('USR-1', {
    credentialId: 'CRD-DUP', usuarioId: 'USR-1', passwordDigest: 'synthetic:one', status: 'ACTIVE'
  });
  fixture.auth.credentials.set('USR-2', {
    credentialId: 'CRD-DUP', usuarioId: 'USR-2', passwordDigest: 'synthetic:two', status: 'ACTIVE'
  });
  assert.throws(
    () => assertAdminAuthIntegrity(fixture.admin, fixture.auth),
    /CREDENTIAL_ID_DUPLICATE/
  );
});

test('DATA-169 R2: frontend RoleID projection never exposes credential material', async () => {
  const fixture = createProvisioningFixture();
  await provisionTechnician(request, 'synthetic-password', fixture.ports);
  const projected = projectFrontendRole(fixture.admin.users.get('USR-1'));
  assert.deepEqual(projected, { usuarioId: 'USR-1', roleId: 'ROLE-TECNICO' });
  assert.equal(Object.hasOwn(projected, 'passwordDigest'), false);
  assert.equal(Object.hasOwn(projected, 'password'), false);
});


test('DATA-169 R2: username uniqueness uses NFC, trim and case-insensitive canonical form', async () => {
  const fixture = createProvisioningFixture();
  const firstRequest = {
    ...request, requestId: 'REQ-NFC-001', technicianId: 'TEC-NFC-001',
    username: '  TÉCNICO.DEMO  '
  };
  await provisionTechnician(firstRequest, 'synthetic-password', fixture.ports);
  assert.equal(fixture.admin.users.get('USR-1').username, 'técnico.demo');
  const canonicallyEquivalentRequest = {
    ...request, requestId: 'REQ-NFC-002', technicianId: 'TEC-NFC-002',
    username: 'te\u0301cnico.demo'
  };
  await assert.rejects(
    provisionTechnician(canonicallyEquivalentRequest, 'synthetic-password', fixture.ports),
    /USERNAME_CONFLICT/
  );
  assert.equal(fixture.admin.users.size, 1);
  assert.equal(normalizeUsername('  TÉCNICO.DEMO  '), normalizeUsername('te\u0301cnico.demo'));
});
