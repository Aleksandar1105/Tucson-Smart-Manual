import {MODEL,caseIds,runCase} from './selection-pilot.mjs';
if(process.argv.length!==3||process.argv[2]!=='--confirmed-free-plan')throw Error('Explicit Free plan confirmation required');
const config={freePlanConfirmed:true,accountId:process.env.CLOUDFLARE_ACCOUNT_ID,token:process.env.CLOUDFLARE_AI_TOKEN};
console.log('C8 synthetic ID selection only: '+MODEL);
let passed=0;const ids=caseIds();
for(const id of ids){const r=await runCase(id,config);console.log(JSON.stringify({id,...r}));if(r.pass)passed++;else if(/^(http_|network_|provider_)/.test(r.reason))break;}
console.log('Selection PASS '+passed+'/'+ids.length+'; synthetic evaluation only');
if(passed!==ids.length)process.exitCode=1;
