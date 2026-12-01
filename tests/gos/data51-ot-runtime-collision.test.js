const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createAppsScriptEnvironment}=require('./mocks/apps-script');

const root=path.resolve(__dirname,'../..');
const core=fs.readFileSync(path.join(root,'services/gos/gos-core.js'),'utf8');

test('DATA-51 runtime: stale automatic OT counter creates a duplicate ID for a different OI',()=>{
 const env=createAppsScriptEnvironment(core);
 const orders=env.context.findOrCreateSheet('Ordenes',['ID','VIN','Estado']);
 orders.appendRow(['OI-NEW','VIN-NEW','Pendiente']);
 const config=env.context.findOrCreateSheet('Configuracion',['Categoría','Clave','Valor','Estado']);
 config.appendRow(['Sistema','OT_Auto_Numeration','active','Activo']);
 config.appendRow(['Sistema','OT_Generation_Method','automatic','Activo']);
 config.appendRow(['Sistema','OT_Base_Number',1000,'Activo']);
 const workOrders=env.context.findOrCreateSheet('Ordenes_Trabajo',['ID','OI_ID','Estado']);
 workOrders.appendRow(['OT-1001','OI-OLD','Recepción']);

 const result=env.context.handleCreateOT({oiId:'OI-NEW',enteredVin:'VIN-NEW'});
 const ids=workOrders.rows.slice(1).map(row=>row[0]);

 assert.equal(result.status,'success');
 assert.equal(result.otId,'OT-1001');
 assert.deepEqual(ids,['OT-1001','OT-1001']);
 assert.equal(workOrders.rows[1][1],'OI-OLD');
 assert.equal(workOrders.rows[2][1],'OI-NEW');
});

test('DATA-51 runtime: malformed automatic counter falls back to 1000 and can collide',()=>{
 const env=createAppsScriptEnvironment(core);
 const orders=env.context.findOrCreateSheet('Ordenes',['ID','VIN']);
 orders.appendRow(['OI-MALFORMED','VIN-MALFORMED']);
 const config=env.context.findOrCreateSheet('Configuracion',['Categoría','Clave','Valor','Estado']);
 config.appendRow(['Sistema','OT_Auto_Numeration','active','Activo']);
 config.appendRow(['Sistema','OT_Generation_Method','automatic','Activo']);
 config.appendRow(['Sistema','OT_Base_Number','invalid','Activo']);
 const workOrders=env.context.findOrCreateSheet('Ordenes_Trabajo',['ID','OI_ID','Estado']);
 workOrders.appendRow(['OT-1001','OI-OTHER','Recepción']);

 const result=env.context.handleCreateOT({oiId:'OI-MALFORMED',enteredVin:'VIN-MALFORMED'});
 assert.equal(result.status,'success');
 assert.equal(result.otId,'OT-1001');
 assert.equal(workOrders.getLastRow(),3);
 assert.equal(workOrders.rows[2][0],workOrders.rows[1][0]);
});
