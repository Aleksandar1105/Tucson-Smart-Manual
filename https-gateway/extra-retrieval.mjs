// Additional local retrieval routes; return null when the query is not covered.
// All hits are candidate excerpts, never verified vehicle-specific instructions.
export function searchExtra(question,pages,source){
 const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
 if(typeof question!=='string'||question.length>300||!Array.isArray(pages)||!['EU-MY25','MK-MY26','MK-US25'].includes(source))return [];
 const q=norm(question);
 if(/after\s*blow|scheduled ventilation|автоматск\p{L}*\s+проветрува\p{L}*\s+по\s+паркирање/u.test(q))return [];
 const rules=[
  [/fuel filler door|fuel cap|вратичк\p{L}*\s+.{0,20}гориво|капач\p{L}*\s+.{0,20}гориво|vratichk\w*\s+.{0,20}gorivo|kapach\w*\s+.{0,20}gorivo/u,['fuel filler door','fuel filler cap'],['вратичка за полнење гориво','вратичката за полнење гориво','капаче на резервоарот'],[143,273]],
  [/washer fluid|течност\p{L}*\s+.{0,20}(?:бришач|миење)|(?:technost|tecnost|tečnost)\w*\s+.{0,20}brishach/u,['windscreen washer fluid','washer fluid'],['течност за бришачи','течност за миење','течноста за миење'],[554,638]],
  [/child (?:safety lock|protector|door lock)|детск\p{L}*\s+брав|заклучува\p{L}*\s+.{0,35}деца|заштита на деца|detsk\w*\s+brav/u,['child protector rear door','child safety lock'],['заштита на деца','безбедносна брава за деца','заклучување на задните врати'],[143,273]],
  [/brake fluid|течност\p{L}*\s+.{0,20}сопирач|(?:technost|tecnost|tečnost)\w*\s+.{0,20}sopirach/u,['brake fluid','brake clutch fluid'],['течност за сопирачка','течноста за сопирачка','течност за сопирачки'],[554,638]],
  [/fuse|осигурувач|osiguruvach/u,['fuse replacement','replacing a blown fuse','fuse panel'],['замена на осигурувачи','замена на осигурувач','табла за осигурувачи'],[554,638]],
  [/key battery|battery.{0,20}(?:key|remote)|батериј\p{L}*\s+.{0,20}клуч|клуч\p{L}*\s+.{0,20}батериј|baterij\w*\s+.{0,20}kluch/u,['battery replacement','key battery'],['замена на батеријата','батерија на клучот'],[143,160]],
  [/hazard (?:warning|light)|четири трепкач|сите трепкач|предупредувачк\p{L}*\s+трепкач|chetiri trepkach/u,['hazard warning flasher','hazard warning lamp'],['трепкачи за предупредување','трепкачите за предупредување'],[513,548]],
  [/rear (?:window|windscreen) wiper|зад\p{L}*\s+бришач|бришач\p{L}*\s+.{0,20}зад\p{L}*\s+стакло|zaden brishach/u,['rear windscreen wipers','rear window wiper'],['заден бришач','бришач на задното стакло','бришачи на задното стакло'],[143,273]],
  [/tyre mobility kit|tire mobility kit|комплет\p{L}*\s+.{0,25}поправка\s+.{0,15}гум|komplet\w*\s+.{0,25}popravka/u,['tyre mobility kit','tire mobility kit'],['комплет за поправка на гуми','комплет за поправка на гума'],[513,548]],
  [/isofix|детско седиште|detsko sedishte/u,['isofix anchorage','isofix'],['isofix','детско седиште','детски седишта'],[47,104]],
  [/sunroof|панорамск\p{L}*\s+покрив|сончев\p{L}*\s+покрив|panoramsk\w*\s+pokriv/u,['panorama sunroof','sunroof'],['панорамски сончев покрив','панорамски покрив','сончев покрив'],[143,273]],
  [/rain sensor|сензор\p{L}*\s+за дожд|senzor\w*\s+za dozhd/u,['rain sensor'],['сензор за дожд','сензорот за дожд'],[143,273]]
 ];
 const selected=rules.filter(([re])=>re.test(q));
 if(!selected.length)return null;
 if(selected.length!==1)return [];
 const [,en,mk,range]=selected[0],terms=source==='EU-MY25'?en:mk;
 const hits=[];
 for(const p of pages){
  if(typeof p.text!=='string'||!Number.isInteger(p.page))continue;
  if(source==='EU-MY25'&&(p.page<range[0]||p.page>range[1]))continue;
  if(source==='MK-US25'&&(p.page<8||p.page>=600))continue;
  if(source!=='MK-MY26'&&(p.text.match(/\.{5,}/gu)||[]).length>=3)continue;
  const n=norm(p.text),header=norm(p.text.split('\n').filter(x=>x.trim()).slice(0,7).join(' '));
  const matches=terms.filter(t=>(' '+n+' ').includes(' '+t+' '));
  if(!matches.length)continue;
  let score=matches.reduce((sum,t)=>sum+4*t.split(' ').length+Math.min(4,n.split(t).length-1)+(header.includes(t)?20:0),0);
  if(source==='EU-MY25'){
   if(en[0]==='fuel filler door'&&/отворам|отвори|open|otvor/u.test(q)&&header.includes('opening the fuel filler door'))score+=70;
   if(en[0]==='windscreen washer fluid'&&n.includes('checking the washer fluid level'))score+=50;
   if(en[0]==='brake fluid'&&n.includes('checking the brake clutch fluid level'))score+=50;
  }
  const term=matches.sort((a,b)=>b.length-a.length)[0];
  const plain=p.text.replace(/\s+/gu,' '),pos=plain.toLowerCase().indexOf(term),start=Math.max(0,pos-65);
  hits.push({page:p.page,printedPage:p.printedPage??null,source:source+':PDF-'+p.page,excerpt:(start?'…':'')+plain.slice(start,start+320)+(start+320<plain.length?'…':''),score});
 }
 return hits.sort((a,b)=>b.score-a.score||a.page-b.page).slice(0,source==='MK-MY26'?2:4);
}
