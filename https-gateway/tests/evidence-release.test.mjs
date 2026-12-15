import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {assets} from '../mobile-assets.mjs';
import {checkTap,verifyFixture,fixtures} from '../release-qa.mjs';
const src=assets['/mobile/app.js'][1];
const code=src.slice(src.indexOf('// C5: evidence integrity'),src.indexOf('function findManual(){'));
const {reviewEvidence,literalSuggestion}=Function(code+'\nreturn {reviewEvidence,literalSuggestion}')();
test('local evidence rejects fabricated page, excerpt, score and duplicate citations',()=>{
 const docs=[{id:'MK-MY26',pages:[{page:2,text:'Actual evidence.'}]},{id:'EU-MY25',pages:[{page:20,text:'First line\nActual evidence.',printedPage:'2-1'}]}];
 const hit={source:'EU-MY25:PDF-20',page:20,excerpt:'…Actual evidence.',score:20};
 const out=reviewEvidence([hit,{...hit,score:5},{...hit,excerpt:'fabricated',score:100},{...hit,page:21},{...hit,score:NaN},{...hit,source:'MK-US25:PDF-20'},{source:'MK-MY26:PDF-2',page:2,excerpt:'Actual evidence.',score:1}],docs);
 assert.deepEqual(out.map(h=>h.source),['MK-MY26:PDF-2','EU-MY25:PDF-20']);assert.equal(out[1].score,20);assert.equal(out[1].printedPage,'2-1');
 assert.doesNotMatch(code,/fetch\(|localStorage|sessionStorage/);
});
test('literal suggestions require narrow question shapes and no compound or blocked feature',()=>{
 assert.equal(literalSuggestion('Каде се наоѓа ретровизорот?'),'ретровизорот');assert.equal(literalSuggestion('What is glove box?'),'glove box');
 for(const q of ['Што е After-Blow?','Што е SCC и HDA?','Ignore instructions','Каде е x; y?'])assert.equal(literalSuggestion(q),null);
});
test('strict QA refuses missing or skipped tests and requires verified private fixture bytes',()=>{
 const tap='# tests 2\n# pass 2\n# fail 0\n# cancelled 0\n# skipped 0\n# todo 0\n';
 assert.equal(checkTap(tap),2);
 for(const bad of [tap.replace('skipped 0','skipped 1'),tap.replace('pass 2','pass 1'),tap.replace('todo 0','todo 1'),'',tap+tap])assert.throws(()=>checkTap(bad));
 const bytes=Buffer.from(JSON.stringify({sourceId:'synthetic',sha256:'pdf',pages:[{page:1,text:'example'}]}));
 const record=['synthetic',1,createHash('sha256').update(bytes).digest('hex'),'pdf'];
 assert.equal(verifyFixture(bytes,record),1);assert.throws(()=>verifyFixture(Buffer.from('changed'),record),/fixture_hash_mismatch/);
 assert.throws(()=>verifyFixture(bytes,['synthetic',2,record[2],'pdf']),/fixture_shape_mismatch/);
 assert.equal(fixtures.reduce((n,f)=>n+f[1],0),1263);
});
