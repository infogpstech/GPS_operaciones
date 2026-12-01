const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createAppsScriptEnvironment}=require('./mocks/apps-script');
const root=path.resolve(__dirname,'../..');
const core=fs.readFileSync(path.join(root,'services/gos/gos-core.js'),'utf8');

test('DATA-52 runtime: vehicle history retains only the last reception photos for an order',()=>{
 const env=createAppsScriptEnvironment(core);
 const orders=env.context.findOrCreateSheet('Ordenes',['ID','VIN','Fecha','Tipo Trabajo','Técnico Asignado','Dirección','Sector','Marca','Modelo','Año','Color','Placa','Motor','Clasificación Vehículo','Estado']);
 orders.appendRow(['OI-HISTORY','VIN-HISTORY','2026-12-01','Instalación','Técnico','Dirección','Centro','Marca','Modelo','2024','Negro','ABC123','MOTOR','Sedán','Vehículo recibido']);
 const receptions=env.context.findOrCreateSheet('RecepcionVehiculos',['ID','OrdenID','Tecnico','FechaHora','Sector','ClienteInfo','VehiculoInfo','Fotos','Danos','CalidadCheck']);
 receptions.appendRow(['REC-1','OI-HISTORY','Técnico','2026-12-01T10:00:00Z','Centro','','','{"vista_frontal":"foto-primera"}','','']);
 receptions.appendRow(['REC-2','OI-HISTORY','Técnico','2026-12-01T11:00:00Z','Centro','','','{"vista_frontal":"foto-segunda"}','','']);

 const result=env.context.handleGetVehicleHistory({vin:'VIN-HISTORY'});
 assert.equal(result.status,'success');
 assert.equal(result.history.length,1);
 assert.equal(result.history[0].id,'OI-HISTORY');
 assert.equal(result.history[0].fotos.frontal,'foto-segunda');
 assert.notEqual(result.history[0].fotos.frontal,'foto-primera');
});
