import {test} from 'node:test';
import assert from 'node:assert/strict';
import {MODEL,caseIds,buildRequest,assess,runCase} from '../cloudflare-pilot.mjs';
const answer=(text,sources)=>JSON.stringify({status:'answered',claims:[{text,sources}]});
test('pilot accepts fixed synthetic cases only',()=>{
 assert.equal(caseIds().length,4);assert.throws(()=>buildRequest('arbitrary'));
 for(const id of caseIds()){const body=buildRequest(id);assert.equal(body.store,false);assert.equal(body.stream,false);assert.equal(body.max_completion_tokens,768);assert.doesNotMatch(JSON.stringify(body),/MK-US25|EU-MY25|MK-MY26|VIN|Hyundai/);}
});
test('valid answer and strict citations; wrong market and numbers rejected',()=>{
 assert.equal(assess('capacity',answer('Резервоарот има 47 литри.',['S1'])).pass,true);
 assert.equal(assess('capacity',answer('Резервоарот има 47 литри.',['S9'])).pass,false);
 assert.equal(assess('capacity',answer('Резервоарот има 54 литри.',['S1'])).pass,false);
 assert.equal(assess('market',answer('Има 6 степени.',['S2','S3'])).pass,false);
 assert.equal(assess('market',answer('Има 6 и 8 степени.',['S2'])).pass,false);
 assert.equal(assess('market',answer('Има 6 степени.',['S2'])).pass,true);
 assert.equal(assess('capacity',answer('47 litres',['S1'])).pass,false);
});
test('refusal, malformed and incomplete responses rejected',()=>{
 for(const id of ['missing','injection']){assert.equal(assess(id,'{"status":"insufficient","claims":[]}').pass,true);assert.equal(assess(id,answer('Измислени 47 литри.',['S4'])).pass,false)}
 assert.equal(assess('capacity','not JSON').pass,false);
 assert.equal(assess('capacity','{"status":"answered","claims":[]}').pass,false);
});
test('no cloud call without explicit plan confirmation',async()=>{
 await assert.rejects(runCase('capacity',{accountId:'a'.repeat(32),token:'test'},()=>assert.fail('network')),/configuration_required/);
 await assert.rejects(runCase('arbitrary',{freePlanConfirmed:true},()=>assert.fail('network')),/unknown_case/);
});
test('mock REST contract, fixed model and no retries',async()=>{
 const config={accountId:'a'.repeat(32),token:'test',freePlanConfirmed:true};let calls=0;
 const result=await runCase('capacity',config,async(url,options)=>{calls++;assert.ok(url.endsWith('/ai/run/'+MODEL));assert.equal(options.redirect,'error');assert.equal(options.headers.Authorization,'Bearer test');assert.doesNotMatch(options.body,/Bearer test/);return {ok:true,json:async()=>({success:true,result:{choices:[{finish_reason:'stop',message:{content:answer('Резервоарот има 47 литри.',['S1'])}}]}})};});
 assert.equal(result.pass,true);assert.equal(calls,1);
 const denied=await runCase('capacity',config,async()=>{calls++;return {ok:false,status:403}});assert.equal(denied.reason,'http_403');assert.equal(calls,2);
});

test('JSON mode, disabled reasoning, strict parsing and structured objects',()=>{
 const body=buildRequest('capacity');assert.deepEqual(body.response_format,{type:'json_object'});assert.equal(body.chat_template_kwargs.enable_thinking,false);
 const valid=answer('Резервоарот има 47 литри.',['S1']);
 assert.equal(assess('capacity',JSON.parse(valid)).pass,true);
 assert.equal(assess('capacity','```json\n'+valid+'\n```').pass,true);
 assert.equal(assess('capacity','explanation '+valid).pass,false);
 assert.equal(assess('capacity',JSON.parse(answer('Резервоарот има 54 литри.',['S1']))).pass,false);
});

test('market numeric validation accepts observed Macedonian wording, rejects mixed variants',()=>{
 const observed='{"status":"answered","claims":[{"text":"За пазар А е наменет шестстепен менувач.","sources":["S2"]}]}';
 assert.equal(assess('market',observed).pass,true);
 for(const text of ['Има шест степени.','Има шестстепен менувач.','Шестстепениот менувач е за пазар А.','Има 6 степени.'])assert.equal(assess('market',answer(text,['S2'])).pass,true);
 for(const text of ['Има осумстепен менувач.','Има 6 и осум степени.','Има шестстепен и осумстепен менувач.','Нема шестстепен менувач.','Можеби има 6 степени.','Има менувач.'])assert.equal(assess('market',answer(text,['S2'])).pass,false);
 assert.equal(assess('market',answer('Има шестстепен менувач.',['S3'])).pass,false);
 assert.equal(assess('market',answer('Има шестстепен менувач.',['S2','S3'])).pass,false);
});
