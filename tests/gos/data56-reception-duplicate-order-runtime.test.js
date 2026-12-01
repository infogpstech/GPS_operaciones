const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createAppsScriptEnvironment}=require('./mocks/apps-script');
const root=path.resolve(__dirname,'../..');
const core=fs.readFileSync(path.join(root,'services/gos/gos-core.js'),'utf8');

test('DATA-56 runtime: duplicate OI identifiers cause reception status to update only the first matching order',()=>{
 const env=createAppsScriptEnvironment(core);
 const orders=env.context.findOrCreateSheet('Ordenes',['ID','Estado']);
 orders.appendRow(['OI-DUPLICATE','Pendiente']);
 orders.appendRow(['OI-DUPLICATE','Asignada']);

 const result=env.context.handleSaveVehicleReception({
  orderId:'OI-DUPLICATE',
  tecnico:'Técnico de prueba',
  fotos:{},
  danos:{},
  calidadCheck:{}
 });
 const receptions=env.context.findOrCreateSheet('RecepcionVehiculos');
 assert.equal(result.status,'success');
 assert.equal(receptions.getLastRow(),2);
 assert.equal(receptions.rows[1][1],'OI-DUPLICATE');
 assert.equal(orders.rows[1][1],'Vehículo recibido');
 assert.equal(orders.rows[2][1],'Asignada');
});
