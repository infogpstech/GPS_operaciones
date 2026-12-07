const test = require('node:test');
const assert = require('node:assert/strict');

/**
 * D25 reference behavior using TecnicoID as the sole assignment subject key.
 * Dates are ISO calendar dates already normalized by the configured GOS
 * operational timezone. This harness deliberately does not choose that zone.
 */
function validateTechnician(technician) {
  if (!technician || typeof technician.TecnicoID !== 'string' || !technician.TecnicoID.trim()) {
    throw new Error('TECNICO_ID_REQUIRED');
  }
  if (typeof technician.SectorBaseID !== 'string' || !technician.SectorBaseID.trim()) {
    throw new Error('BASE_SECTOR_REQUIRED');
  }
}

function effectiveEnd(assignment) {
  if (assignment.Estado === 'CANCELLED') return null;
  if (assignment.Estado === 'CLOSED') {
    if (!assignment.FechaCierre) throw new Error('CLOSED_ASSIGNMENT_WITHOUT_CLOSE_DATE');
    return assignment.FechaCierre;
  }
  return assignment.FechaFin;
}

function intervalsOverlap(aStart, aEnd, bStart, bEnd) {
  // D25 end dates are inclusive.
  return aStart <= bEnd && bStart <= aEnd;
}

function createTemporaryAssignment(technician, input, existing) {
  validateTechnician(technician);
  for (const key of ['AsignacionTemporalID', 'SectorDestinoID', 'FechaInicio', 'FechaFin', 'Motivo']) {
    if (typeof input[key] !== 'string' || !input[key].trim()) {
      throw new Error(`REQUIRED_${key.toUpperCase()}`);
    }
  }
  if (input.FechaInicio > input.FechaFin) throw new Error('INVALID_DATE_RANGE');
  const duplicateId = existing.some(row => row.AsignacionTemporalID === input.AsignacionTemporalID);
  if (duplicateId) throw new Error('ASSIGNMENT_ID_CONFLICT');

  const conflict = existing.some(row => {
    if (row.TecnicoID !== technician.TecnicoID) return false;
    const end = effectiveEnd(row);
    if (!end) return false;
    return intervalsOverlap(input.FechaInicio, input.FechaFin, row.FechaInicio, end);
  });
  if (conflict) throw new Error('TEMPORARY_ASSIGNMENT_OVERLAP');

  return {
    AsignacionTemporalID: input.AsignacionTemporalID,
    TecnicoID: technician.TecnicoID,
    SectorDestinoID: input.SectorDestinoID,
    FechaInicio: input.FechaInicio,
    FechaFin: input.FechaFin,
    Motivo: input.Motivo.trim(),
    Estado: input.FechaInicio > input.hoy ? 'SCHEDULED' : 'ACTIVE',
    FechaCierre: null,
    MotivoCierre: null
  };
}

function closeTemporaryAssignment(assignment, closeDate, reason) {
  if (!assignment || !assignment.AsignacionTemporalID) throw new Error('ASSIGNMENT_NOT_FOUND');
  if (assignment.Estado === 'CLOSED' || assignment.Estado === 'CANCELLED') {
    throw new Error('ASSIGNMENT_NOT_OPEN');
  }
  if (typeof closeDate !== 'string' || !closeDate.trim()) throw new Error('CLOSE_DATE_REQUIRED');
  if (typeof reason !== 'string' || !reason.trim()) throw new Error('CLOSE_REASON_REQUIRED');
  if (closeDate < assignment.FechaInicio || closeDate > assignment.FechaFin) {
    throw new Error('CLOSE_DATE_OUT_OF_RANGE');
  }
  return { ...assignment, Estado: 'CLOSED', FechaCierre: closeDate, MotivoCierre: reason.trim() };
}

function resolveEffectiveSector(technician, assignments, asOf) {
  validateTechnician(technician);
  if (typeof asOf !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(asOf)) {
    throw new Error('INVALID_AS_OF_DATE');
  }
  const current = assignments.filter(row => {
    if (row.TecnicoID !== technician.TecnicoID) return false;
    if (row.Estado === 'CANCELLED') return false;
    const end = row.Estado === 'CLOSED' ? row.FechaCierre : row.FechaFin;
    if (!end) throw new Error('INVALID_ASSIGNMENT_END');
    return row.FechaInicio <= asOf && asOf <= end;
  });
  if (current.length > 1) throw new Error('AMBIGUOUS_EFFECTIVE_SECTOR');
  if (current.length === 0) {
    return { Sector: technician.SectorBaseID, SectorBaseID: technician.SectorBaseID, temporal: false };
  }
  return {
    Sector: current[0].SectorDestinoID,
    SectorBaseID: technician.SectorBaseID,
    temporal: true,
    AsignacionTemporalID: current[0].AsignacionTemporalID,
    FechaInicio: current[0].FechaInicio,
    FechaFin: current[0].FechaFin
  };
}

const technician = { TecnicoID: 'TEC-D25-01', SectorBaseID: 'SEC-BASE' };
const assignment = (overrides = {}) => ({
  AsignacionTemporalID: 'ASG-1',
  TecnicoID: technician.TecnicoID,
  SectorDestinoID: 'SEC-TEMP',
  FechaInicio: '2026-12-10',
  FechaFin: '2026-12-12',
  Motivo: 'Cobertura temporal',
  Estado: 'SCHEDULED',
  FechaCierre: null,
  MotivoCierre: null,
  ...overrides
});

test('D25: no temporal assignment resolves to the technician base sector', () => {
  assert.deepEqual(
    resolveEffectiveSector(technician, [], '2026-12-11'),
    { Sector: 'SEC-BASE', SectorBaseID: 'SEC-BASE', temporal: false }
  );
});

test('D25: a scheduled assignment changes the effective sector only inside its inclusive period', () => {
  const rows = [assignment()];
  assert.equal(resolveEffectiveSector(technician, rows, '2026-12-09').Sector, 'SEC-BASE');
  assert.equal(resolveEffectiveSector(technician, rows, '2026-12-10').Sector, 'SEC-TEMP');
  assert.equal(resolveEffectiveSector(technician, rows, '2026-12-12').Sector, 'SEC-TEMP');
  assert.equal(resolveEffectiveSector(technician, rows, '2026-12-13').Sector, 'SEC-BASE');
});

test('D25: assignments are scoped by TecnicoID, not UsuarioID or display name', () => {
  const other = assignment({ TecnicoID: 'TEC-OTHER' });
  const result = resolveEffectiveSector(technician, [other], '2026-12-11');
  assert.equal(result.Sector, 'SEC-BASE');
});

test('D25: overlapping inclusive date ranges for the same TecnicoID are rejected', () => {
  const existing = [assignment()];
  assert.throws(
    () => createTemporaryAssignment(technician, {
      AsignacionTemporalID: 'ASG-2', SectorDestinoID: 'SEC-OTHER',
      FechaInicio: '2026-12-12', FechaFin: '2026-12-15',
      Motivo: 'Segundo apoyo', hoy: '2026-12-01'
    }, existing),
    /TEMPORARY_ASSIGNMENT_OVERLAP/
  );
});

test('D25: the same dates may be assigned to a different TecnicoID', () => {
  const existing = [assignment()];
  const otherTech = { TecnicoID: 'TEC-OTHER', SectorBaseID: 'SEC-OTHER-BASE' };
  const result = createTemporaryAssignment(otherTech, {
    AsignacionTemporalID: 'ASG-2', SectorDestinoID: 'SEC-OTHER-TEMP',
    FechaInicio: '2026-12-10', FechaFin: '2026-12-12',
    Motivo: 'Cobertura independiente', hoy: '2026-12-01'
  }, existing);
  assert.equal(result.TecnicoID, 'TEC-OTHER');
});

test('D25: closing early preserves the base sector and returns to it after close date', () => {
  const closed = closeTemporaryAssignment(assignment({
    Estado: 'ACTIVE',
    FechaInicio: '2026-12-01',
    FechaFin: '2026-12-20'
  }), '2026-12-05', 'Regreso anticipado');
  assert.equal(resolveEffectiveSector(technician, [closed], '2026-12-05').Sector, 'SEC-TEMP');
  assert.equal(resolveEffectiveSector(technician, [closed], '2026-12-06').Sector, 'SEC-BASE');
  assert.equal(closed.MotivoCierre, 'Regreso anticipado');
});

test('D25: missing base sector is an explicit error, never a default sector', () => {
  assert.throws(
    () => resolveEffectiveSector({ TecnicoID: 'TEC-NO-BASE', SectorBaseID: '' }, [], '2026-12-11'),
    /BASE_SECTOR_REQUIRED/
  );
});

test('D25: ambiguous active assignments are rejected rather than choosing a sector silently', () => {
  assert.throws(
    () => resolveEffectiveSector(technician, [
      assignment(),
      assignment({ AsignacionTemporalID: 'ASG-2', SectorDestinoID: 'SEC-OTHER' })
    ], '2026-12-11'),
    /AMBIGUOUS_EFFECTIVE_SECTOR/
  );
});

test('D25: missing close reason and invalid date range are rejected', () => {
  assert.throws(() => closeTemporaryAssignment(assignment(), '2026-12-11', ''), /CLOSE_REASON_REQUIRED/);
  assert.throws(
    () => createTemporaryAssignment(technician, {
      AsignacionTemporalID: 'ASG-2', SectorDestinoID: 'SEC-X',
      FechaInicio: '2026-12-15', FechaFin: '2026-12-10',
      Motivo: 'Invalid', hoy: '2026-12-01'
    }, []),
    /INVALID_DATE_RANGE/
  );
});

test('D25: an early-closed assignment releases later dates for the same technician', () => {
  const closed = assignment({
    Estado: 'CLOSED',
    FechaInicio: '2026-12-01',
    FechaFin: '2026-12-20',
    FechaCierre: '2026-12-05'
  });
  const next = createTemporaryAssignment(technician, {
    AsignacionTemporalID: 'ASG-NEXT',
    SectorDestinoID: 'SEC-NEXT',
    FechaInicio: '2026-12-06',
    FechaFin: '2026-12-10',
    Motivo: 'Nueva cobertura',
    hoy: '2026-12-01'
  }, [closed]);
  assert.equal(next.TecnicoID, technician.TecnicoID);
});

test('D25: cancelled assignments do not reserve a temporal sector interval', () => {
  const cancelled = assignment({ Estado: 'CANCELLED' });
  const next = createTemporaryAssignment(technician, {
    AsignacionTemporalID: 'ASG-REPLACEMENT',
    SectorDestinoID: 'SEC-REPLACEMENT',
    FechaInicio: '2026-12-10',
    FechaFin: '2026-12-12',
    Motivo: 'Reprogramación',
    hoy: '2026-12-01'
  }, [cancelled]);
  assert.equal(next.Estado, 'SCHEDULED');
});
