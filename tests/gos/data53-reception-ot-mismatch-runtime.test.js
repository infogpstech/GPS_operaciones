const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createAppsScriptEnvironment}=require('./mocks/apps-script');
const root=path.resolve(__dirname,'../..');
const core=fs.readFileSync(path.join(root,'services/gos/gos-core.js'),'utf8');

test('DATA-53 runtime: reception for one OI can update an OT belonging to another OI',()=>{
 const env=createAppsScriptEnvironment(core);
 const orders=env.context.findOrCreateSheet('Ordenes',['ID','Estado']);
 orders.appendRow(['OI-RECEPTION','Pendiente']);
 orders.appendRow(['OI-OTHER','Pendiente']);
 const ots=env.context.findOrCreateSheet('Ordenes_Trabajo',['ID','OI_ID','Estado','Fotos','Danos','CalidadCheck']);
 ots.appendRow(['OT-OTHER','OI-OTHER','Recepción','','','']);

 const result=env.context.handleSaveVehicleReception({
  orderId:'OI-RECEPTION',
  otId:'OT-OTHER',
  tecnico:'Técnico de prueba',
  fotos:{vista_frontal:'foto-prueba'},
  danos:{},
  calidadCheck:{}
 });

 assert.equal(result.status,'success');
 assert.equal(orders.rows[1][1],'Vehículo recibido');
 assert.equal(ots.rows[1][1],'OI-OTHER');
 assert.equal(ots.rows[1][2],'Vehículo recibido');
 assert.equal(ots.rows[1][3],JSON.stringify({vista_frontal:'foto-prueba'}));
});
