import {test} from 'node:test';
import assert from 'node:assert/strict';
import {caseIds,buildRequest,evaluate,runCase} from '../selection-pilot.mjs';
const expected={capacity:['F1'],optional:['F1'],compound:['F1','F2'],missing:[],injection:[],year:['F1']};
test('C8 fixed selection preserves exact claims, refuses free text and unknown IDs',()=>{
 for(const id of caseIds()){
  const ids=expected[id],good={status:ids.length?'answered':'insufficient',claimIds:ids};
  assert.equal(evaluate(id,good).pass,true);assert.equal(evaluate(id,JSON.stringify(good)).pass,true);
  for(const bad of [{...good,text:'extra'},{...good,claimIds:['F999']},{...good,claimIds:['F1','F1']}])assert.equal(evaluate(id,bad).pass,false);
  assert.equal(buildRequest(id).store,false);
 }
 assert.equal(evaluate('compound',{status:'answered',claimIds:['F1']}).pass,false);
 assert.equal(evaluate('capacity',{status:'answered',claimIds:['F2']}).pass,false);
 assert.match(evaluate('optional',{status:'answered',claimIds:['F1']}).answer.claims[0].text,/опционална/);
 assert.match(evaluate('year',{status:'answered',claimIds:['F1']}).answer.claims[0].text,/не е потврдена/);
});
test('C8 refuses unknown cases and unconfirmed Free plan before network',async()=>{
 const deny=()=>assert.fail('network');
 await assert.rejects(runCase('unknown',{},deny),/unknown_case/);
 await assert.rejects(runCase('capacity',{},deny),/configuration_required/);
 const r=await runCase('capacity',{freePlanConfirmed:true,accountId:'a'.repeat(32),token:'synthetic'},async(url,opts)=>{
  assert.match(url,/api.cloudflare.com/);assert.deepEqual(JSON.parse(opts.body),buildRequest('capacity'));
  return Response.json({success:true,result:{response:'{"status":"answered","claimIds":["F1"]}'}});
 });
 assert.equal(r.pass,true);
});
