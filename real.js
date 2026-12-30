(() => {
'use strict';
const $=s=>document.querySelector(s), esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let DATA=null,map=null,markers=[],userPos=null,lastResults=[];

const KIND={out:{label:'نافد',cls:'out'},low:{label:'نقص',cls:'low'},expiry:{label:'قرب انتهاء',cls:'expiry'},available:{label:'توفر مبلغ عنه',cls:'available'}};
const voterId=()=>{let v=localStorage.getItem('teryaq-voter');if(!v){v='v'+Math.random().toString(36).slice(2)+Date.now().toString(36);localStorage.setItem('teryaq-voter',v)}return v};
const ageText=r=>{const m=r.ageMinutes??Math.max(0,Math.round((Date.now()-new Date(r.createdAt))/60000));return m<1?'الآن':m<60?`قبل ${m} دقيقة`:m<1440?`قبل ${Math.round(m/60)} ساعة`:`قبل ${Math.round(m/1440)} يوم`};
const freshOf=r=>r.freshness??Math.max(0,Math.round(100*Math.exp(-(Date.now()-new Date(r.createdAt))/86400000/3)));
const scoreOf=r=>r.confidenceScore??Math.max(5,Math.min(98,(r.origin==='portal'?72:r.sourceUrl?58:38)+(r.confirmations?.confirmed||0)*9-(r.confirmations?.still||0)*7));
const typeName=id=>DATA?.types.find(t=>t.id===id)?.name||id;
function reportBanner(r){
 if(!r)return '';
 const k=KIND[r.kind]||KIND.low,c=r.confirmations||{confirmed:0,still:0};
 return `<div class="signal signal-${k.cls}">
  <div class="signal-top"><strong>${k.label}</strong><span>${ageText(r)} · ثقة ${scoreOf(r)}%</span></div>
  <div class="fresh-bar" aria-label="حداثة البلاغ ${freshOf(r)} بالمئة"><i style="width:${freshOf(r)}%"></i></div>
  <small>${esc(r.status)} · ${esc(typeName(r.type))}</small>
  <div class="signal-actions">
   <button class="real-chip signal-confirm" data-confirm="${r.id}" data-vote="confirmed">أكدت بنفسي · ${c.confirmed}</button>
   <button class="real-chip" data-confirm="${r.id}" data-vote="still">لسه ناقص · ${c.still}</button>
  </div></div>`;
}
const saved=()=>JSON.parse(localStorage.getItem('teryaq-real-saved')||'[]');
async function load(){
 try{const r=await fetch('/api/countries');const c=await r.json();
  const [f,t,reg,src,rep]=await Promise.all(['/api/facilities','/api/types','/api/regions','/api/sources','/api/reports'].map(u=>fetch(u).then(x=>x.json())));
  DATA={countries:c.countries,facilities:f.facilities,types:t.types,...reg,sources:src.sources,reports:rep.reports};
 }catch(e){DATA=await fetch('data/real-data.json').then(r=>r.json());DATA.reports=[]}
 init();
}
function countryOptions(){
 const cont=$('#realContinent').value;
 const list=DATA.countries.filter(c=>cont==='all'||c.continent===cont);
 $('#realCountry').innerHTML='<option value="all">كل الدول ('+list.length+')</option>'+list.map(c=>`<option value="${esc(c.name)}">${esc(c.name)}</option>`).join('');
 if(list.some(c=>c.name==='مصر'))$('#realCountry').value='مصر';
 regionOptions(); countryStatus();
}
function regionOptions(){
 const country=$('#realCountry').value;let opts=['all'];
 if(country==='مصر')opts=opts.concat(DATA.egyptGovernorates.map(x=>x.name));
 else if(country==='السعودية')opts=opts.concat(DATA.saudiRegions.map(x=>x.name));
 $('#realRegion').innerHTML=opts.map(x=>`<option value="${esc(x)}">${x==='all'?'كل المحافظات/المناطق':esc(x)}</option>`).join('');
}
function countryStatus(){
 const name=$('#realCountry').value,c=DATA.countries.find(x=>x.name===name);
 $('#countryStatus').innerHTML=c?`<strong class="cs-name">${esc(c.name)}</strong><p class="cs-note">${esc(c.dataStatus)}</p><div class="cs-row"><span>رقم الطوارئ</span>${c.emergency?`<a href="tel:${esc(c.emergency)}"><bdi dir="ltr">${esc(c.emergency)}</bdi></a>`:'<b>تحقق محليًا</b>'}</div><a class="cs-source" target="_blank" rel="noopener" href="${esc(c.sourceUrl)}">مصدر البيانات <bdi dir="ltr">WHO</bdi></a>`:'<p class="cs-note">اختر دولة لعرض حالة بياناتها ورقم طوارئها.</p>';
}
function dist(a,b,c,d){const R=6371,x=(c-a)*Math.PI/180,y=(d-b)*Math.PI/180,h=Math.sin(x/2)**2+Math.cos(a*Math.PI/180)*Math.cos(c*Math.PI/180)*Math.sin(y/2)**2;return 2*R*Math.asin(Math.sqrt(h))}
function initMap(){
 if(!window.L){$('#mapFallback').hidden=false;return}
 map=L.map('realMap',{scrollWheelZoom:true}).setView([27,32],4);
 const gridTile='data:image/svg+xml;utf8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><rect width="256" height="256" fill="#dfe7ec"/><path d="M0 0H256M0 64H256M0 128H256M0 192H256M0 0V256M64 0V256M128 0V256M192 0V256" stroke="#b9c6cf" stroke-width="1"/></svg>');
 const tiles=L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap contributors',maxZoom:18,errorTileUrl:gridTile});
 let tilesLoaded=0,tilesFailed=0;
 const syncTileFallback=()=>{$('#mapFallback').hidden=!(tilesFailed>0&&tilesLoaded===0)};
 tiles.on('tileload',e=>{if(e.tile&&String(e.tile.src).startsWith('data:'))return;tilesLoaded++;syncTileFallback()});
 tiles.on('tileerror',()=>{tilesFailed++;syncTileFallback()});
 tiles.addTo(map);
 setTimeout(()=>{if(tilesLoaded===0)$('#mapFallback').hidden=false},7000);
 map.on('click',e=>{userPos=[e.latlng.lat,e.latlng.lng];search(true)});
}
function drawMap(list){
 if(!map)return;markers.forEach(m=>m.remove());markers=[];
 list.slice(0,120).forEach(f=>{const rep=reportFor(f),cls=rep?'pin-'+rep.kind:'pin-listed';const m=L.marker([f.lat,f.lng],{icon:L.divIcon({className:'real-pin '+cls,html:'<span></span>',iconSize:[20,20],iconAnchor:[10,10]})}).addTo(map).bindPopup(`<strong>${esc(f.name)}</strong><br>${esc(f.city)}، ${esc(f.country)}<br>${rep?`<b>${KIND[rep.kind]?.label||rep.kind}</b> · ${ageText(rep)} · ثقة ${scoreOf(rep)}%<br>`:''}${esc(f.status)}<br><a target="_blank" href="https://www.google.com/maps/dir/?api=1&destination=${f.lat},${f.lng}">اتجاهات</a>`);markers.push(m)});
 if(userPos){const m=L.circleMarker(userPos,{radius:9,color:'#d92d20'}).addTo(map).bindPopup('موقعك');markers.push(m)}
 if(list.length)map.fitBounds(L.latLngBounds(list.slice(0,60).map(f=>[f.lat,f.lng]).concat(userPos?[userPos]:[])).pad(.12));
 setTimeout(()=>map.invalidateSize(),200);
}
function reportFor(f){return (DATA.reports||[]).find(r=>r.facility===f.name)}
function card(f){
 const rep=reportFor(f),isSaved=saved().includes(f.id);
 const dirs=`https://www.google.com/maps/dir/?api=1&destination=${f.lat},${f.lng}${userPos?`&origin=${userPos[0]},${userPos[1]}`:''}`;
 const osm=`https://www.openstreetmap.org/directions?to=${f.lat}%2C${f.lng}`;
 return `<article class="real-card" data-id="${f.id}">
  <div class="real-card-top"><span class="real-place"><i></i>${esc(f.country)} · ${esc(f.region)}</span><span class="confidence">ثقة <bdi>${esc(f.confidence)}</bdi></span></div>
  <h3>${esc(f.name)}</h3>
  <p class="real-city">${esc(f.city)}</p>
  <dl class="real-facts">
   <div class="real-fact"><dt>الحالة</dt><dd>${esc(f.status)}</dd></div>
   <div class="real-fact"><dt>المخزون</dt><dd>${esc(f.stock)}</dd></div>
   ${f.distanceKm!=null?`<div class="real-fact"><dt>المسافة</dt><dd><bdi>${f.distanceKm}</bdi> كم من موقعك</dd></div>`:''}
   <div class="real-fact real-source"><dt>المصدر</dt><dd><a target="_blank" rel="noopener" href="${esc(f.sourceUrl)}">${esc(f.source)}</a><small>آخر تحديث للبيانات: <bdi>${esc(f.updated)}</bdi></small></dd></div>
  </dl>
  ${reportBanner(rep)}
  <div class="real-card-actions">
   <a class="real-chip real-chip-main" target="_blank" rel="noopener" href="${dirs}">اتجاهات <bdi>Google</bdi></a>
   <a class="real-chip" target="_blank" rel="noopener" href="${osm}"><bdi>OSM</bdi></a>
   ${f.phone?`<a class="real-chip" href="tel:${esc(f.phone)}">اتصال</a>`:''}
   <button class="real-chip" data-save-real="${f.id}">${isSaved?'محفوظة':'حفظ'}</button>
   <button class="real-chip" data-share="${f.id}">مشاركة</button>
   <button class="real-chip" data-report="${esc(f.name)}">أرسل إشارة</button>
   ${rep&&['out','low'].includes(rep.kind)?`<button class="real-chip real-chip-transfer" data-transfer="${f.id}">اطلب نقل جرعة</button>`:''}
  </div>
 </article>`;
}
async function search(nearest=false){
 const country=$('#realCountry').value,region=$('#realRegion').value,type=$('#realType').value,q=$('#realQuery').value.trim();
 let list=DATA.facilities.filter(f=>(country==='all'||f.country===country)&&(region==='all'||f.region===region)&&(type==='all'||f.types.includes(type))&&(!q||`${f.name} ${f.city} ${f.region} ${f.country}`.toLowerCase().includes(q.toLowerCase())));
 if(userPos)list=list.map(f=>({...f,distanceKm:Math.round(dist(userPos[0],userPos[1],f.lat,f.lng)*10)/10})).sort((a,b)=>a.distanceKm-b.distanceKm);
 lastResults=list;
 const c=DATA.countries.find(x=>x.name===country);
 $('#realStatus').textContent=list.length?`${list.length} منشأة. الأقرب لا يعني موجودًا الآن — اتصل أولًا.`:(c?`لا توجد منشأة مصل موثقة في قاعدتنا لـ${c.name}. ${c.dataStatus}. اتصل بالطوارئ ${c.emergency||'المحلية'} أو توجه لأقرب مستشفى.`:'لا نتائج مطابقة.');
 $('#realResults').innerHTML=list.length?list.slice(0,60).map(card).join(''):`<div class="empty-state"><h3>لا توجد بيانات منشأة موثقة هنا</h3><p>لا نختلق مستشفى أو مخزونًا. استخدم رقم طوارئ الدولة أو أقرب مستشفى، وراجع مصدر WHO.</p></div>`;
 drawMap(list);bindCards();renderRadar();renderOffline();populateRadarSelects();
}
function bindCards(){
 document.querySelectorAll('[data-save-real]').forEach(b=>b.onclick=()=>{let s=saved();s=s.includes(b.dataset.saveReal)?s.filter(x=>x!==b.dataset.saveReal):[...s,b.dataset.saveReal];localStorage.setItem('teryaq-real-saved',JSON.stringify(s));search()});
 document.querySelectorAll('[data-share]').forEach(b=>b.onclick=async()=>{const f=lastResults.find(x=>x.id===b.dataset.share);const text=`${f.name} — ${f.city}، ${f.country}\n${f.status}\nاتجاهات: https://www.google.com/maps/dir/?api=1&destination=${f.lat},${f.lng}`;if(navigator.share)await navigator.share({title:'ترياق',text});else{await navigator.clipboard.writeText(text);b.textContent='تم النسخ'}});
 document.querySelectorAll('[data-report]').forEach(b=>b.onclick=()=>{$('#reportFacility').value=b.dataset.report;document.querySelector('#shortage').scrollIntoView({behavior:'smooth'})});
}
function renderTypes(){
 const q=($('#typeSearch').value||'').toLowerCase();
 $('#typeGrid').innerHTML=DATA.types.filter(t=>`${t.name} ${t.category}`.toLowerCase().includes(q)).map(t=>`<article class="type-card"><span class="type-cat">${esc(t.category)}</span><h3>${esc(t.name)}</h3><p>${esc(t.use)}</p><p class="type-where"><strong>يُطلب عادة:</strong> ${esc(t.where)}</p><p class="type-note">حالة البيانات: لا مخزون عام لحظي موثق لكل دولة.</p><div class="type-foot">${t.url?`<a class="type-src" target="_blank" rel="noopener" href="${esc(t.url)}">${esc(t.source)}</a>`:'<span></span>'}<button class="real-chip" data-type-nearest="${t.id}">أقرب منشأة</button></div></article>`).join('');
 document.querySelectorAll('[data-type-nearest]').forEach(b=>b.onclick=()=>{$('#realType').value=b.dataset.typeNearest;search(true);document.querySelector('#realFinder').scrollIntoView({behavior:'smooth'})});
}
function renderReports(){
 const feed=$('#radarFeed');if(!feed)return;
 feed.innerHTML=(DATA.reports||[]).length?DATA.reports.slice(0,12).map(r=>{const k=KIND[r.kind]||KIND.low;return `<div class="feed-item feed-${k.cls}">
  <i></i><div><strong>${esc(r.facility)}</strong><span>${k.label} · ${esc(typeName(r.type))} · ${ageText(r)}</span>
  <small>ثقة ${scoreOf(r)}% · حداثة ${freshOf(r)}% · ${esc(r.status)}</small>
  <div class="signal-actions"><button class="real-chip signal-confirm" data-confirm="${r.id}" data-vote="confirmed">أكدت بنفسي · ${r.confirmations?.confirmed||0}</button><button class="real-chip" data-confirm="${r.id}" data-vote="still">لسه ناقص · ${r.confirmations?.still||0}</button></div>
  </div></div>`}).join(''):'<div class="feed-empty"><strong>لا إشارات بعد.</strong><p>أول بلاغ نقص أو توفر سيظهر هنا فورًا.</p></div>';
 const list=$('#shortageList');if(list)list.innerHTML='';
}
function riskData(){
 const country=$('#realCountry')?.value,by={};
 DATA.facilities.filter(f=>!country||country==='all'||f.country===country).forEach(f=>{by[f.region]=by[f.region]||{region:f.region,facilities:0,reports:0,score:0};by[f.region].facilities++});
 (DATA.reports||[]).forEach(r=>{const f=DATA.facilities.find(x=>x.id===r.facilityId||x.name===r.facility),region=r.region||f?.region;if(!region||!by[region])return;by[region].reports++;by[region].score+=({out:34,low:20,expiry:12,available:-16}[r.kind]||0)*freshOf(r)/100});
 return Object.values(by).map(x=>({...x,score:Math.max(0,Math.min(100,Math.round(x.score)))})).sort((a,b)=>b.score-a.score);
}
function renderRisk(){
 const el=$('#riskList');if(!el)return;const rows=riskData().slice(0,7);
 el.innerHTML=rows.map(x=>`<div class="risk-row"><div><strong>${esc(x.region)}</strong><small>${x.facilities} منشأة · ${x.reports} إشارة</small></div><div class="risk-meter"><i style="width:${x.score}%"></i></div><b>${x.score}</b></div>`).join('')||'<p class="radar-note">لا مناطق بعد.</p>';
}
const alertSubs=()=>JSON.parse(localStorage.getItem('teryaq-alert-subs')||'[]');
const alertInbox=()=>JSON.parse(localStorage.getItem('teryaq-alert-inbox')||'[]');
function renderAlerts(){
 const subs=$('#alertSubs'),inbox=$('#alertInbox');if(!subs)return;
 subs.innerHTML=alertSubs().map((x,i)=>`<span class="sub-chip">${esc(x.country)} · ${esc(x.region==='all'?'كل المناطق':x.region)} · ${esc(x.type==='all'?'كل الأنواع':typeName(x.type))}<button data-unsub="${i}" aria-label="إلغاء الاشتراك">×</button></span>`).join('');
 inbox.innerHTML=alertInbox().slice(0,4).map(a=>`<div class="inbox-item"><strong>${esc(a.title)}</strong><small>${esc(a.body)} · ${ageText(a)}</small></div>`).join('');
 subs.querySelectorAll('[data-unsub]').forEach(b=>b.onclick=()=>{const a=alertSubs();a.splice(+b.dataset.unsub,1);localStorage.setItem('teryaq-alert-subs',JSON.stringify(a));renderAlerts()});
}
function checkAlerts(r){
 const hit=alertSubs().some(x=>(x.country==='all'||x.country===r.country)&&(x.region==='all'||x.region===r.region)&&(x.type==='all'||x.type===r.type));
 if(!hit)return;
 const a={title:r.kind==='available'?'توفر جديد':'تنبيه نقص',body:`${r.facility} — ${KIND[r.kind]?.label||r.kind}`,createdAt:new Date().toISOString()};
 const inbox=[a,...alertInbox()].slice(0,20);localStorage.setItem('teryaq-alert-inbox',JSON.stringify(inbox));renderAlerts();
 const banner=$('#alertBanner');banner.hidden=false;banner.textContent=`${a.title}: ${a.body}`;
 if(window.Notification&&Notification.permission==='granted')new Notification('ترياق — '+a.title,{body:a.body});
}
function populateRadarSelects(){
 const portal=$('#portalFacility'),transfer=$('#transferFrom');if(!portal||!DATA)return;
 const curP=portal.value,curT=transfer.value;
 const opts=DATA.facilities.map(f=>`<option value="${f.id}">${esc(f.name)} — ${esc(f.region)}</option>`).join('');
 portal.innerHTML=opts;transfer.innerHTML=opts;
 if(curP)portal.value=curP;
 const shortage=(DATA.reports||[]).find(r=>['out','low'].includes(r.kind));
 if(curT)transfer.value=curT;else if(shortage?.facilityId)transfer.value=shortage.facilityId;
}
function offlineData(){
 const country=$('#realCountry')?.value,c=DATA.countries.find(x=>x.name===country);
 return {country:country==='all'?'آسيا وأفريقيا':country,emergency:c?.emergency||'تحقق محليًا',facilities:(lastResults.length?lastResults:DATA.facilities).slice(0,3),savedAt:new Date().toISOString()};
}
function offlineText(d=offlineData()){
 return `ترياق — بطاقة طوارئ\n${d.country} · طوارئ ${d.emergency}\n`+d.facilities.map((f,i)=>`${i+1}. ${f.name} — ${f.city}، ${f.region}\n   ${f.status}\n   https://www.google.com/maps/dir/?api=1&destination=${f.lat},${f.lng}`).join('\n')+'\nاتصل قبل التحرك. في الطارئ: الإسعاف أولًا.';
}
function renderOffline(){
 const el=$('#offlineCard');if(!el||!DATA)return;const d=offlineData();
 el.innerHTML=`<div class="offline-top"><strong>ترياق</strong><span>${esc(d.country)} · طوارئ <bdi dir="ltr">${esc(d.emergency)}</bdi></span></div>`+
  d.facilities.map((f,i)=>`<div class="offline-row"><b>${i+1}</b><div><strong>${esc(f.name)}</strong><small>${esc(f.city)} · ${esc(f.region)}${f.distanceKm!=null?` · ${f.distanceKm} كم`:''}</small></div></div>`).join('')+
  '<p>اتصل قبل التحرك.</p>';
}
async function runTransfer(fromId){
 const from=DATA.facilities.find(f=>f.id===fromId)||DATA.facilities.find(f=>f.id===$('#transferFrom').value);
 const box=$('#transferResult');if(!from||!box)return;
 $('#transferFrom').value=from.id;box.innerHTML='<p class="radar-note">نبحث عن أقرب بديل…</p>';
 let donor=null,type=$('#realType').value!=='all'?$('#realType').value:from.types[0];
 try{const j=await fetch(`/api/transfer?facilityId=${encodeURIComponent(from.id)}&type=${encodeURIComponent(type)}`).then(r=>r.json());donor=j.donors?.[0]}catch{}
 if(!donor){
  donor=DATA.facilities.filter(f=>f.id!==from.id&&f.types.includes(type)).map(f=>({...f,distanceKm:Math.round(dist(from.lat,from.lng,f.lat,f.lng)*10)/10,report:reportFor(f)})).sort((a,b)=>((a.report?.kind==='available'?0:1)-(b.report?.kind==='available'?0:1))||a.distanceKm-b.distanceKm)[0];
 }
 if(!donor){box.innerHTML='<p class="radar-note">لا بديل مدرج لهذا النوع.</p>';return}
 const req=`طلب نقل جرعة — ترياق\nمن: ${from.name} (${from.city})\nإلى البديل: ${donor.name} (${donor.city})\nالنوع: ${typeName(type)}\nالمسافة: ${donor.distanceKm} كم\nيرجى تأكيد التوفر هاتفيًا قبل النقل.`;
 box.innerHTML=`<div class="transfer-hit"><span>${donor.report?.kind==='available'?'توفر مبلغ عنه':'أقرب مدرج'}</span><strong>${esc(donor.name)}</strong><small>${esc(donor.city)} · ${donor.distanceKm} كم · ${esc(typeName(type))}</small></div>
 <div class="offline-actions"><a class="real-chip real-chip-main" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&origin=${from.lat},${from.lng}&destination=${donor.lat},${donor.lng}">اتجاهات النقل</a>
 <button class="real-chip" id="copyTransfer" type="button">نسخ الطلب</button></div>`;
 $('#copyTransfer').onclick=async e=>{await navigator.clipboard.writeText(req);e.target.textContent='تم النسخ'};
 document.querySelector('#radarConsole')?.scrollIntoView({behavior:'smooth',block:'center'});
}
function renderRadar(){renderReports();renderRisk();renderAlerts()}
async function refreshReports(notify=false){
 try{const j=await fetch('/api/reports').then(r=>r.json());const old=new Set((DATA.reports||[]).map(r=>r.id));
  DATA.reports=j.reports||[];
  if(notify)DATA.reports.filter(r=>!old.has(r.id)).forEach(checkAlerts);
 }catch{}
 renderRadar();search();
}
function init(){
 $('#realType').innerHTML='<option value="all">كل الأنواع</option>'+DATA.types.map(t=>`<option value="${t.id}">${esc(t.name)} (${esc(t.category)})</option>`).join('');
 $('#reportRealType').innerHTML=DATA.types.map(t=>`<option value="${t.id}">${esc(t.name)}</option>`).join('');
 $('#sourcesList').innerHTML=DATA.sources.map(s=>`<li><a target="_blank" rel="noopener" href="${esc(s.url)}">${esc(s.name)}</a> <bdi>${esc(s.date)}</bdi></li>`).join('');
 countryOptions();initMap();const hs=document.querySelector('#heroStats');if(hs)hs.innerHTML=`<div><dt>${DATA.countries.length}</dt><dd>دولة آسيا وأفريقيا</dd></div><div><dt>${DATA.facilities.length}</dt><dd>منشأة مدرجة/رئيسية</dd></div><div><dt>27+13</dt><dd>محافظة مصرية ومنطقة سعودية</dd></div>`;renderTypes();renderReports();search();
 $('#realContinent').onchange=()=>{countryOptions();search()};
 $('#realCountry').onchange=()=>{regionOptions();countryStatus();const c=DATA.countries.find(x=>x.name===$('#realCountry').value);if(map&&c)map.setView([c.lat,c.lng],c.name==='مصر'||c.name==='السعودية'?6:5);search()};
 $('#realRegion').onchange=()=>search();$('#realType').onchange=()=>search();
 $('#realForm').onsubmit=async e=>{e.preventDefault();const q=$('#realQuery').value.trim();
  if(q&&!DATA.facilities.some(f=>f.name.includes(q))){try{const r=await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&q='+encodeURIComponent(q));const j=await r.json();if(j[0])userPos=[+j[0].lat,+j[0].lon]}catch{}}
  search(true)};
 $('#locateBtn').onclick=()=>{if(!navigator.geolocation){$('#realStatus').textContent='المتصفح لا يدعم تحديد الموقع.';return}
  navigator.geolocation.getCurrentPosition(p=>{userPos=[p.coords.latitude,p.coords.longitude];$('#realStatus').textContent='تم تحديد موقعك؛ النتائج مرتبة بالأقرب.';search(true)},()=>{$('#realStatus').textContent='تعذر تحديد الموقع؛ ابحث بمدينة أو اضغط على الخريطة.'},{timeout:10000})};
 $('#voiceBtn').onclick=()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){$('#realStatus').textContent='البحث الصوتي غير مدعوم في هذا المتصفح.';return}const r=new SR();r.lang='ar-EG';r.onresult=e=>{$('#realQuery').value=e.results[0][0].transcript;search(true)};r.start()};
 $('#typeSearch').oninput=renderTypes;
 $('#shortageForm').onsubmit=async e=>{e.preventDefault();const fac=DATA.facilities.find(f=>f.name===$('#reportFacility').value);const body={facility:$('#reportFacility').value,facilityId:fac?.id||'',country:fac?.country||$('#realCountry').value,region:fac?.region||$('#realRegion').value,type:$('#reportRealType').value,kind:$('#reportKind').value,note:$('#reportRealNote').value,sourceUrl:$('#reportSource').value};
  try{const r=await fetch('/api/reports',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});const j=await r.json();if(!j.ok)throw new Error(j.error);DATA.reports.unshift(j.report)}
  catch{DATA.reports.unshift({...body,status:'بلاغ نقص غير مؤكد (محلي)',confidence:'D',createdAt:new Date().toISOString()})}
  localStorage.setItem('teryaq-reports',JSON.stringify(DATA.reports));checkAlerts(DATA.reports[0]);renderRadar();search();const b=$('#alertBanner');b.hidden=false;b.textContent='وصلت إشارتك إلى الرادار.'};
 const local=JSON.parse(localStorage.getItem('teryaq-reports')||'[]');if(local.length&&!DATA.reports.length){DATA.reports=local;renderReports()}

 renderRadar();renderOffline();populateRadarSelects();
 document.addEventListener('click',async e=>{
  const c=e.target.closest('[data-confirm]');
  if(c){c.disabled=true;try{const j=await fetch(`/api/reports/${encodeURIComponent(c.dataset.confirm)}/confirm`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({vote:c.dataset.vote,voterId:voterId()})}).then(r=>r.json());
   if(j.report){DATA.reports=DATA.reports.map(r=>r.id===j.report.id?j.report:r);if(j.already){const b=$('#alertBanner');b.hidden=false;b.textContent='تأكيدك مسجل من قبل.'}}
  }catch{const r=DATA.reports.find(x=>x.id===c.dataset.confirm);if(r){r.confirmations=r.confirmations||{confirmed:0,still:0};r.confirmations[c.dataset.vote]++}}
  renderRadar();search();return}
  const t=e.target.closest('[data-transfer]');if(t)runTransfer(t.dataset.transfer);
 });
 $('#refreshRadar').onclick=()=>refreshReports(true);
 setInterval(()=>refreshReports(true),45000);
 $('#subscribeAlert').onclick=async()=>{
  const sub={country:$('#realCountry').value,region:$('#realRegion').value,type:$('#realType').value};
  const subs=alertSubs();if(!subs.some(x=>JSON.stringify(x)===JSON.stringify(sub)))subs.unshift(sub);
  localStorage.setItem('teryaq-alert-subs',JSON.stringify(subs.slice(0,12)));renderAlerts();
  if(window.Notification&&Notification.permission==='default')Notification.requestPermission();
  const b=$('#alertBanner');b.hidden=false;b.textContent='اشتراكك شغال. أي إشارة مطابقة هتظهر هنا.';
 };
 $('#portalSubmit').onclick=async()=>{
  const f=DATA.facilities.find(x=>x.id===$('#portalFacility').value);
  const body={code:$('#portalCode').value.trim(),facility:f.name,facilityId:f.id,country:f.country,region:f.region,type:$('#realType').value!=='all'?$('#realType').value:f.types[0],kind:$('#portalKind').value};
  try{const r=await fetch('/api/facility-portal',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});const j=await r.json();if(!j.ok)throw new Error(j.error);
   DATA.reports.unshift(j.report);$('#portalStatus').textContent='تم النشر على الرادار الآن.';checkAlerts(j.report);
  }catch(err){$('#portalStatus').textContent=err.message||'تعذر النشر.';return}
  renderRadar();search();
 };
 $('#transferBtn').onclick=()=>runTransfer($('#transferFrom').value);
 $('#saveOffline').onclick=e=>{localStorage.setItem('teryaq-offline-card',JSON.stringify(offlineData()));e.target.textContent='محفوظة أوفلاين'};
 $('#printOffline').onclick=()=>{const w=window.open('','_blank');w.document.write(`<html lang="ar" dir="rtl"><head><title>بطاقة طوارئ ترياق</title><style>body{font-family:system-ui;padding:32px;line-height:1.9}pre{white-space:pre-wrap;font:inherit}</style></head><body><pre>${esc(offlineText())}</pre><script>print()<\/script></body></html>`);w.document.close()};
 $('#shareOffline').onclick=async e=>{const text=offlineText();if(navigator.share)await navigator.share({title:'بطاقة طوارئ ترياق',text});else{await navigator.clipboard.writeText(text);e.target.textContent='تم النسخ'}};
 // mouse glow / parallax
 const hero=document.querySelector('.ice-hero');
 hero?.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect();hero.style.setProperty('--mx',((e.clientX-r.left)/r.width*100)+'%');hero.style.setProperty('--my',((e.clientY-r.top)/r.height*100)+'%')});
}
document.addEventListener('DOMContentLoaded',load);
})();
