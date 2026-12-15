import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {assets} from '../mobile-assets.mjs';
test('D1 offline update preserves active clients and checks complete static package',async()=>{
 const listeners={},events=[],stored=new Set();let failed=false;
 const self={addEventListener:(n,f)=>listeners[n]=f,location:{origin:'https://example.test'},clients:{claim:async()=>events.push('claim')},skipWaiting:()=>assert.fail('premature activation')};
 const caches={open:async()=>({addAll:async p=>{if(failed)throw Error('offline');for(const path of p)stored.add(path)},match:async p=>stored.has(p)?{}:undefined}),keys:async()=>['tucson-ai-mobile-v309-11','tucson-ai-mobile-v309-12','unrelated'],delete:async k=>{events.push(k);return true}};
 vm.runInNewContext(assets['/mobile/sw.js'][1],{self,caches,fetch:()=>assert.fail('network'),URL,Set});
 let p,status;const waitUntil=x=>p=x;
 listeners.install({waitUntil});await p;assert.equal(stored.size,10);assert.deepEqual(events,[]);
 const probe=async()=>{listeners.message({data:{type:'OFFLINE_STATUS'},ports:[{postMessage:x=>status=x}],waitUntil});await p;return status};
 assert.equal((await probe()).complete,true);assert.equal(status.version,'tucson-ai-mobile-v309-12');
 stored.delete('/mobile/data.js');assert.equal((await probe()).complete,false);
 listeners.activate({waitUntil});await p;assert.deepEqual(events,['tucson-ai-mobile-v309-11','claim']);
 failed=true;listeners.install({waitUntil});await assert.rejects(p,/offline/);
 assert.equal(events.at(-1),'tucson-ai-mobile-v309-12');assert.ok(!events.includes('unrelated'));
});
test('D1 readiness comes from controlling worker and exact version, not registration alone',()=>{
 const app=assets['/mobile/app.js'][1];assert.match(app,/navigator\.serviceWorker\.controller/);assert.match(app,/d\.complete===true/);
 assert.match(app,/d\.version==='tucson-ai-mobile-v309-12'/);assert.match(app,/reg\.waiting/);assert.match(app,/controllerchange/);
 assert.doesNotMatch(assets['/mobile/sw.js'][1],/self\.skipWaiting\(/);
});
