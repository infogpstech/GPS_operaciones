const test=require('node:test');
const assert=require('node:assert/strict');
function normalizedMatches(rows, username, column){
 const key=String(username||'').trim().toLowerCase();
 if(!key)return [];
 return rows.filter(row=>String(row[column]||'').trim().toLowerCase()===key);
}
function firstActiveSector(rows,username){
 const matches=normalizedMatches(rows,username,0).filter(row=>row[2]==='Activo');
 return matches.length===1?{status:'resolved',sector:matches[0][1]}:{status:matches.length?'ambiguous':'missing'};
}
test('DATA-48 mock: normalized duplicate sector usernames are ambiguous',()=>{
 const rows=[['alice','North','Activo'],[' ALICE ','South','Activo']];
 assert.equal(firstActiveSector(rows,'Alice').status,'ambiguous');
});
test('DATA-48 mock: inactive sector records are not active lookup candidates',()=>{
 const rows=[['alice','North','Inactivo']];
 assert.equal(firstActiveSector(rows,'alice').status,'missing');
});
test('DATA-48 mock: missing username is rejected, not normalized into an undefined match',()=>{
 assert.deepEqual(normalizedMatches([[undefined,'Sector','Activo']],undefined,0),[]);
});
test('DATA-48 mock: delete-user position assumptions can be separately characterized',()=>{
 const headers=['ID','Usuario','Estado'];
 assert.equal(headers.indexOf('Usuario'),1);
 assert.equal(headers.indexOf('Estado'),2);
 const reordered=['Estado','ID','Usuario'];
 assert.notEqual(reordered.indexOf('Usuario'),1);
 assert.notEqual(reordered.indexOf('Estado'),2);
});
