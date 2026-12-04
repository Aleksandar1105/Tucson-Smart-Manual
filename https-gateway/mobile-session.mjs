// Single-device, revocable 30-day session. Only a keyed digest is stored in Durable Object storage.
export const COOKIE='__Host-tucson-session';
export const TTL=30*86400;
const hex=/^[a-f0-9]{64}$/;
const toHex=b=>Array.from(b,x=>x.toString(16).padStart(2,'0')).join('');
export function sameSecret(a,b){if(typeof a!=='string'||typeof b!=='string'||!hex.test(a)||!hex.test(b))return false;let diff=0;for(let i=0;i<64;i++)diff|=a.charCodeAt(i)^b.charCodeAt(i);return diff===0}
function cookieValue(req){const matches=(req.headers.get('cookie')??'').split(';').map(x=>x.trim()).filter(x=>x.startsWith(COOKIE+'='));const v=matches.length===1?matches[0].slice(COOKIE.length+1):'';return hex.test(v)?v:null}
function cookie(v,maxAge){return `${COOKIE}=${v}; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=${maxAge}`}
const result=(status,error,extra={})=>Response.json(error?{error}:{ok:true},{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer',...extra}});
async function digest(secret,value){const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);return toHex(new Uint8Array(await crypto.subtle.sign('HMAC',key,new TextEncoder().encode('tucson-mobile-v1:'+value))))}
async function store(env,action,value){const h=await digest(env.ACCESS_TOKEN,value);return env.QUOTA.get(env.QUOTA.idFromName('global')).fetch('https://quota.internal/session/'+action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({hash:h})})}
export async function sessionStorage(req,storage,now=Date.now()){
 if(req.method!=='POST')return result(405,'method');const action=new URL(req.url).pathname.split('/').pop();
 if(!['create','check','revoke'].includes(action))return result(404,'not_found');
 let h;try{h=(await req.json()).hash}catch{return result(400,'invalid_session')};if(typeof h!=='string'||!hex.test(h))return result(400,'invalid_session');
 return storage.transaction(async tx=>{if(action==='create'){await tx.put('mobile-session',{hash:h,expires:now+TTL*1000});return result(200)}const s=await tx.get('mobile-session');if(!s||!sameSecret(h,s.hash)||!Number.isSafeInteger(s.expires)||s.expires<=now)return result(401,'unauthorized');if(action==='revoke')await tx.delete('mobile-session');return result(200)});
}
export async function sessionRoute(req,env,action){
 if(!hex.test(env.ACCESS_TOKEN??'')||!env.QUOTA)return result(503,'not_configured');
 try{
  if(action==='activate'){
   if(env.ENABLED!=='YES')return result(503,'not_configured');
   if(!sameSecret((req.headers.get('authorization')??'').replace(/^Bearer /,''),env.ACCESS_TOKEN)||!/^Bearer [a-f0-9]{64}$/.test(req.headers.get('authorization')??''))return result(401,'unauthorized');
   const value=toHex(crypto.getRandomValues(new Uint8Array(32)));const r=await store(env,'create',value);return r.ok?result(200,null,{'Set-Cookie':cookie(value,TTL)}):result(503,'session_unavailable');
  }
  const value=cookieValue(req);if(!value)return result(401,'unauthorized');
  const r=await store(env,action==='logout'?'revoke':'check',value);
  if(r.status===401)return result(401,'unauthorized',{'Set-Cookie':cookie('',0)});
  if(!r.ok)return result(503,'session_unavailable');
  return result(200,null,action==='logout'?{'Set-Cookie':cookie('',0)}:{});
 }catch{return result(503,'session_unavailable')}
}
