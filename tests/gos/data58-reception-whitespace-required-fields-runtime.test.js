const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createAppsScriptEnvironment}=require('./mocks/apps-script');
const root=path.resolve(__dirname,'../..');
const core=fs.readFileSync(path.join(root,'services/gos/gos-core.js'),'utf8');

test('DATA-58 runtime: whitespace-only orderId and technician pass required-field validation and are persisted',()=>{
 const env=createAppsScriptEnvironment(core);
 const orders=env.context.findOrCreateSheet('Ordenes',['ID','Estado']);
 orders.appendRow(['OI-VALIDA','Pendiente']);
 const result=env.context.handleSaveVehicleReception({
  orderId:'   ',
  tecnico:'   ',
  fotos:{vista_frontal:'foto'},
  danos:{},
  calidadCheck:{}
 });
 const receptions=env.context.findOrCreateSheet('RecepcionVehiculos');
 assert.equal(result.status,'success');
 assert.equal(receptions.getLastRow(),2);
 assert.equal(receptions.rows[1][1],'   ');
 assert.equal(receptions.rows[1][2],'   ');
 assert.equal(orders.rows[1][1],'Pendiente');
});
