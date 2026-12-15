import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {assets} from '../mobile-assets.mjs';
const {searchLiteral,searchManual}=await import('data:text/javascript;base64,'+Buffer.from(assets['/mobile/manual-search.js'][1]).toString('base64'));
const page=(page,text)=>({page,text});
test('exact local lookup whole tokens and bounded source pages',()=>{
 const pages=[page(200,'Glove box. Open the glove box.'),page(201,'Glove boxes and box glove.'),page(650,'Glove box.')];
 assert.deepEqual(searchLiteral('GLOVE BOX',pages,'EU-MY25').map(x=>x.page),[200]);
 assert.equal(searchLiteral('glove box',pages,'EU-MY25')[0].source,'EU-MY25:PDF-200');
 assert.deepEqual(searchManual('glove box',pages,null,'EU-MY25',true),searchLiteral('glove box',pages,'EU-MY25'));
 assert.deepEqual(searchLiteral('glove box',pages,'unknown'),[]);
 assert.deepEqual(searchLiteral('a',pages,'EU-MY25'),[]);
});
test('Latin Macedonian matches complete Cyrillic token and original evidence',()=>{
 const pages=[page(153,'Ретровизор'),page(154,'ретровизорот'),page(603,'Ретровизор')];
 for(const q of ['ретровизор','retrovizor'])assert.deepEqual(searchLiteral(q,pages,'MK-US25').map(x=>x.page),[153]);
 assert.equal(searchLiteral('retrovizor',pages,'MK-US25')[0].excerpt,'Ретровизор');
});
test('literal mode remains local and suppresses provider selection',()=>{
 assert.match(assets['/mobile/app.js'][1],/if\(\$\('literal'\)\.checked\)selected=null/);
 assert.match(assets['/mobile/app.js'][1],/topic\.addEventListener\('change',\(\)=>\{\$\('question'\)\.value='';\$\('literal'\)\.checked=false/);
 assert.doesNotMatch(assets['/mobile/manual-search.js'][1],/fetch\(|localStorage|sessionStorage/);
});
const path=id=>new URL('../../.tucson-local/'+id+'.json',import.meta.url);
const fixtures=[['EU-MY25','717b608ce575bb3bd7f66de8a8891ad5fe36f8b828c164020444e9b0192a2a79','glove box'],['MK-MY26','54e1c0a737552dcdae6c497780bc783be3c85a4c84e91c49f78397bbecff7846','ISOFIX'],['MK-US25','66623b8656cd4e057afecdab541cb935eb23fac819c53043753d1dfbb0887d6b','ретровизор']];
for(const [id,hash,q] of fixtures)test('real literal evidence '+id,{skip:!existsSync(path(id))},()=>{
 const b=readFileSync(path(id));assert.equal(createHash('sha256').update(b).digest('hex'),hash);
 const pages=JSON.parse(b).pages,hits=searchLiteral(q,pages,id);
 assert.ok(hits.length);for(const h of hits){assert.equal(h.source,id+':PDF-'+h.page);assert.ok(pages[h.page-1].text);assert.ok(h.excerpt.length<=322);}
});
