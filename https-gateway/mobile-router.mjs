import {sessionRoute} from './mobile-session.mjs';
import {assets} from './mobile-assets.mjs';
import {catalog} from './catalog.mjs';
const labels={fuel:'Резервоар за гориво',dct:'Степени на 7DCT',svm:'Камера 360° (SVM)',wireless:'Безжично полнење',tyres:'Димензии на гуми','heated-wheel':'Греење на волан','heated-seats':'Греење на предни седишта',ambient:'Амбиентално осветлување',hda:'Highway Driving Assist (HDA)',hud:'Head-up дисплеј (HUD)',sunroof:'Панорамски покрив',boot:'Капацитет на багажник',wheelbase:'Меѓуоскино растојание'};
const topics=Object.fromEntries(Object.entries(catalog).map(([id,e])=>[id,{label:labels[id],claims:e.local.claims,fitment:e.fitment}]));
const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY','Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; worker-src 'self'; manifest-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"};
const reject=(status,error)=>Response.json({error},{status,headers});
export async function mobileRoute(req,env,handle){
 const u=new URL(req.url);if(!u.pathname.startsWith('/mobile/'))return handle(req,env);
 if(u.protocol!=='https:')return reject(403,'https_required');
 if(u.search)return reject(404,'not_found');
 if(['/mobile/ask','/mobile/session/activate','/mobile/session/status','/mobile/session/logout'].includes(u.pathname)){
  if(req.method!=='POST')return reject(405,'method');
  if(req.headers.get('origin')!==u.origin||req.headers.get('x-tucson-mobile')!=='1'||(req.headers.has('sec-fetch-site')&&req.headers.get('sec-fetch-site')!=='same-origin'))return reject(403,'browser_disabled');
  if(u.pathname!=='/mobile/ask')return sessionRoute(req,env,u.pathname.split('/').pop());
  // Explicit same-origin gate above; existing auth, quota, body validation and AI path remain authoritative.
  const h=new Headers();for(const k of ['authorization','content-type']){const v=req.headers.get(k);if(v!==null)h.set(k,v)}
  if(!h.has('authorization')){const session=await sessionRoute(req,env,'status');if(!session.ok)return session;h.set('authorization','Bearer '+env.ACCESS_TOKEN)}
  return handle(new Request(new URL('/ask',u),{method:'POST',headers:h,body:req.body,duplex:'half'}),env);
 }
 if(req.method!=='GET')return reject(405,'method');
 if(u.pathname==='/mobile/data.js')return new Response('export const topics = '+JSON.stringify(topics)+';\n',{headers:{...headers,'Content-Type':'text/javascript; charset=utf-8'}});
 if(!Object.hasOwn(assets,u.pathname))return reject(404,'not_found');
 const [type,body]=assets[u.pathname];return new Response(type==='image/png'?Uint8Array.from(atob(body),c=>c.charCodeAt(0)):body,{headers:{...headers,'Content-Type':type}});
}
