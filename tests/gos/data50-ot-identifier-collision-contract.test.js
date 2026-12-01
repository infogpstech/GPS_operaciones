const test=require('node:test');
const assert=require('node:assert/strict');
function findOtIdMatches(rows,id){return rows.filter(row=>String(row.id)===String(id));}
function assessManualOtId(rows,manualId){
 if(manualId===null||manualId===undefined||String(manualId).trim()==='')return 'missing';
 const matches=findOtIdMatches(rows,String(manualId).trim());
 return matches.length?'duplicate':'available';
}
function nextAutomaticId(base){return 'OT-'+(Number.parseInt(base,10)+1);}
test('DATA-50: manual OT identifier colliding with existing row is detectable',()=>{
 const rows=[{id:'OT-1001',oiId:'OI-1'}];
 assert.equal(assessManualOtId(rows,'OT-1001'),'duplicate');
});
test('DATA-50: manual OT identifier not present is available in the fixture',()=>{
 assert.equal(assessManualOtId([{id:'OT-1001'}],'OT-1002'),'available');
});
test('DATA-50: blank manual OT identifier is rejected by contract',()=>{
 assert.equal(assessManualOtId([],'   '),'missing');
});
test('DATA-50: automatic counter can propose an ID already present when configuration is stale',()=>{
 const rows=[{id:'OT-1001'}];
 const proposed=nextAutomaticId('1000');
 assert.equal(proposed,'OT-1001');
 assert.equal(assessManualOtId(rows,proposed),'duplicate');
});
test('DATA-50: malformed automatic base does not yield a valid numeric sequence',()=>{
 assert.equal(Number.isNaN(Number.parseInt('not-a-number',10)),true);
});
