// Run explicitly from an authenticated Wrangler workstation. No API keys or document uploads.
import {spawnSync} from 'node:child_process';
import {readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {setTimeout as delay} from 'node:timers/promises';
import {mobileRoute} from './mobile-router.mjs';
import {assets} from './mobile-assets.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const gateway=fileURLToPath(new URL('.',import.meta.url));
function run(cmd,args,cwd){
 const result=spawnSync(cmd,args,{cwd,stdio:'inherit'});
 if(result.error)throw result.error;
 if(result.status!==0)throw Error('Command failed: '+cmd);
}
if(process.argv[2]!=='--enable-private-preview')throw Error('Explicit --enable-private-preview argument required');
const tests=['tests','https-gateway/tests'].flatMap(dir=>readdirSync(root+dir).filter(p=>p.endsWith('.test.mjs')).map(p=>dir+'/'+p));
run(process.execPath,['--test',...tests],root);
const windows=process.platform==='win32';
if(windows)run('cmd.exe',['/d','/c','npx.cmd --yes wrangler@4 deploy --var ENABLED:YES'],gateway);
else run('npx',['--yes','wrangler@4','deploy','--var','ENABLED:YES'],gateway);

const origin='https://tucson-private-ai-preview.todoroski-aleksandar.workers.dev';
const paths=[...Object.keys(assets),'/mobile/data.js'];
for(let i=0;i<6;i++){
 await delay(5000);
 try{
  await Promise.all(paths.map(async path=>{
   const expected=await mobileRoute(new Request(origin+path),{},()=>{throw Error('Unexpected route')});
   const live=await fetch(origin+path,{redirect:'error',cache:'no-store',signal:AbortSignal.timeout(12000)});
   if(!live.ok||!Buffer.from(await live.arrayBuffer()).equals(Buffer.from(await expected.arrayBuffer())))throw Error(path);
  }));
  console.log('V3.0.8 private preview verified. Static files: '+paths.length+'/'+paths.length);
  console.log(origin+'/mobile/');
  break;
 }catch{
  if(i===5)throw Error('Deployment completed but remote assets could not be verified. Check Wrangler before continuing.');
  console.log('Waiting for the updated mobile files...');
 }
}
