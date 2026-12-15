// Run only after confirming Workers Free and no paid overage. Never paste credentials in chat.
import {MODEL,caseIds,runCase} from './cloudflare-pilot.mjs';
const onlyFailed=process.argv[3]==='--failed-only';
if(!(process.argv.length===3||process.argv.length===4&&onlyFailed)||process.argv[2]!=='--confirmed-free-plan'){
 console.error('Requires explicit --confirmed-free-plan after checking the account plan.');process.exitCode=1;
}else{
 const config={freePlanConfirmed:true,accountId:process.env.CLOUDFLARE_ACCOUNT_ID,token:process.env.CLOUDFLARE_AI_TOKEN};
 if(!/^[a-f0-9]{32}$/i.test(config.accountId??'')||!config.token){console.error('Set CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_AI_TOKEN locally in a temporary environment.');process.exitCode=1;}
 else{
  console.log('Synthetic-only model: '+MODEL);
  let passed=0;
  const ids=onlyFailed?caseIds().filter(id=>id==='capacity'||id==='market'):caseIds();
  for(const id of ids){
   const r=await runCase(id,config);
   console.log(JSON.stringify({id,...r}));if(r.pass)passed++;
   else if(/^(http_|network_|provider_)/.test(r.reason))break;
  }
  console.log('Structural/numeric PASS '+passed+'/'+ids.length+'; human Macedonian and factual review required.');
  if(passed!==ids.length)process.exitCode=1;
 }
}
