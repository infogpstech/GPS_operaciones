const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createAppsScriptEnvironment}=require('./mocks/apps-script');
const root=path.resolve(__dirname,'../..');
const core=fs.readFileSync(path.join(root,'services/gos/gos-core.js'),'utf8');

test('DATA-54 runtime: reception for a nonexistent OI is persisted and reported as successful',()=>{
 const env=createAppsScriptEnvironment(core);
 env.context.findOrCreateSheet('Ordenes',['ID','Estado']);
 const result=env.context.handleSaveVehicleReception({
  orderId:'OI-NOT-FOUND',
  tecnico:'Técnico de prueba',
  fotos:{vista_frontal:'foto-sintetica'},
  danos:{},
  calidadCheck:{}
 });
 const receptions=env.context.findOrCreateSheet('RecepcionVehiculos');
 assert.equal(result.status,'success');
 assert.equal(receptions.getLastRow(),2);
 assert.equal(receptions.rows[1][1],'OI-NOT-FOUND');
 assert.equal(receptions.rows[1][2],'Técnico de prueba');
});
