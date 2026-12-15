import {test} from 'node:test';
import assert from 'node:assert/strict';
import {assets} from '../mobile-assets.mjs';
const src=assets['/mobile/app.js'][1];
const lib=src.slice(src.indexOf('// UX4: only reviewed topic IDs'),src.indexOf('const providerAllowed='));
const {emptyLibrary,cleanLibrary,changeLibrary,libraryStore}=Function(lib+'\nreturn {emptyLibrary,cleanLibrary,changeLibrary,libraryStore}')();
const allowed={fuel:{},dct:{}};
test('history is opt-in, deduplicated, and cleared when disabled',()=>{
 let s=emptyLibrary();s=changeLibrary(s,{type:'record',id:'fuel',at:1},allowed);assert.deepEqual(s.history,[]);
 s=changeLibrary(s,{type:'enable',enabled:true},allowed);
 s=changeLibrary(s,{type:'record',id:'fuel',at:1},allowed);
 s=changeLibrary(s,{type:'record',id:'fuel',at:2},allowed);assert.deepEqual(s.history,[{id:'fuel',at:2}]);
 s=changeLibrary(s,{type:'favorite',id:'dct'},allowed);
 s=changeLibrary(s,{type:'enable',enabled:false},allowed);assert.deepEqual(s.history,[]);assert.deepEqual(s.favorites,['dct']);
});
test('unknown topics and extraneous sensitive fields are discarded',()=>{
 const s=cleanLibrary({version:1,historyEnabled:true,history:[{id:'fuel',at:1,token:'private'},{id:'unknown',at:2}],favorites:['fuel','fuel','unknown'],query:'private'},allowed);
 assert.deepEqual(s,{version:1,historyEnabled:true,history:[{id:'fuel',at:1}],favorites:['fuel']});
 assert.deepEqual(changeLibrary(s,{type:'clear-favorites'},allowed).favorites,[]);
 assert.deepEqual(changeLibrary(s,{type:'remove-history',id:'fuel'},allowed).history,[]);
 assert.deepEqual(changeLibrary(s,{type:'clear-history'},allowed).history,[]);
 assert.deepEqual(cleanLibrary({version:2},allowed),emptyLibrary());
});
test('library uses separate IndexedDB and does not call network',async()=>{
 assert.doesNotMatch(lib,/fetch\(|localStorage|sessionStorage/);
 await assert.rejects(libraryStore(null,allowed).load(),/storage_unavailable/);
 const data=new Map();let name;
 const factory={open(n){name=n;const r={};queueMicrotask(()=>{r.result={objectStoreNames:{contains:()=>true},close(){},transaction(){let pending=0;const tx={abort(){tx.onabort?.()},objectStore(){const op=fn=>{pending++;const r={};queueMicrotask(()=>{r.result=fn();r.onsuccess?.();pending--;if(!pending)queueMicrotask(()=>tx.oncomplete?.())});return r};return {get:k=>op(()=>data.get(k)),put:(v,k)=>op(()=>{data.set(k,v);return k})}}};return tx}};r.onsuccess?.()});return r}};
 const a=libraryStore(factory,allowed);assert.deepEqual(await a.load(),emptyLibrary());
 await a.change({type:'enable',enabled:true});await a.change({type:'record',id:'fuel',at:42});await a.change({type:'favorite',id:'dct'});
 assert.equal(name,'tucson-private-library-v1');const b=libraryStore(factory,allowed);assert.deepEqual((await b.load()).history,[{id:'fuel',at:42}]);assert.deepEqual((await b.load()).favorites,['dct']);
 await b.change({type:'enable',enabled:false});assert.deepEqual((await a.load()).history,[]);
});
