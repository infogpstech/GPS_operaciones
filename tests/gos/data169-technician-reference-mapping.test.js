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
