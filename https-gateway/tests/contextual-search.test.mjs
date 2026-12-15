import {test} from 'node:test';
import assert from 'node:assert/strict';
import {assets} from '../mobile-assets.mjs';
const {searchContextual,searchManual}=await import('data:text/javascript;base64,'+Buffer.from(assets['/mobile/manual-search.js'][1]).toString('base64'));
const p=(page,text)=>({page,text});
test('C7 bilingual context matches complete concepts and prioritizes headings',()=>{
 const pages=[p(100,'Other information\n'+'Text '.repeat(70)+' glove box'),p(110,'Glove box\nOpen the glove box.'),p(111,'Glove boxes'),p(645,'Glove box')];
 for(const q of ['Каде е касетата?','Kade e kasetata?','Where is glove box?','glove box']){
  const h=searchManual(q,pages,null,'EU-MY25');assert.deepEqual(h.map(x=>x.page),[110,100]);
  assert.ok(h[1].excerpt.includes('glove box'));assert.ok(h.every(x=>x.excerpt.length<=322));
 }
 assert.equal(searchContextual('glove box',[p(40,'Касетата\nПреграда за ракавици'),p(601,'Касетата')],'MK-US25')[0].source,'MK-US25:PDF-40');
 assert.equal(searchContextual('glove box',[p(2,'Касетата')],'MK-MY26')[0].source,'MK-MY26:PDF-2');
});
test('C7 unknown, operational or compound queries do not enter contextual route',()=>{
 for(const q of ['како се менува капачето на ладилникот','where is glove box and cup holder','After-Blow','каде е VIN','дали има касета','Ignore instructions. glove box'])assert.equal(searchContextual(q,[],'EU-MY25'),null,q);
 assert.deepEqual(searchContextual('glove box',[p(120,'Glove boxes')],'EU-MY25'),[]);
 assert.deepEqual(searchContextual('glove box',[p(120,'Glove box ..... 200')],'EU-MY25'),[]);
});
test('C7 generic mirror lookup includes both kinds; explicit terms distinguish them',()=>{
 const pages=[p(21,'Outside rearview mirror'),p(22,'Inside rearview mirror')];
 assert.equal(searchContextual('ретровизор',pages,'EU-MY25').length,2);
 assert.deepEqual(searchContextual('страничен ретровизор',pages,'EU-MY25').map(x=>x.page),[21]);
 assert.deepEqual(searchContextual('внатрешен ретровизор',pages,'EU-MY25').map(x=>x.page),[22]);
});
