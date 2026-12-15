import {test} from 'node:test';import assert from 'node:assert/strict';import {assets} from '../mobile-assets.mjs';import {mobileRoute} from '../mobile-router.mjs';
const {readManual,searchManual,sourceConflicts}=await import('data:text/javascript;base64,'+Buffer.from(assets['/mobile/manual-search.js'][1]).toString('base64'));
const pages=[{page:308,printedPage:'6-34',text:'When driving downhill, use a lower gear. Dual clutch transmission.',normalized:'when driving downhill use a lower gear dual clutch transmission'},{page:450,printedPage:'7-78',text:'Smart Cruise Control and set speed.',normalized:'smart cruise control and set speed'},{page:255,printedPage:'5-113',text:'Auto dehumidify and fresh air.',normalized:'auto dehumidify and fresh air'}];
test('bilingual context requires both concepts',()=>{assert.equal(searchManual('Како да возам по надолнина со 7DCT?',pages)[0].page,308);assert.equal(searchManual('Smart Cruise Control',pages)[0].page,450);assert.deepEqual(searchManual('Како да возам по надолнина со темпомат?',pages),[]);assert.equal(searchManual('Како да го проверам моторното масло?',[{page:560,text:'Engine oil level',normalized:'engine oil level'}])[0].page,560)});
test('unsupported feature names not mapped to other functions',()=>{for(const q of ['After-Blow','Scheduled Ventilation','Кој е главниот град на Марс?',null,'x'.repeat(301)])assert.deepEqual(searchManual(q,pages),[])});
test('results carry page provenance, bounded count, excerpts and exclude index',()=>{const result=searchManual('темпомат',[...pages,...Array.from({length:8},(_,i)=>({...pages[1],page:460+i})),{...pages[1],page:640}]);assert.equal(result.length,4);assert.equal(result[0].source,'EU-MY25:PDF-450');assert.ok(result.every(x=>x.excerpt.length<=322&&x.page<639))});
test('untrusted files rejected before parsing',async()=>{await assert.rejects(readManual(new Blob(['{"sourceId":"EU-MY25"}'])),/source_hash_mismatch/);await assert.rejects(readManual(new Blob([])),/invalid_file/)});
test('manual search and optional store are offline and never transmit imported files',async()=>{for(const path of ['/mobile/manual-search.js','/mobile/manual-store.js']){const r=await mobileRoute(new Request('https://example.test'+path),{},()=>assert.fail('api'));assert.equal(r.status,200);assert.doesNotMatch(await r.text(),/fetch\(|localStorage|sessionStorage/);assert.ok(assets['/mobile/sw.js'][1].includes(path))}const js=assets['/mobile/app.js'][1].split('// Private manual search:')[1];assert.doesNotMatch(js,/fetch\(|localStorage|sessionStorage/);assert.match(js,/textContent=h\.excerpt/);assert.match(js,/await readManual\(data,id\),true/);assert.match(js,/if\(save\)await store\(\).save/);assert.match(js,/store\(\).remove/);assert.match(js,/searchManual\(\$\('question'\).value/)});
test('downhill search ranks the actual descent paragraph, not parking or generic downshift',()=>{const p=(page,text)=>({page,text,normalized:text.toLowerCase()});const hits=searchManual('Како да возам по надолнина со 7DCT?', [p(306,'When driving uphill or downhill always shift to D. Engine braking.'),p(308,'Dual clutch transmission. When driving downhill use manual shift mode and a lower gear.'),p(310,'Dual clutch transmission. Downshift to a lower gear. Engine braking.'),p(312,'Dual clutch transmission. When parking on an incline avoid rolling downhill.')]);assert.deepEqual(hits.map(x=>x.page),[308,306]);assert.match(hits[0].excerpt,/When driving downhill/)});
test('SCC overview prefers operational guidance to display and incidental references',()=>{const p=(page,text)=>({page,text,normalized:text.toLowerCase()});assert.equal(searchManual('Како работи паметниот темпомат?',[p(451,'Smart cruise control display and set speed.'),p(448,'Turning on smart cruise control. If there is no vehicle in front, the set speed will be maintained.')])[0].page,448)});
const {manualStore}=await import('data:text/javascript;base64,'+Buffer.from(assets['/mobile/manual-store.js'][1]).toString('base64'));
function fakeDB(){const data=new Map();let created=false;return {open(){const req={};queueMicrotask(()=>{req.result={objectStoreNames:{contains:()=>created},createObjectStore:()=>{created=true},close(){},transaction(name,mode){const tx={objectStore(){const op=(fn)=>{const r={};queueMicrotask(()=>{r.result=fn();r.onsuccess?.();tx.oncomplete?.()});return r};return {get:k=>op(()=>data.get(k)),put:(v,k)=>op(()=>{data.set(k,v);return k}),delete:k=>op(()=>data.delete(k))}}};return tx}};if(!created)req.onupgradeneeded?.();req.onsuccess?.()});return req}}}
test('opt-in blob survives new store instance and explicit removal; restored data must be revalidated',async()=>{const db=fakeDB(),blob=new Blob(['invalid example']);assert.equal(await manualStore(db).load(),undefined);await manualStore(db).save(blob);const stored=await manualStore(db).load();assert.equal(await stored.text(),'invalid example');await assert.rejects(readManual(stored),/source_hash_mismatch/);await manualStore(db).remove();assert.equal(await manualStore(db).load(),undefined)});
test('unavailable storage and oversized file fail closed',async()=>{await assert.rejects(manualStore(null).load(),/storage_unavailable/);assert.throws(()=>manualStore(fakeDB()).save(new Blob([])),/invalid_blob/)});

test('dealer and manual storage are independent and reject unknown keys',async()=>{
 const db=fakeDB(),a=manualStore(db),b=manualStore(db,'MK-MY26');
 await a.save(new Blob(['EU']));await b.save(new Blob(['MK']));
 assert.equal(await (await a.load()).text(),'EU');
 await a.remove();assert.equal(await (await b.load()).text(),'MK');
 await assert.rejects(readManual(await b.load(),'MK-MY26'),/source_hash_mismatch/);
 assert.throws(()=>manualStore(db,'other'),/invalid_source/);
});

import vm from 'node:vm';
import {readFile,access} from 'node:fs/promises';
import {setTimeout as delay} from 'node:timers/promises';
import {catalog} from '../catalog.mjs';
const moduleFrom=src=>import('data:text/javascript;base64,'+Buffer.from(src).toString('base64'));
const {resolveQuestion}=await moduleFrom(assets['/mobile/search.js'][1]);
const {topics}=await moduleFrom(await (await mobileRoute(new Request('https://example.test/mobile/data.js'),{},assert.fail)).text());
function launch(db,online,manualReader=readManual){
 const requests=[];
 function element(){return {children:[],value:'',textContent:'',addEventListener(name,fn){this['on'+name]=fn},
  append(...nodes){this.children.push(...nodes)},replaceChildren(){this.children=[];this.textContent=''},
  showModal(){this.open=true},close(){this.open=false;this.onclose()},scrollIntoView(){}}}
 const nodes=new Map([...assets['/mobile/'][1].matchAll(/ id="([^"]+)"/g)].map(m=>[m[1],element()]));
 const el=id=>{assert.ok(nodes.has(id),id);return nodes.get(id)};
 const context={document:{getElementById:el,createElement:element},window:element(),navigator:{onLine:online},
  indexedDB:db,topics,resolveQuestion,readManual:manualReader,searchManual,sourceConflicts,manualStore,Blob,AbortSignal,AbortController,setTimeout,clearTimeout,
  fetch:async(url,options)=>{
   requests.push([url,options.body]);
   if(url==='/mobile/ask')return Response.json({answer:catalog[JSON.parse(options.body).intent].local});
   return Response.json({ok:true});
  }};
 vm.runInNewContext(assets['/mobile/app.js'][1].replace(/^import .*?;$/gm,''),context);
 return {el,requests,type:q=>{el('question').value=q;el('question').oninput()}};
}
test('app clears stale matches and sends only selected intent on explicit click',async()=>{
 const {el,type,requests}=launch(fakeDB(),true);await delay(5);
 assert.equal(el('activation-fields').hidden,true);
 type('Надолнина');type('Темпомат');assert.equal(el('topic').value,'scc-operation');
 assert.equal(requests.length,1);
 await el('ask').onclick();
 assert.deepEqual(requests[1],['/mobile/ask','{"intent":"scc-operation"}']);
 assert.equal(el('airesult').hidden,false);
 type('After-Blow');assert.equal(el('airesult').hidden,true);assert.equal(el('ask').disabled,true);
 await el('ask').onclick();assert.equal(requests.length,2);
 type('');assert.equal(el('result').hidden,true);
});

const privatePath=id=>new URL('../../.tucson-local/'+id+'.json',import.meta.url);
const available=await Promise.all(['EU-MY25','MK-MY26'].map(id=>access(privatePath(id)).then(()=>true,()=>false)));
test('private files, automatic search, offline restore, citations, paging and removal',{skip:!available.every(Boolean)},async()=>{
 const db=fakeDB();
 let {el,requests}=launch(db,false);await delay(5);
 for(const [key,id] of [['manual','EU-MY25'],['dealer','MK-MY26']]){
  const file=new Blob([await readFile(privatePath(id))]);
  await assert.rejects(readManual(file,key==='manual'?'MK-MY26':'EU-MY25'),/source_hash_mismatch/);
  el(key+'-remember').checked=true;el(key+'-file').files=[file];el(key+'-file').onchange();
  await waitFor(()=>!el(key+'-file').disabled);
  assert.match(el(key+'-status').textContent,/зачуван/);
 }
 assert.deepEqual(requests,[]);
 const offline=launch(db,false);el=offline.el;
 await waitFor(()=>el('saved').textContent.includes('MK-MY26')&&el('saved').textContent.includes('EU-MY25'));
 for(const [q,page] of [['Надолнина',308],['Темпомат',448]]){
  offline.type(q);await waitFor(()=>el('manual-results').children.length);
  const first=el('manual-results').children.find(x=>x.children[0].textContent.startsWith('EU-MY25:'));
  assert.ok(first.children[0].textContent.includes('PDF-'+page));
  first.children[2].onclick();assert.equal(el('page').value,page);
  el('next').onclick();assert.equal(el('page').value,page+1);
  el('prev').onclick();assert.equal(el('page').value,page);el('close').onclick();
 }
 offline.type('After-Blow');await delay(280);assert.equal(el('manual-results').children.length,0);
 el('topic').value='fuel';el('topic').onchange();
 el('claims').children[1].children[0].onclick();assert.match(el('page-title').textContent,/MK-MY26 · PDF 2/);
 assert.equal(el('next').disabled,true);el('close').onclick();
 for(const k of ['manual','dealer']){
  el(k+'-remember').checked=false;el(k+'-remember').onchange();
  await waitFor(()=>el(k+'-status').textContent.includes('меморија'));
  el(k+'-remember').checked=true;el(k+'-remember').onchange();
  await waitFor(()=>el(k+'-status').textContent.includes('зачуван'));
  await el(k+'-clear').onclick();
 }
 assert.deepEqual(offline.requests,[]);
 const fresh=launch(db,false);await delay(10);assert.match(fresh.el('saved').textContent,/Нема/);
});
async function waitFor(fn){
 for(let i=0;i<150;i++){if(fn())return;await delay(15)}
 assert.fail('state change timed out');
}

test('third document independent and marked as US-only candidate evidence',async()=>{const db=fakeDB();const a=manualStore(db,'EU-MY25'),b=manualStore(db,'MK-MY26'),c=manualStore(db,'MK-US25');await a.save(new Blob(['EU']));await b.save(new Blob(['MK']));await c.save(new Blob(['US']));await c.remove();assert.equal(await c.load(),undefined);assert.equal(await (await a.load()).text(),'EU');assert.equal(await (await b.load()).text(),'MK');const p={page:25,text:'Притисок во гумите',normalized:'притисок во гумите'};for(const q of ['притисок во гумите','pritisok vo gumite','tire pressure'])assert.equal(searchManual(q,[p],null,'MK-US25')[0].source,'MK-US25:PDF-25');assert.equal(searchManual('After-Blow',[p],null,'MK-US25').length,0)});

test('EU search supports Latin Macedonian queries and extra terminology',()=>{
 const p=(page,text)=>({page,text,normalized:text.toLowerCase()});
 for(const q of ['Темпомат','tempomat','smart cruise control'])assert.equal(searchManual(q,[p(448,'Turning on smart cruise control')])[0].page,448);
 for(const q of ['притисок во гумите','pritisok vo gumite','tire pressure'])assert.equal(searchManual(q,[p(40,'Tyre pressure monitoring system')])[0].page,40);
 assert.equal(searchManual('auto hold',[p(330,'Auto hold')])[0].page,330);
 for(const q of ['AfterBlow','after-blow','scheduled ventilation'])assert.deepEqual(searchManual(q,[p(255,'Automatic drying')]),[]);
});
test('source mismatch warnings require relevant local source anchors',()=>{
 const docs=[{id:'MK-MY26',pages:[{page:1,text:'7DCT'},{page:2,text:'235/55R18'}]},{id:'MK-US25',pages:[{page:263,text:'осум брзини'},{page:586,text:'235/60 R18'}]}];
 assert.deepEqual(sourceConflicts('menuvach',docs)[0].refs,['MK-MY26:PDF-1','MK-US25:PDF-263']);
 assert.deepEqual(sourceConflicts('gumi',docs)[0].refs,['MK-MY26:PDF-2','MK-US25:PDF-586']);
 assert.deepEqual(sourceConflicts('гуми',docs.slice(0,1)),[]);
 assert.deepEqual(sourceConflicts('клима',docs),[]);
});
const allIds=['EU-MY25','MK-MY26','MK-US25'];
const allAvailable=await Promise.all(allIds.map(id=>access(privatePath(id)).then(()=>true,()=>false)));
test('all three original hash-pinned sources, counts and offline third-source restore',{skip:!allAvailable.every(Boolean)},async()=>{
 const db=fakeDB();
 for(const [i,id] of allIds.entries()){
  const blob=new Blob([await readFile(privatePath(id))]);
  const pages=await readManual(blob,id);
  assert.equal(pages.length,[649,2,612][i]);
  await manualStore(db,id).save(blob);
 }
 const offline=launch(db,false);
 await waitFor(()=>allIds.every(id=>offline.el('saved').textContent.includes(id)));
 offline.type('pritisok vo gumite');
 await waitFor(()=>!offline.el('source-conflicts').hidden);
 assert.ok(offline.el('source-conflicts').children.some(n=>n.textContent==='MK-US25:PDF-586'));
 offline.el('mkus-read').onclick();
 assert.match(offline.el('page-title').textContent,/MK-US25/);
 offline.el('close').onclick();
 await offline.el('mkus-clear').onclick();
 await waitFor(()=>!offline.el('saved').textContent.includes('MK-US25'));
 assert.ok(await manualStore(db,'EU-MY25').load());assert.ok(await manualStore(db,'MK-MY26').load());
 assert.deepEqual(offline.requests,[]);
});

test('ten new reviewed facts remain local even with an active online session',async()=>{
 const {el,type,requests}=launch(fakeDB(),true);await delay(5);
 assert.equal(el('activation-fields').hidden,true);
 const newQuestions=['Дали има греење на ретровизорите','ECM mirror','ISOFIX','Детска брава','Rain sensor','Spare wheel','Shift by wire','Drive mode','Rear seat split','E-call'];
 for(const q of newQuestions){
  type(q);assert.equal(el('result').hidden,false,q);assert.equal(el('ask').disabled,true,q);
  assert.match(el('topic').value,/^local-/);
  assert.equal(el('claims').children[1].children[0].textContent,'MK-MY26:PDF-2');
  await el('ask').onclick();
  assert.equal(requests.length,1);
 }
 type('Темпомат');assert.equal(el('ask').disabled,false);await el('ask').onclick();
 assert.deepEqual(requests[1],['/mobile/ask','{"intent":"scc-operation"}']);
});
test('39 merged topics resolve without alias collisions; local facts cite dealer page only',()=>{
 const src=assets['/mobile/app.js'][1];
 const local=JSON.parse(src.match(/const localExtraTopics = (.*);/)[1]);
 const merged={...topics,...local};
 assert.equal(Object.keys(topics).length,29);assert.equal(Object.keys(local).length,10);assert.equal(Object.keys(merged).length,39);
 for(const [id,t] of Object.entries(merged))for(const alias of t.aliases)assert.equal(resolveQuestion(alias,merged),id,alias);
 for(const t of Object.values(local))assert.deepEqual(t.claims.flatMap(c=>c.sources),['MK-MY26:PDF-2']);
});

test('UX2 views and quick categories are local and retain assistant state',async()=>{
 const {el,requests}=launch(fakeDB(),false);await delay(5);
 assert.equal(el('assistant-view').hidden,false);
 assert.equal(el('sources').hidden,true);assert.equal(el('ai-access').hidden,true);
 el('cat-power').onclick();assert.equal(el('category-panel').hidden,false);
 assert.equal(el('category-topics').children.length,5);
 el('category-topics').children[0].onclick();
 assert.equal(el('topic').value,'fuel');assert.equal(el('result').hidden,false);
 assert.equal(el('ask').disabled,true);assert.equal(el('contextual-ai').hidden,false);
 el('nav-documents').onclick();assert.equal(el('assistant-view').hidden,true);assert.equal(el('sources').hidden,false);
 el('nav-settings').onclick();assert.equal(el('ai-access').hidden,false);assert.equal(el('sources').hidden,true);
 el('nav-assistant').onclick();assert.equal(el('assistant-view').hidden,false);assert.equal(el('topic').value,'fuel');
 el('claims').children[1].children[0].onclick();
 assert.equal(el('sources').hidden,false);assert.equal(el('dealer-settings').open,true);
 assert.deepEqual(requests,[]);
});
test('UX2 online action is contextual and local-only topics never enable AI',async()=>{
 const {el,type,requests}=launch(fakeDB(),true);await delay(5);
 type('ECM mirror');assert.equal(el('contextual-ai').hidden,true);assert.equal(el('ask').disabled,true);
 type('Темпомат');assert.equal(el('contextual-ai').hidden,false);assert.equal(el('ask').disabled,false);
 await el('ask').onclick();assert.deepEqual(requests[1],['/mobile/ask','{"intent":"scc-operation"}']);
});

test('UX3 reader handles navigation and invalid page numbers offline',async()=>{
 const db=fakeDB();await manualStore(db,'MK-MY26').save(new Blob(['synthetic']));
 const {el,type,requests}=launch(db,false,async()=>[{page:1,text:'Synthetic page one',printedPage:'i'},{page:2,text:'Synthetic page two',printedPage:'ii'}]);
 await waitFor(()=>el('saved').textContent.includes('MK-MY26'));type('Колку литри има резервоарот');
 const ref=el('claims').children[1].children[0];assert.match(ref.title,/PDF страница 2/);ref.onclick();
 assert.equal(el('reader-progress').value,2);assert.equal(el('next').disabled,true);
 el('prev').onclick();assert.equal(el('reader-progress').value,1);
 el('page').valueAsNumber=3;el('jump').onsubmit({preventDefault(){}});assert.equal(el('page-error').hidden,false);
 el('page').valueAsNumber=2;el('jump').onsubmit({preventDefault(){}});assert.equal(el('page-error').hidden,true);
 el('close').onclick();assert.equal(el('reader-progress').value,0);assert.equal(el('page-text').textContent,'');assert.deepEqual(requests,[]);
});
