import {test} from 'node:test';
import assert from 'node:assert/strict';
import {assets} from '../mobile-assets.mjs';
const app=assets['/mobile/app.js'][1],src=app.slice(app.indexOf('function source(id,key){'),app.indexOf("source('EU-MY25','manual');"));
function launch(){
 const nodes=new Map(),docs=new Map(),stored=new Map(),flags={remove:false,save:false,load:false};
 const $=id=>{if(!nodes.has(id))nodes.set(id,{});return nodes.get(id)};
 let active=null,closed=0;
 const store=(_,id)=>({load:async()=>{if(flags.load)throw Error('load');return stored.get(id)},save:async b=>{if(flags.save)throw Error('save');stored.set(id,b)},remove:async()=>{if(flags.remove)throw Error('remove');stored.delete(id)}});
 const reader={close(){closed++;active=null}},read=async b=>{if(b.bad)throw Error('hash');return [{page:1,text:'synthetic'}]};
 const init=Function('$','docs','manualStore','readManual','summary','schedule','openPage','reader','getActive',src.replaceAll('active===doc','getActive()===doc')+'\nreturn source')($,docs,store,read,()=>{},()=>{},()=>{},reader,()=>active);
 return {$,docs,stored,flags,init,activate:doc=>{active=doc},closed:()=>closed,settle:async()=>{for(let i=0;i<12;i++)await Promise.resolve()}};
}
test('D2 failed deletion retains loaded source, exposes retry and only closes reader after acknowledged deletion',async()=>{
 const h=launch(),{$,docs,stored,flags}=h;h.init('EU-MY25','manual');await h.settle();
 assert.equal($('manual-clear').disabled,true);
 $('manual-remember').checked=true;$('manual-file').files=[{slice(){return this}}];await $('manual-file').onchange();
 const doc=docs.get('EU-MY25');assert.equal(doc.saved,true);assert.ok(stored.has('EU-MY25'));h.activate(doc);
 flags.remove=true;await $('manual-clear').onclick();
 assert.ok(doc.pages);assert.ok(stored.has('EU-MY25'));assert.equal($('manual-clear').disabled,false);
 assert.match($('manual-status').textContent,/не е потврдено/);assert.equal(h.closed(),0);
 flags.remove=false;await $('manual-clear').onclick();
 assert.equal(doc.pages,null);assert.equal(stored.has('EU-MY25'),false);assert.equal($('manual-clear').disabled,true);assert.equal(h.closed(),1);
});
test('D2 corrupt local blob remains removable; failed saving never claims persistence',async()=>{
 const h=launch(),{$,docs,stored,flags}=h;stored.set('MK-MY26',{bad:true});h.init('MK-MY26','dealer');await h.settle();
 assert.equal(docs.get('MK-MY26').pages,null);assert.equal($('dealer-clear').disabled,false);
 await $('dealer-clear').onclick();assert.equal(stored.has('MK-MY26'),false);
 flags.save=true;$('dealer-remember').checked=true;$('dealer-file').files=[{slice(){return this}}];await $('dealer-file').onchange();
 assert.ok(docs.get('MK-MY26').pages);assert.equal(docs.get('MK-MY26').saved,false);assert.equal($('dealer-clear').disabled,false);assert.equal(stored.has('MK-MY26'),false);
 flags.load=true;h.init('MK-US25','mkus');await h.settle();assert.equal($('mkus-clear').disabled,false);assert.match($('mkus-status').textContent,/не е достапно/);
});
