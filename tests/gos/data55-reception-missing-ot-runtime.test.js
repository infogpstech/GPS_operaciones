const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createAppsScriptEnvironment}=require('./mocks/apps-script');
const root=path.resolve(__dirname,'../..');
const core=fs.readFileSync(path.join(root,'services/gos/gos-core.js'),'utf8');

test('DATA-55 runtime: supplied nonexistent OT is silently ignored while reception succeeds',()=>{
 const env=createAppsScriptEnvironment(core);
 const orders=env.context.findOrCreateSheet('Ordenes',['ID','Estado']);
 orders.appendRow(['OI-VALID','Pendiente']);
 const ots=env.context.findOrCreateSheet('Ordenes_Trabajo',['ID','OI_ID','Estado','Fotos','Danos','CalidadCheck']);
 ots.appendRow(['OT-VALID','OI-VALID','Recepción','','','']);

 const result=env.context.handleSaveVehicleReception({
  orderId:'OI-VALID',
  otId:'OT-NOT-FOUND',
  tecnico:'Técnico de prueba',
  fotos:{vista_frontal:'foto-sintetica'},
  danos:{},
  calidadCheck:{}
 });
 const receptions=env.context.findOrCreateSheet('RecepcionVehiculos');
 assert.equal(result.status,'success');
 assert.equal(receptions.getLastRow(),2);
 assert.equal(receptions.rows[1][1],'OI-VALID');
 assert.equal(ots.rows[1][2],'Recepción');
 assert.equal(ots.rows[1][3],'');
});
