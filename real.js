(() => {
'use strict';
const $=s=>document.querySelector(s), esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let DATA=null,map=null,markers=[],userPos=null,lastResults=[];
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
 list.slice(0,120).forEach(f=>{const m=L.marker([f.lat,f.lng],{icon:L.divIcon({className:'real-pin',html:'<span></span>',iconSize:[18,18],iconAnchor:[9,9]})}).addTo(map).bindPopup(`<strong>${esc(f.name)}</strong><br>${esc(f.city)}، ${esc(f.country)}<br>${esc(f.status)}<br><a target="_blank" href="https://www.google.com/maps/dir/?api=1&destination=${f.lat},${f.lng}">اتجاهات</a>`);markers.push(m)});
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
  ${rep?`<p class="shortage-alert">تنبيه نقص: ${esc(rep.status)} — ${esc(rep.kind)}<br><small>${new Date(rep.createdAt).toLocaleString('ar-EG')}</small></p>`:''}
  <div class="real-card-actions">
   <a class="real-chip real-chip-main" target="_blank" rel="noopener" href="${dirs}">اتجاهات <bdi>Google</bdi></a>
   <a class="real-chip" target="_blank" rel="noopener" href="${osm}"><bdi>OSM</bdi></a>
   ${f.phone?`<a class="real-chip" href="tel:${esc(f.phone)}">اتصال</a>`:''}
   <button class="real-chip" data-save-real="${f.id}">${isSaved?'محفوظة':'حفظ'}</button>
   <button class="real-chip" data-share="${f.id}">مشاركة</button>
   <button class="real-chip" data-report="${esc(f.name)}">بلاغ نقص</button>
  </div>
 </article>`;
}
async function search(nearest=false){
 const country=$('#realCountry').value,region=$('#realRegion').value,type=$('#realType').value,q=$('#realQuery').value.trim();
 let list=DATA.facilities.filter(f=>(country==='all'||f.country===country)&&(region==='all'||f.region===region)&&(type==='all'||f.types.includes(type))&&(!q||`${f.name} ${f.city} ${f.region} ${f.country}`.toLowerCase().includes(q.toLowerCase())));
 if(userPos)list=list.map(f=>({...f,distanceKm:Math.round(dist(userPos[0],userPos[1],f.lat,f.lng)*10)/10})).sort((a,b)=>a.distanceKm-b.distanceKm);
 lastResults=list;
 const c=DATA.countries.find(x=>x.name===country);
 $('#realStatus').textContent=list.length?`وجدنا ${list.length} منشأة مدرجة/رئيسية. الأقرب لا يعني مخزونًا مؤكدًا؛ اتصل قبل التحرك.`:(c?`لا توجد منشأة مصل موثقة في قاعدتنا لـ${c.name}. ${c.dataStatus}. اتصل بالطوارئ ${c.emergency||'المحلية'} أو توجه لأقرب مستشفى.`:'لا نتائج مطابقة.');
 $('#realResults').innerHTML=list.length?list.slice(0,60).map(card).join(''):`<div class="empty-state"><h3>لا توجد بيانات منشأة موثقة هنا</h3><p>لا نختلق مستشفى أو مخزونًا. استخدم رقم طوارئ الدولة أو أقرب مستشفى، وراجع مصدر WHO.</p></div>`;
 drawMap(list);bindCards();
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
 $('#shortageList').innerHTML=(DATA.reports||[]).length?DATA.reports.map(r=>`<div class="shortage-item"><strong>${esc(r.facility)}</strong><span>${esc(r.status)} · ${esc(r.kind)} · ثقة ${esc(r.confidence)}</span><small>${new Date(r.createdAt).toLocaleString('ar-EG')} ${r.sourceUrl?`· <a target="_blank" href="${esc(r.sourceUrl)}">المصدر</a>`:''}</small></div>`).join(''):'<p class="micro-note">لا بلاغات نقص حالية.</p>';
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
 $('#shortageForm').onsubmit=async e=>{e.preventDefault();const body={facility:$('#reportFacility').value,country:$('#realCountry').value,type:$('#reportRealType').value,kind:$('#reportKind').value,note:$('#reportRealNote').value,sourceUrl:$('#reportSource').value};
  try{const r=await fetch('/api/reports',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});const j=await r.json();if(!j.ok)throw new Error(j.error);DATA.reports.unshift(j.report)}
  catch{DATA.reports.unshift({...body,status:'بلاغ نقص غير مؤكد (محلي)',confidence:'D',createdAt:new Date().toISOString()})}
  localStorage.setItem('teryaq-reports',JSON.stringify(DATA.reports));renderReports();search();alert('تم تسجيل البلاغ كتنبيه غير مؤكد ما لم يوجد مصدر موثق.')};
 const local=JSON.parse(localStorage.getItem('teryaq-reports')||'[]');if(local.length&&!DATA.reports.length){DATA.reports=local;renderReports()}
 // mouse glow / parallax
 const hero=document.querySelector('.ice-hero');
 hero?.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect();hero.style.setProperty('--mx',((e.clientX-r.left)/r.width*100)+'%');hero.style.setProperty('--my',((e.clientY-r.top)/r.height*100)+'%')});
}
document.addEventListener('DOMContentLoaded',load);
})();
