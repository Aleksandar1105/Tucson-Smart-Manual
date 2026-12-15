import {test} from 'node:test';
import assert from 'node:assert/strict';
import {assets} from '../mobile-assets.mjs';
const app=assets['/mobile/app.js'][1];
const source=app.slice(app.indexOf('function createVoice('),app.indexOf('const voice=createVoice('));
const createVoice=Function(source+'\nreturn createVoice')();
function setup(){
 let last,started=0,aborted=0,state,transcript,availability='available',opts,seq=0;
 const timers=new Map();
 class Engine{static async available(o){opts=o;return availability}processLocally=false;constructor(){last=this}start(){started++}abort(){aborted++}}
 const cfg={getEngine:()=>Engine,isSecure:()=>true,onState:s=>state=s,onText:t=>transcript=t,setTimer:f=>{timers.set(++seq,f);return seq},clearTimer:t=>timers.delete(t)};
 return {cfg,voice:createVoice(cfg),setAvailability:v=>availability=v,get:()=>({last,started,aborted,state,transcript,opts,timers})};
}
test('UX5 requires confirmed installed Macedonian pack and explicit local mode',async()=>{
 const h=setup();await h.voice.start();let s=h.get();
 assert.deepEqual(s.opts,{langs:['mk-MK'],processLocally:true});assert.equal(s.last.processLocally,true);
 assert.equal(s.last.lang,'mk-MK');assert.equal(s.last.continuous,false);assert.equal(s.last.interimResults,false);
 const stale=s.last.onresult;stale({resultIndex:0,results:[{isFinal:true,0:{transcript:'Колку литри?'}}]});
 s=h.get();assert.equal(s.state,'review');assert.equal(s.transcript,'Колку литри?');assert.equal(s.timers.size,0);
 stale({results:[{isFinal:true,0:{transcript:'stale'}}]});assert.equal(h.get().transcript,'Колку литри?');
 h.setAvailability('downloadable');await h.voice.start();assert.equal(h.get().state,'unavailable');assert.equal(h.get().started,1);
 h.setAvailability('available');await h.voice.start();h.voice.cancel();assert.equal(h.get().state,'idle');assert.equal(h.get().aborted,2);
});
test('UX5 fails closed without local API or secure context and ignores late availability',async()=>{
 const h=setup();await createVoice({...h.cfg,getEngine:()=>undefined}).start();assert.equal(h.get().state,'unavailable');
 await createVoice({...h.cfg,isSecure:()=>false}).start();assert.equal(h.get().started,0);
 let resolve;class Delayed{static available(){return new Promise(r=>resolve=r)}constructor(){assert.fail('cancelled recognition started')}}
 const v=createVoice({...h.cfg,getEngine:()=>Delayed});const pending=v.start();v.cancel();resolve('available');await pending;assert.equal(h.get().state,'idle');
 assert.doesNotMatch(source,/fetch\(|\.install\(|localStorage|sessionStorage/);
});
test('UX5 editable preview is not submitted automatically and voice cancels when leaving',()=>{
 const html=assets['/mobile/'][1];for(const id of ['voice-open','voice-panel','voice-start','voice-cancel','voice-preview','voice-text','voice-apply'])assert.ok(html.includes('id="'+id+'"'));
 const apply=app.slice(app.indexOf("$('voice-apply').addEventListener"),app.indexOf("document.addEventListener?.('visibilitychange'"));
 assert.match(apply,/selected=null/);assert.doesNotMatch(apply,/update\(|fetch\(|schedule\(/);
 assert.match(app,/if\(view!=='assistant'\)closeVoice\(\)/);
 assert.match(app,/pagehide',\(\)=>\{clear\(\);closeVoice\(\)\}/);
});
