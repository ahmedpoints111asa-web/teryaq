const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=__dirname,port=Number(process.env.PORT||4173);
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.ico':'image/x-icon'};
let DATA={countries:[],facilities:[],types:[],egyptGovernorates:[],saudiRegions:[],sources:[]};
try{DATA=JSON.parse(fs.readFileSync(path.join(root,'data','real-data.json'),'utf8'))}catch(e){console.error('data load',e.message)}
let reports=[]; const hits=new Map();
const send=(res,code,obj)=>{res.writeHead(code,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(obj))};
const dist=(a,b,c,d)=>{const R=6371,x=(c-a)*Math.PI/180,y=(d-b)*Math.PI/180;const h=Math.sin(x/2)**2+Math.cos(a*Math.PI/180)*Math.cos(c*Math.PI/180)*Math.sin(y/2)**2;return 2*R*Math.asin(Math.sqrt(h))};
http.createServer((req,res)=>{
 const url=new URL(req.url,`http://${req.headers.host||'localhost'}`),p=url.pathname;
 if(p==='/api/health')return send(res,200,{ok:true,service:'teryaq',mode:'real-source+demo-separated',countries:DATA.countries.length,facilities:DATA.facilities.length,updated:DATA.updated,timestamp:new Date().toISOString()});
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
 if(p==='/api/reports'&&req.method==='GET')return send(res,200,{ok:true,reports:reports.slice(0,100),note:'بلاغات غير مؤكدة ما لم تحمل مصدرًا؛ تخزين مؤقت على Render'});
 if(p==='/api/reports'&&req.method==='POST'){
  const ip=req.socket.remoteAddress||'x',now=Date.now(),arr=(hits.get(ip)||[]).filter(t=>now-t<3600000);
  if(arr.length>=10)return send(res,429,{ok:false,error:'rate limit'});
  arr.push(now);hits.set(ip,arr);let body='';
  req.on('data',c=>{body+=c;if(body.length>8192)req.destroy()});
  req.on('end',()=>{try{const b=JSON.parse(body||'{}');
   if(!b.facility||!b.type||!['out','low','expiry'].includes(b.kind))return send(res,400,{ok:false,error:'facility/type/kind required'});
   const r={id:'rep'+now,facility:String(b.facility).slice(0,160),country:String(b.country||'').slice(0,80),type:String(b.type).slice(0,40),kind:b.kind,note:String(b.note||'').slice(0,280),sourceUrl:String(b.sourceUrl||'').slice(0,300),status:b.sourceUrl?'بلاغ بمصدر — بانتظار مراجعة':'بلاغ نقص غير مؤكد',confidence:b.sourceUrl?'C':'D',createdAt:new Date().toISOString()};
   reports.unshift(r);reports=reports.slice(0,500);send(res,201,{ok:true,report:r});
  }catch{send(res,400,{ok:false,error:'invalid json'})}});
  return;
 }
 if(p.startsWith('/api/'))return send(res,404,{ok:false,error:'not found'});
 const requested=p==='/'?'/index.html':decodeURIComponent(p),file=path.normalize(path.join(root,requested));
 if(!file.startsWith(root)){res.writeHead(403);return res.end('Forbidden')}
 fs.readFile(file,(err,data)=>{if(err){res.writeHead(404);return res.end('Not found')}
  res.writeHead(200,{'Content-Type':mime[path.extname(file).toLowerCase()]||'application/octet-stream','Cache-Control':path.extname(file)==='.html'?'no-cache':'public, max-age=3600','X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin'});res.end(data)});
}).listen(port,'0.0.0.0',()=>console.log(`Teryaq listening on http://0.0.0.0:${port}`));
