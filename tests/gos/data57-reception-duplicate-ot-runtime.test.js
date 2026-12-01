const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createAppsScriptEnvironment}=require('./mocks/apps-script');
const root=path.resolve(__dirname,'../..');
const core=fs.readFileSync(path.join(root,'services/gos/gos-core.js'),'utf8');

test('DATA-57 runtime: duplicate OT identifiers cause reception details to update only the first matching OT',()=>{
 const env=createAppsScriptEnvironment(core);
 const orders=env.context.findOrCreateSheet('Ordenes',['ID','Estado']);
 orders.appendRow(['OI-OT-DUP','Pendiente']);
 const ots=env.context.findOrCreateSheet('Ordenes_Trabajo',['ID','OI_ID','Estado','Fotos','Danos','CalidadCheck']);
 ots.appendRow(['OT-DUP','OI-OT-DUP','Recepción','','','']);
 ots.appendRow(['OT-DUP','OI-OT-DUP','En progreso','foto-anterior','','']);

 const result=env.context.handleSaveVehicleReception({
  orderId:'OI-OT-DUP',
  otId:'OT-DUP',
  tecnico:'Técnico de prueba',
  fotos:{vista_frontal:'foto-nueva'},
  danos:{},
  calidadCheck:{}
 });
 const receptions=env.context.findOrCreateSheet('RecepcionVehiculos');
 assert.equal(result.status,'success');
 assert.equal(receptions.getLastRow(),2);
 assert.equal(ots.rows[1][2],'Vehículo recibido');
 assert.equal(ots.rows[1][3],JSON.stringify({vista_frontal:'foto-nueva'}));
 assert.equal(ots.rows[2][2],'En progreso');
 assert.equal(ots.rows[2][3],'foto-anterior');
});
