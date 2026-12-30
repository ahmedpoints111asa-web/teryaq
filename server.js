const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=__dirname,port=Number(process.env.PORT||4173);
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.ico':'image/x-icon'};
let DATA={countries:[],facilities:[],types:[],egyptGovernorates:[],saudiRegions:[],sources:[]};
try{DATA=JSON.parse(fs.readFileSync(path.join(root,'data','real-data.json'),'utf8'))}catch(e){console.error('data load',e.message)}
let reports=[]; const hits=new Map(); const votes=new Map();
const KINDS=['out','low','expiry','available'];
const freshness=r=>Math.max(0,Math.round(100*Math.exp(-(Date.now()-new Date(r.createdAt))/86400000/3)));
const enrich=r=>{const c=r.confirmations||{confirmed:0,still:0};const base=r.origin==='portal'?72:r.sourceUrl?58:38;const score=Math.max(5,Math.min(98,Math.round(base+c.confirmed*9-c.still*7)));return {...r,confirmations:c,confidenceScore:score,freshness:freshness(r),ageMinutes:Math.max(0,Math.round((Date.now()-new Date(r.createdAt))/60000))}};
const readBody=(req,res,cb)=>{let body='';req.on('data',c=>{body+=c;if(body.length>8192)req.destroy()});req.on('end',()=>{try{cb(JSON.parse(body||'{}'))}catch{send(res,400,{ok:false,error:'invalid json'})}})};
const makeReport=b=>{const now=Date.now();return {id:'rep'+now+Math.random().toString(36).slice(2,7),facilityId:String(b.facilityId||'').slice(0,40),facility:String(b.facility).slice(0,160),country:String(b.country||'').slice(0,80),region:String(b.region||'').slice(0,80),type:String(b.type).slice(0,40),kind:b.kind,note:String(b.note||'').slice(0,280),sourceUrl:String(b.sourceUrl||'').slice(0,300),origin:b.origin||'community',status:b.origin==='portal'?'تحديث منشأة — رمز Demo':b.sourceUrl?'بلاغ بمصدر — قيد المراجعة':b.kind==='available'?'توفر مبلغ عنه — غير مؤكد':'بلاغ نقص — غير مؤكد',confidence:b.origin==='portal'?'B':b.sourceUrl?'C':'D',confirmations:{confirmed:0,still:0},createdAt:new Date().toISOString()}};
const send=(res,code,obj)=>{res.writeHead(code,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(obj))};
const dist=(a,b,c,d)=>{const R=6371,x=(c-a)*Math.PI/180,y=(d-b)*Math.PI/180;const h=Math.sin(x/2)**2+Math.cos(a*Math.PI/180)*Math.cos(c*Math.PI/180)*Math.sin(y/2)**2;return 2*R*Math.asin(Math.sqrt(h))};
http.createServer((req,res)=>{
 const url=new URL(req.url,`http://${req.headers.host||'localhost'}`),p=url.pathname;
 if(p==='/api/health')return send(res,200,{ok:true,service:'teryaq',mode:'shortage-radar+real-source',reports:reports.length,countries:DATA.countries.length,facilities:DATA.facilities.length,updated:DATA.updated,timestamp:new Date().toISOString()});
 if(p==='/api/countries'){const cont=url.searchParams.get('continent');return send(res,200,{ok:true,countries:DATA.countries.filter(c=>!cont||c.continent===cont)})}
 if(p==='/api/types')return send(res,200,{ok:true,types:DATA.types});
 if(p==='/api/regions')return send(res,200,{ok:true,egyptGovernorates:DATA.egyptGovernorates,saudiRegions:DATA.saudiRegions});
 if(p==='/api/sources')return send(res,200,{ok:true,sources:DATA.sources,warning:'لا يوجد مصدر عام لحظي شامل لمخزون كل منشأة في آسيا وأفريقيا؛ الحالة مدرجة/مسجلة لا تعني كمية مؤكدة الآن.'});
 if(p==='/api/facilities'){
  const q=(url.searchParams.get('q')||'').toLowerCase(),country=url.searchParams.get('country'),region=url.searchParams.get('region'),type=url.searchParams.get('type');
  const lat=parseFloat(url.searchParams.get('lat')),lng=parseFloat(url.searchParams.get('lng'));
  let list=DATA.facilities.filter(f=>(!country||country==='all'||f.country===country)&&(!region||region==='all'||f.region===region)&&(!type||type==='all'||f.types.includes(type))&&(!q||`${f.name} ${f.city} ${f.region} ${f.country}`.toLowerCase().includes(q)));
  if(Number.isFinite(lat)&&Number.isFinite(lng))list=list.map(f=>({...f,distanceKm:Math.round(dist(lat,lng,f.lat,f.lng)*10)/10})).sort((a,b)=>a.distanceKm-b.distanceKm);
  return send(res,200,{ok:true,count:list.length,facilities:list.slice(0,300)});
 }
 if(p==='/api/nearest'){
  const lat=parseFloat(url.searchParams.get('lat')),lng=parseFloat(url.searchParams.get('lng')),type=url.searchParams.get('type');
  if(!Number.isFinite(lat)||!Number.isFinite(lng))return send(res,400,{ok:false,error:'lat/lng required'});
  const list=DATA.facilities.filter(f=>!type||type==='all'||f.types.includes(type)).map(f=>({...f,distanceKm:Math.round(dist(lat,lng,f.lat,f.lng)*10)/10})).sort((a,b)=>a.distanceKm-b.distanceKm).slice(0,10);
  return send(res,200,{ok:true,nearest:list});
 }
 if(p==='/api/reports'&&req.method==='GET')return send(res,200,{ok:true,reports:reports.slice(0,100).map(enrich),note:'بلاغات مجتمع/منشأة Demo؛ الثقة والحداثة محسوبتان، والمخزون غير مؤكد لحظيًا'});
 if(p==='/api/reports'&&req.method==='POST'){
  const ip=req.socket.remoteAddress||'x',now=Date.now(),arr=(hits.get(ip)||[]).filter(t=>now-t<3600000);
  if(arr.length>=20)return send(res,429,{ok:false,error:'rate limit'});
  arr.push(now);hits.set(ip,arr);
  readBody(req,res,b=>{
   if(!b.facility||!b.type||!KINDS.includes(b.kind))return send(res,400,{ok:false,error:'facility/type/kind required'});
   const r=makeReport(b);reports.unshift(r);reports=reports.slice(0,500);send(res,201,{ok:true,report:enrich(r)});
  });return;
 }
 const confirmMatch=p.match(/^\/api\/reports\/([^/]+)\/confirm$/);
 if(confirmMatch&&req.method==='POST'){
  readBody(req,res,b=>{
   const r=reports.find(x=>x.id===confirmMatch[1]);if(!r)return send(res,404,{ok:false,error:'report not found'});
   if(!['confirmed','still'].includes(b.vote))return send(res,400,{ok:false,error:'vote required'});
   const voter=String(b.voterId||req.socket.remoteAddress||'anon').slice(0,80),key=r.id+':'+voter,prev=votes.get(key);
   if(prev===b.vote)return send(res,200,{ok:true,already:true,report:enrich(r)});
   r.confirmations=r.confirmations||{confirmed:0,still:0};
   if(prev)r.confirmations[prev]=Math.max(0,r.confirmations[prev]-1);
   r.confirmations[b.vote]++;votes.set(key,b.vote);
   send(res,200,{ok:true,already:false,report:enrich(r)});
  });return;
 }
 if(p==='/api/facility-portal'&&req.method==='POST'){
  readBody(req,res,b=>{
   if(b.code!=='TERYAQ-DEMO')return send(res,403,{ok:false,error:'رمز المنشأة التجريبي غير صحيح'});
   if(!b.facility||!b.type||!KINDS.includes(b.kind))return send(res,400,{ok:false,error:'facility/type/kind required'});
   const r=makeReport({...b,origin:'portal'});reports.unshift(r);reports=reports.slice(0,500);
   send(res,201,{ok:true,report:enrich(r),demo:true});
  });return;
 }
 if(p==='/api/risk'){
  const country=url.searchParams.get('country');
  const facs=DATA.facilities.filter(f=>!country||country==='all'||f.country===country);
  const by={};facs.forEach(f=>{by[f.region]=by[f.region]||{region:f.region,country:f.country,facilities:0,reports:0,score:0};by[f.region].facilities++});
  reports.forEach(r=>{const f=DATA.facilities.find(x=>x.id===r.facilityId||x.name===r.facility);const region=r.region||f?.region;if(!region||!by[region])return;const w={out:34,low:20,expiry:12,available:-16}[r.kind]||0;by[region].reports++;by[region].score+=w*freshness(r)/100});
  const risk=Object.values(by).map(x=>({...x,score:Math.max(0,Math.min(100,Math.round(x.score))),level:x.score>=55?'مرتفع':x.score>=28?'متوسط':x.score>0?'منخفض':'لا بلاغات'})).sort((a,b)=>b.score-a.score);
  return send(res,200,{ok:true,risk,note:'مؤشر بلاغات فقط، ليس قياسًا طبيًا للمخزون'});
 }
 if(p==='/api/transfer'){
  const from=DATA.facilities.find(f=>f.id===url.searchParams.get('facilityId')||f.name===url.searchParams.get('facility'));
  const type=url.searchParams.get('type')||from?.types[0];
  if(!from)return send(res,404,{ok:false,error:'facility not found'});
  const latest=id=>reports.find(r=>r.facilityId===id||r.facility===DATA.facilities.find(f=>f.id===id)?.name);
  const donors=DATA.facilities.filter(f=>f.id!==from.id&&(!type||f.types.includes(type))).map(f=>{const r=latest(f.id);return {...f,distanceKm:Math.round(dist(from.lat,from.lng,f.lat,f.lng)*10)/10,report:r?enrich(r):null,priority:r?.kind==='available'?0:r?.kind==='low'?2:r?.kind==='out'?3:1}}).sort((a,b)=>a.priority-b.priority||a.distanceKm-b.distanceKm).slice(0,5);
  return send(res,200,{ok:true,from,type,donors,note:'الأولوية لتوفر مبلغ عنه حديث، ثم الأقرب المدرج؛ التأكيد الهاتفي واجب'});
 }
 if(p.startsWith('/api/'))return send(res,404,{ok:false,error:'not found'});
 const requested=p==='/'?'/index.html':decodeURIComponent(p),file=path.normalize(path.join(root,requested));
 if(!file.startsWith(root)){res.writeHead(403);return res.end('Forbidden')}
 fs.readFile(file,(err,data)=>{if(err){res.writeHead(404);return res.end('Not found')}
  res.writeHead(200,{'Content-Type':mime[path.extname(file).toLowerCase()]||'application/octet-stream','Cache-Control':path.extname(file)==='.html'?'no-cache':'public, max-age=3600','X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin'});res.end(data)});
}).listen(port,'0.0.0.0',()=>console.log(`Teryaq listening on http://0.0.0.0:${port}`));
