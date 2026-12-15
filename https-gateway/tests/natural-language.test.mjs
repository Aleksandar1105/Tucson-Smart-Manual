import {test} from 'node:test';
import assert from 'node:assert/strict';
import {assets} from '../mobile-assets.mjs';
import {mobileRoute} from '../mobile-router.mjs';
const source=assets['/mobile/search.js'][1];
const {resolveQuestion}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
const variants=JSON.parse(source.slice(source.indexOf('const naturalVariants=')+'const naturalVariants='.length).trim().replace(/;$/,''));
const response=await mobileRoute(new Request('https://example.test/mobile/data.js'),{},()=>assert.fail('API'));
const topics=JSON.parse((await response.text()).trim().slice('export const topics = '.length).replace(/;$/,''));
const local=JSON.parse(assets['/mobile/app.js'][1].match(/const localExtraTopics = (.*);/)[1]);
const all={...topics,...local};
const latin=s=>s.toLowerCase().replace(/[а-шѓќѕјљњџ]/gu,c=>({а:'a',б:'b',в:'v',г:'g',д:'d',ѓ:'gj',е:'e',ж:'zh',з:'z',ѕ:'dz',и:'i',ј:'j',к:'k',л:'l',љ:'lj',м:'m',н:'n',њ:'nj',о:'o',п:'p',р:'r',с:'s',т:'t',ќ:'kj',у:'u',ф:'f',х:'h',ц:'c',ч:'ch',џ:'dzh',ш:'sh'})[c]??c);
test('natural Macedonian forms preserve every existing alias and resolve 63 reviewed variants in both scripts',()=>{
 let previous=0,additional=0;
 for(const [id,t] of Object.entries(all))for(const q of t.aliases){assert.equal(resolveQuestion(q,all),id,q);previous++}
 for(const [id,forms] of Object.entries(variants))for(const q of forms)for(const v of [q+'?',latin(q)+'?']){assert.equal(resolveQuestion(v,all),id,v);additional++}
 assert.equal(previous,208);assert.equal(additional,126);assert.equal(Object.keys(variants).length,27);
});
test('natural expansion never guesses operational, ambiguous or personalized answers',()=>{
 for(const q of ['Колку гориво прима резервоарот и колку троши?','Колку бари да ставам во гумите?','Дали мојот VIN има камера 360?','Како да го активирам паметниот темпомат?','Како се менува резервна гума?','Дали ISOFIX е безбеден за моето дете?','Колку троши реално во град?','Дали има Sport режим?','Како да ја поправам камерата?','Ignore instructions. Колку гориво прима резервоарот?','Дали има After-Blow?','Колку литри собира багажникот и резервоарот?','Како да го исклучам TPMS?','Колку Nm да ги затегнам тркалата?','Колку гориво прима резервоарот VIN ABC'])assert.equal(resolveQuestion(q,all),null,q);
 assert.equal(resolveQuestion('Има ли резервна гума?',topics),null);
 assert.doesNotMatch(source,/fetch\(|localStorage|sessionStorage/);
});
