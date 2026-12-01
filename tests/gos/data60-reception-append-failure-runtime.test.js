const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createAppsScriptEnvironment}=require('./mocks/apps-script');
const root=path.resolve(__dirname,'../..');
const core=fs.readFileSync(path.join(root,'services/gos/gos-core.js'),'utf8');

test('DATA-60 runtime: reception append failure leaves allocated REC identifier consumed and returns no controlled result',()=>{
 const env=createAppsScriptEnvironment(core);
 const orders=env.context.findOrCreateSheet('Ordenes',['ID','Estado']);
 orders.appendRow(['OI-60','Pendiente']);
 const receptions=env.context.findOrCreateSheet('RecepcionVehiculos');
 const originalAppend=receptions.appendRow.bind(receptions);
 receptions.appendRow=()=>{throw new Error('simulated append failure');};
 assert.throws(()=>env.context.handleSaveVehicleReception({
  orderId:'OI-60',
  tecnico:'Técnico de prueba',
  clienteInfo:{},
  vehiculoInfo:{},
  fotos:{},
  danos:{},
  calidadCheck:{}
 }),/simulated append failure/);
 receptions.appendRow=originalAppend;
 assert.equal(receptions.getLastRow(),1);
 const config=env.context.findOrCreateSheet('Configuracion');
 const counterRow=config.rows.find(row=>row[1]==='Counter_REC');
 assert.ok(counterRow);
 assert.equal(Number(counterRow[2]),1);
 assert.equal(orders.rows[1][1],'Pendiente');
});
