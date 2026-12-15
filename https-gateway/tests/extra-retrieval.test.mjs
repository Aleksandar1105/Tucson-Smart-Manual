import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {searchExtra} from '../extra-retrieval.mjs';
import {assets} from '../mobile-assets.mjs';
import {fileURLToPath} from 'node:url';
import {existsSync} from 'node:fs';
const defaultFixtures=fileURLToPath(new URL('../../.tucson-local/',import.meta.url));
const fixtures=process.env.TUCSON_FIXTURES||(existsSync(defaultFixtures+'MK-US25.json')?defaultFixtures:null);
test('embedded mobile retrieval matches tested source exactly',()=>{const src=readFileSync(new URL('../extra-retrieval.mjs',import.meta.url),'utf8');assert.ok(assets['/mobile/manual-search.js'][1].endsWith(src.replace('export function searchExtra','function searchExtra')))});
const ids=['EU-MY25','MK-MY26','MK-US25'];
const hashes=['717b608ce575bb3bd7f66de8a8891ad5fe36f8b828c164020444e9b0192a2a79','54e1c0a737552dcdae6c497780bc783be3c85a4c84e91c49f78397bbecff7846','66623b8656cd4e057afecdab541cb935eb23fac819c53043753d1dfbb0887d6b'];
const cases=[['Како да ја отворам вратичката за полнење гориво?',204],['tecnost za brishachi',576],['детска брава',172],['brake fluid',576],['osiguruvach',594],['baterija na kluchot',150],['четири трепкачи',515],['заден бришач',229],['tyre mobility kit',533],['ISOFIX',83],['panoramski pokriv',192],['сензор за дожд',227]];
test('unknown, ambiguous and unconfirmed feature requests do not produce extra evidence',()=>{
 const pages=[{page:204,text:'Fuel filler door. Sunroof.'}];
 assert.equal(searchExtra('weather',pages,'EU-MY25'),null);
 assert.deepEqual(searchExtra('AfterBlow fuel filler door',pages,'EU-MY25'),[]);
 assert.deepEqual(searchExtra('fuel filler door and sunroof',pages,'EU-MY25'),[]);
 assert.deepEqual(searchExtra('fuel filler door',pages,'UNKNOWN'),[]);
});
test('additional route preserves provenance, chapter bounds and excerpt limits',()=>{
 const pages=[{page:204,printedPage:'5-62',text:'Opening the fuel filler door. '+('text '.repeat(100))},{page:642,text:'Fuel filler door'}];
 const hits=searchExtra('open fuel filler door',pages,'EU-MY25');
 assert.equal(hits.length,1);assert.equal(hits[0].source,'EU-MY25:PDF-204');assert.equal(hits[0].printedPage,'5-62');assert.ok(hits[0].excerpt.length<=322);
});
let docs;
if(fixtures){docs=Object.fromEntries(ids.map((id,i)=>{const b=readFileSync(fixtures+'/'+id+'.json');assert.equal(createHash('sha256').update(b).digest('hex'),hashes[i]);const d=JSON.parse(b);assert.equal(d.sourceId,id);assert.equal(d.pages.length,[649,2,612][i]);assert.ok(d.pages.every((p,j)=>p.page===j+1));return [id,d.pages]}))}
for(const [q,expected] of cases)test('real corpus: '+q,{skip:!fixtures},()=>{
 const all=ids.flatMap(id=>searchExtra(q,docs[id],id)??[]);
 assert.ok(all.some(h=>h.source==='EU-MY25:PDF-'+expected),JSON.stringify(all.map(h=>h.source)));
 for(const hit of all){const [id,n]=hit.source.split(':PDF-');assert.ok(docs[id][Number(n)-1]);assert.ok(hit.excerpt.length<=322)}
});
test('real corpus: extra search keeps US and dealer citations distinct',{skip:!fixtures},()=>{
 assert.ok(searchExtra('fuel filler door',docs['MK-US25'],'MK-US25').some(h=>h.source==='MK-US25:PDF-191'));
 assert.ok(searchExtra('ISOFIX',docs['MK-MY26'],'MK-MY26').some(h=>h.source==='MK-MY26:PDF-2'));
});
