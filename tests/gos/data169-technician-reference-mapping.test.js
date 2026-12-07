const test = require('node:test');
const assert = require('node:assert/strict');

/**
 * DATA-169 reference mapper for legacy technician-name references.
 * It never guesses: only one normalized-name candidate resolves to TecnicoID.
 * Ambiguous and missing references are quarantined for human reconciliation.
 */
function normalizeTechnicianName(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLocaleLowerCase('es-HN')
    .replace(/\s+/g, ' ');
}

function mapLegacyTechnicianReferences(technicians, references) {
  const index = new Map();
  for (const technician of technicians) {
    if (!technician.TecnicoID || !technician.Nombre) continue;
    const key = normalizeTechnicianName(technician.Nombre);
    if (!key) continue;
    const ids = index.get(key) || new Set();
    ids.add(technician.TecnicoID);
    index.set(key, ids);
  }

  const resolved = [];
  const quarantine = [];
  for (const reference of references) {
    const key = normalizeTechnicianName(reference.tecnicoNombre);
    const candidates = key ? [...(index.get(key) || [])] : [];
    if (candidates.length === 1) {
      resolved.push({ ...reference, TecnicoID: candidates[0], legacyName: reference.tecnicoNombre });
    } else {
      quarantine.push({
        ...reference,
        motivo: candidates.length > 1 ? 'AMBIGUOUS_TECHNICIAN_NAME' : 'TECHNICIAN_NOT_FOUND',
        candidatos: candidates
      });
    }
  }
  return { resolved, quarantine };
}

test('DATA-169 mapping: unique normalized name resolves to stable TecnicoID', () => {
  const result = mapLegacyTechnicianReferences(
    [{ TecnicoID: 'TEC-001', Nombre: 'José  Pérez' }],
    [{ referenciaId: 'OT-1', tecnicoNombre: ' jose pérez ' }]
  );
  assert.equal(result.resolved[0].TecnicoID, 'TEC-001');
  assert.equal(result.quarantine.length, 0);
});

test('DATA-169 mapping: duplicate display names are quarantined, never guessed', () => {
  const result = mapLegacyTechnicianReferences(
    [
      { TecnicoID: 'TEC-001', Nombre: 'Carlos López' },
      { TecnicoID: 'TEC-002', Nombre: 'Carlos Lopez' }
    ],
    [{ referenciaId: 'OT-2', tecnicoNombre: 'Carlos López' }]
  );
  assert.equal(result.resolved.length, 0);
  assert.equal(result.quarantine[0].motivo, 'AMBIGUOUS_TECHNICIAN_NAME');
  assert.deepEqual(result.quarantine[0].candidatos.sort(), ['TEC-001', 'TEC-002']);
});

test('DATA-169 mapping: missing and blank names are quarantined', () => {
  const result = mapLegacyTechnicianReferences(
    [{ TecnicoID: 'TEC-001', Nombre: 'Técnico Uno' }],
    [
      { referenciaId: 'OT-3', tecnicoNombre: 'Nombre desconocido' },
      { referenciaId: 'OT-4', tecnicoNombre: '   ' }
    ]
  );
  assert.equal(result.resolved.length, 0);
  assert.equal(result.quarantine.length, 2);
  assert.ok(result.quarantine.every(row => row.motivo === 'TECHNICIAN_NOT_FOUND'));
});

test('DATA-169 mapping: references preserve source fields and IDs are not derived from names', () => {
  const source = { referenciaId: 'SIG-9', tecnicoNombre: 'Técnico Dos', fecha: '2026-12-01' };
  const result = mapLegacyTechnicianReferences(
    [{ TecnicoID: 'opaque-id-77', Nombre: 'Técnico Dos' }],
    [source]
  );
  assert.deepEqual(result.resolved[0], {
    ...source,
    TecnicoID: 'opaque-id-77',
    legacyName: 'Técnico Dos'
  });
  assert.equal(result.resolved[0].TecnicoID.includes('tecnico-dos'), false);
});

test('DATA-169 mapping: repeated catalog rows with the same stable ID do not create false ambiguity', () => {
  const result = mapLegacyTechnicianReferences(
    [
      { TecnicoID: 'TEC-003', Nombre: 'Ana Ruiz' },
      { TecnicoID: 'TEC-003', Nombre: ' ANA   RUIZ ' }
    ],
    [{ referenciaId: 'OT-5', tecnicoNombre: 'Ana Ruiz' }]
  );
  assert.equal(result.resolved[0].TecnicoID, 'TEC-003');
  assert.equal(result.quarantine.length, 0);
});


/**
 * Builds a deterministic, read-only migration preview.
 * Duplicate source reference IDs are quarantined as a group so a later
 * migration cannot silently update the same historical record twice.
 * This helper never writes to a repository, spreadsheet, or runtime store.
 */
function buildTechnicianMigrationPreview(technicians, references, options = {}) {
  const referenceIdField = options.referenceIdField || 'referenciaId';
  const nameField = options.nameField || 'tecnicoNombre';
  const counts = new Map();

  for (const reference of references) {
    const id = String(reference?.[referenceIdField] || '').trim();
    if (id) counts.set(id, (counts.get(id) || 0) + 1);
  }

  const resolved = [];
  const quarantine = [];
  const seen = new Set();

  for (const reference of references) {
    const referenceId = String(reference?.[referenceIdField] || '').trim();
    if (!referenceId) {
      quarantine.push({ ...reference, motivo: 'REFERENCE_ID_REQUIRED', candidatos: [] });
      continue;
    }
    if ((counts.get(referenceId) || 0) > 1) {
      if (!seen.has(referenceId)) {
        quarantine.push({
          ...reference,
          motivo: 'DUPLICATE_REFERENCE_ID',
          candidatos: []
        });
        seen.add(referenceId);
      }
      continue;
    }

    const mapped = mapLegacyTechnicianReferences(
      technicians,
      [{ ...reference, tecnicoNombre: reference[nameField] }]
    );
    if (mapped.resolved.length === 1) {
      const row = { ...mapped.resolved[0] };
      if (nameField !== 'tecnicoNombre') {
        delete row.tecnicoNombre;
        row[nameField] = reference[nameField];
      }
      resolved.push(row);
    } else {
      quarantine.push(mapped.quarantine[0]);
    }
  }

  return {
    mode: 'DRY_RUN',
    writesPerformed: 0,
    summary: {
      total: references.length,
      resolved: resolved.length,
      quarantined: quarantine.length
    },
    resolved,
    quarantine
  };
}

test('DATA-169 migration preview: duplicate source reference IDs are quarantined', () => {
  const references = [
    { referenciaId: 'OT-10', tecnicoNombre: 'Ana Ruiz', estado: 'A' },
    { referenciaId: 'OT-10', tecnicoNombre: 'Ana Ruiz', estado: 'B' }
  ];
  const preview = buildTechnicianMigrationPreview(
    [{ TecnicoID: 'TEC-10', Nombre: 'Ana Ruiz' }],
    references
  );
  assert.equal(preview.mode, 'DRY_RUN');
  assert.equal(preview.writesPerformed, 0);
  assert.deepEqual(preview.summary, { total: 2, resolved: 0, quarantined: 1 });
  assert.equal(preview.quarantine[0].motivo, 'DUPLICATE_REFERENCE_ID');
});

test('DATA-169 migration preview: missing reference IDs are quarantined', () => {
  const preview = buildTechnicianMigrationPreview(
    [{ TecnicoID: 'TEC-10', Nombre: 'Ana Ruiz' }],
    [{ tecnicoNombre: 'Ana Ruiz' }]
  );
  assert.equal(preview.resolved.length, 0);
  assert.equal(preview.quarantine[0].motivo, 'REFERENCE_ID_REQUIRED');
});

test('DATA-169 migration preview: custom source field is preserved', () => {
  const preview = buildTechnicianMigrationPreview(
    [{ TecnicoID: 'TEC-11', Nombre: 'Luis Paz' }],
    [{ id: 'SIG-11', tecnicoAsignado: 'Luis Paz', fecha: '2026-12-07' }],
    { referenceIdField: 'id', nameField: 'tecnicoAsignado' }
  );
  assert.equal(preview.resolved[0].TecnicoID, 'TEC-11');
  assert.equal(preview.resolved[0].tecnicoAsignado, 'Luis Paz');
  assert.equal(preview.resolved[0].fecha, '2026-12-07');
  assert.equal(Object.hasOwn(preview.resolved[0], 'tecnicoNombre'), false);
});

test('DATA-169 migration preview: source arrays and rows are not mutated', () => {
  const technicians = [{ TecnicoID: 'TEC-12', Nombre: 'Marta Gil' }];
  const references = [{ referenciaId: 'OT-12', tecnicoNombre: 'Marta Gil' }];
  const beforeTechnicians = JSON.stringify(technicians);
  const beforeReferences = JSON.stringify(references);
  const preview = buildTechnicianMigrationPreview(technicians, references);
  assert.equal(preview.resolved[0].TecnicoID, 'TEC-12');
  assert.equal(JSON.stringify(technicians), beforeTechnicians);
  assert.equal(JSON.stringify(references), beforeReferences);
});
