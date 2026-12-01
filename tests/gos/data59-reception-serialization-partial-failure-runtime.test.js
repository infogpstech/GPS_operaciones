const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createAppsScriptEnvironment}=require('./mocks/apps-script');
const root=path.resolve(__dirname,'../..');
const core=fs.readFileSync(path.join(root,'services/gos/gos-core.js'),'utf8');

test('DATA-59 runtime: non-JSON-serializable reception data consumes a reception ID before failing to persist',()=>{
 const env=createAppsScriptEnvironment(core);
 const orders=env.context.findOrCreateSheet('Ordenes',['ID','Estado']);
 orders.appendRow(['OI-59','Pendiente']);
 assert.throws(()=>env.context.handleSaveVehicleReception({
  orderId:'OI-59',
  tecnico:'Técnico de prueba',
  clienteInfo:{referencia:1n},
  vehiculoInfo:{},
  fotos:{},
  danos:{},
  calidadCheck:{}
 }),/BigInt|serialize/i);
 const receptions=env.context.findOrCreateSheet('RecepcionVehiculos');
 assert.equal(receptions.getLastRow(),1);
 const config=env.context.findOrCreateSheet('Configuracion');
 const counterRow=config.rows.find(row=>row[1]==='Counter_REC');
 assert.ok(counterRow,'the REC counter row should exist after ID allocation');
 assert.equal(Number(counterRow[2]),1);
 assert.equal(orders.rows[1][1],'Pendiente');
});
