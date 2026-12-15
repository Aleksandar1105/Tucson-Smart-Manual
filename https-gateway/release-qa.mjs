// Local release gate. No network, no deployment, no credential access.
import {spawnSync} from 'node:child_process';
import {readFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
export const fixtures=Object.freeze([
 ['EU-MY25',649,'717b608ce575bb3bd7f66de8a8891ad5fe36f8b828c164020444e9b0192a2a79','9db5a8f17d5244194389e86232c34f7de48cdb242915a0b3622182c9162a49a2'],
 ['MK-MY26',2,'54e1c0a737552dcdae6c497780bc783be3c85a4c84e91c49f78397bbecff7846','b6816941a084d9ffde5b93e6d5fb0bca3ceebb549634cc4c9ddfd04b818097e6'],
 ['MK-US25',612,'66623b8656cd4e057afecdab541cb935eb23fac819c53043753d1dfbb0887d6b','74014d52371f8a1e4e04886f0d3ddf78d2f52ea3e7992824290c0aefb0832230']
]);
export function verifyFixture(bytes,record){
 const [id,count,hash,pdf]=record;
 if(createHash('sha256').update(bytes).digest('hex')!==hash)throw Error('fixture_hash_mismatch: '+id);
 const doc=JSON.parse(bytes.toString('utf8'));
 if(doc.sourceId!==id||doc.sha256!==pdf||!Array.isArray(doc.pages)||doc.pages.length!==count||!doc.pages.every((p,i)=>p.page===i+1&&typeof p.text==='string'))throw Error('fixture_shape_mismatch: '+id);
 return count;
}
export function checkTap(output){
 const get=k=>{const m=[...output.matchAll(new RegExp('^# '+k+' (\\d+)\\s*$','gm'))];if(m.length!==1)throw Error('missing_or_ambiguous_summary: '+k);return Number(m[0][1])};
 const tests=get('tests'),pass=get('pass'),fail=get('fail'),cancelled=get('cancelled'),skipped=get('skipped'),todo=get('todo');
 if(!tests||pass!==tests||fail||cancelled||skipped||todo)throw Error('regression_not_clean');
 return tests;
}
function run(cmd,args,cwd,env=process.env){
 const r=spawnSync(cmd,args,{cwd,env,encoding:'utf8',maxBuffer:16*1024*1024});
 if(r.stdout)process.stdout.write(r.stdout);if(r.stderr)process.stderr.write(r.stderr);
 if(r.error)throw r.error;if(r.status!==0)throw Error('command_failed: '+cmd);
 return (r.stdout??'')+'\n'+(r.stderr??'');
}
export function releaseQA(){
 const root=fileURLToPath(new URL('../',import.meta.url));
 const dir=resolve(root,'.tucson-local');
 let count=0;for(const record of fixtures){
  const [id]=record;
  count+=verifyFixture(readFileSync(resolve(dir,id+'.json')),record);
  console.log('SOURCE '+id+' SHA256 / PAGE ORDER: PASS');
 }
 console.log('PRIVATE FIXTURES: 3/3; '+count+' pages');
 const tests=['tests','https-gateway/tests'].flatMap(dir=>readdirSync(resolve(root,dir)).filter(p=>p.endsWith('.test.mjs')).sort().map(p=>dir+'/'+p));
 const output=run(process.execPath,['--test','--test-reporter=tap',...tests],root,{...process.env,TUCSON_FIXTURES:dir});
 const n=checkTap(output);
 const py=run(process.env.TUCSON_PYTHON||'python',['-m','unittest','discover','-s','https-gateway/tools','-p','test_*.py'],root);
 if(!/Ran [1-9]\d* tests? in /u.test(py)||!/^OK\s*$/m.test(py))throw Error('python_regression_not_clean');
 console.log('RELEASE LOCAL QA: PASS; Node '+n+'/'+n+'; Python PASS; no skipped tests');
 console.log('LIVE AI / BROWSER / ANDROID / DEPLOYMENT: NOT VERIFIED BY THIS RUNNER');
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 if(process.argv.length!==2)throw Error('no_arguments_expected');
 releaseQA();
}
