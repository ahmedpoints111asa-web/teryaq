(() => {
  'use strict';

  const PRODUCTS = {
    snake:    { label: 'مصل الثعبان', caseLabel: 'لدغة ثعبان', hint: 'مضاد سموم', icon: 'i-flask' },
    scorpion: { label: 'مصل العقرب', caseLabel: 'لدغة عقرب', hint: 'مضاد سموم', icon: 'i-flask' },
    rabies:   { label: 'لقاح السعار', caseLabel: 'عضة حيوان', hint: 'جرعات مجدولة', icon: 'i-syringe' },
    tetanus:  { label: 'مصل التيتانوس', caseLabel: 'جرح ملوث', hint: 'وقاية عاجلة', icon: 'i-shield' },
    antid:    { label: 'Anti-D', caseLabel: 'Anti-D', hint: 'حالات الحمل والولادة', icon: 'i-pill' },
    insulin:  { label: 'أنسولين نادر', caseLabel: 'أنسولين نادر', hint: 'تركيبة يصعب إيجادها', icon: 'i-syringe' }
  };
  const PRODUCT_KEYS = Object.keys(PRODUCTS);

  const BASE_FACILITIES = [
    { id:'f01', name:'مركز السموم الجامعي — نموذج أ', type:'مركز سموم', city:'القاهرة', area:'وسط البلد', distanceKm:3.2, travelMins:14, confirmedMins:6, reliability:98, open:true, x:492, y:118, phone:'01000000001',
      inventory:{snake:{qty:14,expiryDays:210},scorpion:{qty:11,expiryDays:180},rabies:{qty:22,expiryDays:150},tetanus:{qty:18,expiryDays:260},antid:{qty:4,expiryDays:74},insulin:{qty:3,expiryDays:42}} },
    { id:'f02', name:'مستشفى الطوارئ المركزي — نموذج ب', type:'مستشفى عام', city:'القاهرة', area:'مدينة نصر', distanceKm:7.8, travelMins:23, confirmedMins:18, reliability:94, open:true, x:548, y:176, phone:'01000000002',
      inventory:{snake:{qty:6,expiryDays:96},scorpion:{qty:4,expiryDays:88},rabies:{qty:9,expiryDays:120},tetanus:{qty:15,expiryDays:190},antid:{qty:0,expiryDays:0},insulin:{qty:5,expiryDays:61}} },
    { id:'f03', name:'صيدلية الإسعاف الكبرى — نموذج ج', type:'صيدلية', city:'القاهرة', area:'رمسيس', distanceKm:4.6, travelMins:18, confirmedMins:42, reliability:89, open:true, x:452, y:92, phone:'01000000003',
      inventory:{snake:{qty:2,expiryDays:38},scorpion:{qty:1,expiryDays:29},rabies:{qty:0,expiryDays:0},tetanus:{qty:7,expiryDays:140},antid:{qty:2,expiryDays:55},insulin:{qty:8,expiryDays:80}} },
    { id:'f04', name:'مستشفى الجيزة العام — نموذج د', type:'مستشفى عام', city:'الجيزة', area:'الدقي', distanceKm:5.4, travelMins:19, confirmedMins:11, reliability:95, open:true, x:205, y:150, phone:'01000000004',
      inventory:{snake:{qty:9,expiryDays:164},scorpion:{qty:8,expiryDays:141},rabies:{qty:14,expiryDays:132},tetanus:{qty:11,expiryDays:220},antid:{qty:3,expiryDays:67},insulin:{qty:2,expiryDays:24}} },
    { id:'f05', name:'مركز أمصال غرب النيل — نموذج هـ', type:'مركز سموم', city:'الجيزة', area:'إمبابة', distanceKm:9.1, travelMins:28, confirmedMins:73, reliability:91, open:true, x:150, y:105, phone:'01000000005',
      inventory:{snake:{qty:4,expiryDays:52},scorpion:{qty:6,expiryDays:77},rabies:{qty:5,expiryDays:90},tetanus:{qty:6,expiryDays:110},antid:{qty:1,expiryDays:19},insulin:{qty:0,expiryDays:0}} },
    { id:'f06', name:'مستشفى الإسكندرية الرئيسي — نموذج و', type:'مستشفى عام', city:'الإسكندرية', area:'سموحة', distanceKm:6.3, travelMins:21, confirmedMins:9, reliability:96, open:true, x:112, y:62, phone:'01000000006',
      inventory:{snake:{qty:8,expiryDays:175},scorpion:{qty:5,expiryDays:130},rabies:{qty:17,expiryDays:145},tetanus:{qty:13,expiryDays:205},antid:{qty:5,expiryDays:92},insulin:{qty:4,expiryDays:58}} },
    { id:'f07', name:'صيدلية الميناء المركزية — نموذج ز', type:'صيدلية', city:'الإسكندرية', area:'محطة الرمل', distanceKm:3.9, travelMins:16, confirmedMins:126, reliability:84, open:false, x:82, y:112, phone:'01000000007',
      inventory:{snake:{qty:1,expiryDays:21},scorpion:{qty:0,expiryDays:0},rabies:{qty:3,expiryDays:66},tetanus:{qty:4,expiryDays:98},antid:{qty:0,expiryDays:0},insulin:{qty:6,expiryDays:73}} },
    { id:'f08', name:'مستشفى المنصورة الجامعي — نموذج ح', type:'مستشفى عام', city:'المنصورة', area:'حي الجامعة', distanceKm:4.1, travelMins:17, confirmedMins:14, reliability:97, open:true, x:520, y:286, phone:'01000000008',
      inventory:{snake:{qty:12,expiryDays:198},scorpion:{qty:9,expiryDays:166},rabies:{qty:19,expiryDays:138},tetanus:{qty:16,expiryDays:240},antid:{qty:6,expiryDays:84},insulin:{qty:3,expiryDays:47}} },
    { id:'f09', name:'مركز سموم الدلتا — نموذج ط', type:'مركز سموم', city:'طنطا', area:'وسط طنطا', distanceKm:5.9, travelMins:22, confirmedMins:31, reliability:93, open:true, x:438, y:330, phone:'01000000009',
      inventory:{snake:{qty:5,expiryDays:71},scorpion:{qty:7,expiryDays:104},rabies:{qty:8,expiryDays:101},tetanus:{qty:9,expiryDays:156},antid:{qty:2,expiryDays:44},insulin:{qty:1,expiryDays:16}} },
    { id:'f10', name:'مستشفى أسيوط الجامعي — نموذج ي', type:'مستشفى عام', city:'أسيوط', area:'حي الأربعين', distanceKm:6.7, travelMins:24, confirmedMins:22, reliability:95, open:true, x:250, y:352, phone:'01000000010',
      inventory:{snake:{qty:10,expiryDays:188},scorpion:{qty:12,expiryDays:172},rabies:{qty:11,expiryDays:119},tetanus:{qty:12,expiryDays:215},antid:{qty:3,expiryDays:63},insulin:{qty:2,expiryDays:35}} },
    { id:'f11', name:'صيدلية الصعيد المركزية — نموذج ك', type:'صيدلية', city:'أسيوط', area:'شارع الجمهورية', distanceKm:3.4, travelMins:15, confirmedMins:188, reliability:82, open:true, x:190, y:386, phone:'01000000011',
      inventory:{snake:{qty:0,expiryDays:0},scorpion:{qty:2,expiryDays:26},rabies:{qty:0,expiryDays:0},tetanus:{qty:5,expiryDays:87},antid:{qty:1,expiryDays:12},insulin:{qty:7,expiryDays:69}} },
    { id:'f12', name:'بنك الأمصال الإقليمي — نموذج ل', type:'بنك أمصال', city:'القاهرة', area:'حلوان', distanceKm:18.4, travelMins:42, confirmedMins:4, reliability:99, open:true, x:566, y:356, phone:'01000000012',
      inventory:{snake:{qty:38,expiryDays:320},scorpion:{qty:31,expiryDays:295},rabies:{qty:46,expiryDays:240},tetanus:{qty:52,expiryDays:360},antid:{qty:14,expiryDays:150},insulin:{qty:9,expiryDays:95}} }
  ];

  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const clone = v => JSON.parse(JSON.stringify(v));
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const icon = (id, cls='') => `<svg class="${cls}" aria-hidden="true"><use href="#${id}"/></svg>`;

  const DEFAULT_STATE = {
    theme:'light', iglooThemeChosen:false, saved:[], reservations:[], reports:[], overrides:{},
    notifications:[
      {id:'n1',title:'تأكيد حديث في مركز السموم',body:'تم تأكيد مخزون مصل الثعبان قبل 6 دقائق داخل بيانات العرض.',time:'الآن',read:false,kind:'ok'},
      {id:'n2',title:'مخزون منخفض: مصل العقرب',body:'صيدلية الإسعاف الكبرى لديها جرعة واحدة تجريبية متبقية.',time:'قبل 18 دقيقة',read:false,kind:'warn'},
      {id:'n3',title:'صلاحية تقترب',body:'Anti-D في صيدلية الصعيد المركزية ينتهي خلال 12 يومًا في بيانات Demo.',time:'قبل ساعة',read:false,kind:'warn'}
    ],
    activity:[
      {text:'تم تأكيد مخزون مركز السموم الجامعي',time:'قبل 6 دقائق'},
      {text:'بلاغ نقص تجريبي من صيدلية الإسعاف الكبرى',time:'قبل 18 دقيقة'},
      {text:'اكتمل نقل جرعات بين منشأتين في العرض',time:'قبل ساعة'}
    ]
  };

  let state = loadState();
  let facilities = buildFacilities();
  let selectedCase = 'snake';
  let selectedCategory = 'snake';
  let savedOnly = false;
  let searchQuery = '';
  let modalFacilityId = null;
  let modalProduct = 'snake';
  let lastReservation = null;

  function loadState(){
    try{
      const raw = localStorage.getItem('teryaq-state-v1');
      if(!raw) return clone(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      const merged = {...clone(DEFAULT_STATE), ...parsed};
      if(!parsed.iglooThemeChosen) merged.theme = 'light';
      return merged;
    }catch{ return clone(DEFAULT_STATE); }
  }
  function saveState(){ localStorage.setItem('teryaq-state-v1', JSON.stringify(state)); }
  function buildFacilities(){
    const list = clone(BASE_FACILITIES);
    for(const f of list){
      const o = state.overrides[f.id];
      if(!o) continue;
      if(Number.isFinite(o.confirmedMins)) f.confirmedMins = o.confirmedMins;
      if(o.inventory) for(const k of PRODUCT_KEYS) if(Number.isFinite(o.inventory[k])) f.inventory[k].qty = o.inventory[k];
    }
    return list;
  }
  function persistFacility(f){
    state.overrides[f.id] = {
      confirmedMins:f.confirmedMins,
      inventory:Object.fromEntries(PRODUCT_KEYS.map(k=>[k,f.inventory[k].qty]))
    };
    saveState();
  }
  function facilityById(id){ return facilities.find(f=>f.id===id); }
  function stockState(qty){ return qty<=0?'out':qty<=3?'low':'available'; }
  function stockLabel(qty){ return qty<=0?'نافد':qty<=3?'منخفض':'متوفر'; }
  function freshnessLabel(mins){
    if(mins<=1) return 'الآن';
    if(mins<60) return `قبل ${mins} دقيقة`;
    const h = Math.floor(mins/60), m = mins%60;
    return m ? `قبل ${h} س و${m} د` : `قبل ${h} ساعة`;
  }
  function expiryLabel(days){ return days<=0?'—':days<30?`تنتهي خلال ${days} يوم`:`صلاحية ${days} يوم`; }
  function typeIcon(type){
    if(type.includes('سموم')) return 'i-flask';
    if(type.includes('صيدلية')) return 'i-pill';
    if(type.includes('بنك')) return 'i-box';
    return 'i-hospital';
  }
  function toast(title, body=''){
    const el = document.createElement('div');
    el.className='toast';
    el.innerHTML = `${icon('i-check')}<div><strong>${esc(title)}</strong>${body?`<p>${esc(body)}</p>`:''}</div>`;
    $('#toastStack').appendChild(el);
    setTimeout(()=>{ el.style.opacity='0'; el.style.transform='translateY(8px)'; setTimeout(()=>el.remove(),240); }, 4200);
  }
  function addNotification(title, body, kind='ok'){
    state.notifications.unshift({id:`n${Date.now()}`,title,body,time:'الآن',read:false,kind});
    state.notifications = state.notifications.slice(0,20);
    saveState(); renderNotifications();
  }
  function addActivity(text){
    state.activity.unshift({text,time:'الآن'});
    state.activity = state.activity.slice(0,8);
    saveState(); renderActivity();
  }

  function initTheme(){
    document.documentElement.dataset.theme = state.theme || 'dark';
    $('#themeIcon').setAttribute('href', state.theme==='light' ? '#i-moon' : '#i-sun');
  }
  function toggleTheme(){
    state.theme = state.theme==='light' ? 'dark' : 'light';
    state.iglooThemeChosen = true;
    saveState(); initTheme();
    toast(state.theme==='light'?'تم تفعيل ضباب النهار':'تم تفعيل ضباب الغسق');
  }

  function unique(key){ return [...new Set(facilities.map(f=>f[key]))]; }
  function fillSelect(el, values, allLabel){
    el.innerHTML = `<option value="all">${allLabel}</option>` + values.map(v=>`<option value="${esc(v)}">${esc(v)}</option>`).join('');
  }
  function initControls(){
    fillSelect($('#emergencyCity'), unique('city'), 'كل المدن');
    fillSelect($('#filterCity'), unique('city'), 'كل المدن');
    fillSelect($('#filterType'), unique('type'), 'كل الأنواع');
    $('#dashboardFacility').innerHTML = facilities.map(f=>`<option value="${f.id}">${esc(f.name)} — ${esc(f.city)}</option>`).join('');
    $('#reportProduct').innerHTML = PRODUCT_KEYS.map(k=>`<option value="${k}">${PRODUCTS[k].label}</option>`).join('');
    const today = new Date();
    $('#rabiesStart').value = today.toISOString().slice(0,10);
    renderCases();
    renderCategories();
  }
  function renderCases(){
    $('#caseGrid').innerHTML = PRODUCT_KEYS.map(k=>{
      const p=PRODUCTS[k];
      return `<button type="button" class="case-btn ${selectedCase===k?'selected':''}" data-case="${k}" aria-pressed="${selectedCase===k}">
        ${icon(p.icon)}<strong>${p.caseLabel}</strong><small>${p.hint}</small>
      </button>`;
    }).join('');
    $$('#caseGrid .case-btn').forEach(btn=>btn.addEventListener('click',()=>{
      selectedCase = btn.dataset.case;
      selectedCategory = selectedCase;
      renderCases(); renderCategories(); renderFacilities(); renderRadar(); runEmergency(false);
    }));
  }
  function renderCategories(){
    const cats = [{key:'all',label:'كل الجرعات',icon:'i-grid'},...PRODUCT_KEYS.map(k=>({key:k,label:PRODUCTS[k].label,icon:PRODUCTS[k].icon}))];
    $('#categoryPills').innerHTML = cats.map(c=>`<button type="button" role="tab" aria-selected="${selectedCategory===c.key}" class="pill ${selectedCategory===c.key?'active':''}" data-category="${c.key}">${icon(c.icon)}${c.label}</button>`).join('');
    $$('#categoryPills .pill').forEach(btn=>btn.addEventListener('click',()=>{
      selectedCategory = btn.dataset.category;
      if(selectedCategory!=='all'){ selectedCase=selectedCategory; renderCases(); runEmergency(false); }
      renderCategories(); renderFacilities(); renderRadar();
    }));
  }

  function emergencyScore(f, product){
    const qty = f.inventory[product].qty;
    if(!f.open || qty<=0) return Infinity;
    const freshnessPenalty = Math.min(28, f.confirmedMins * 0.32);
    const lowPenalty = qty<=2 ? 9 : qty<=4 ? 4 : 0;
    const reliabilityBonus = (f.reliability-85) * 0.22;
    return f.travelMins + freshnessPenalty + lowPenalty - reliabilityBonus;
  }
  function runEmergency(announce=true){
    const city = $('#emergencyCity').value;
    const maxTime = Number($('#emergencyMaxTime').value);
    const candidates = facilities
      .filter(f => (city==='all'||f.city===city) && f.travelMins<=maxTime)
      .map(f=>({f,score:emergencyScore(f,selectedCase)}))
      .filter(x=>Number.isFinite(x.score))
      .sort((a,b)=>a.score-b.score);
    const box = $('#emergencyResult');
    if(!candidates.length){
      box.innerHTML = `<div class="result-empty">${icon('i-alert')}<h3>لا يوجد ترشيح مؤكد داخل الشروط</h3><p>وسّع المدينة أو زمن الوصول. في حالة حقيقية اتصل بالإسعاف فورًا ولا تنتظر.</p><a class="btn btn-emergency" href="tel:123">${icon('i-phone')} الإسعاف 123</a></div>`;
      if(announce) toast('لا يوجد ترشيح مطابق','جرّب توسيع المدينة أو زمن الوصول داخل العرض.');
      return;
    }
    const {f,score} = candidates[0];
    const inv = f.inventory[selectedCase];
    const confidence = Math.max(52, Math.min(99, Math.round(104 - score*0.75)));
    box.innerHTML = `
      <div class="result-kicker"><span>الترشيح الأسرع المؤكد · Demo</span><span class="score-badge">ثقة ${confidence}%</span></div>
      <h3>${esc(f.name)}</h3>
      <p style="color:var(--muted);margin:0">${esc(f.type)} · ${esc(f.area)}، ${esc(f.city)} · ${f.open?'مفتوح الآن':'مغلق'}</p>
      <div class="result-meta">
        <span class="chip">${icon('i-clock')} وصول ${f.travelMins} دقيقة</span>
        <span class="chip">${icon('i-pin')} ${f.distanceKm} كم</span>
        <span class="chip">${icon('i-box')} ${inv.qty} جرعة</span>
        <span class="chip">${icon('i-refresh')} تأكيد ${freshnessLabel(f.confirmedMins)}</span>
        <span class="chip">${icon('i-shield')} موثوقية ${f.reliability}%</span>
      </div>
      <div class="why-box"><strong>ليه اخترناه؟</strong><ul>
        <li>مخزون ${PRODUCTS[selectedCase].label} متوفر بعدد ${inv.qty} جرعة في بيانات العرض.</li>
        <li>آخر تأكيد ${freshnessLabel(f.confirmedMins)}، و${expiryLabel(inv.expiryDays)}.</li>
        <li>زمن الوصول والحداثة والموثوقية أعطوه أفضل درجة ترشيح (${score.toFixed(1)}).</li>
      </ul></div>
      <div class="result-actions">
        <button class="btn btn-emergency" data-open-detail="${f.id}" data-product="${selectedCase}">${icon('i-box')} احجز جرعة تجريبية</button>
        <a class="btn btn-ghost" href="tel:${f.phone}">${icon('i-phone')} اتصال تجريبي</a>
      </div>
      <p class="micro-note">الحجز داخل النسخة التجريبية فقط ولا يمثل حجزًا طبيًا حقيقيًا.</p>`;
    bindDetailButtons(box);
    if(announce) toast('تم ترشيح أسرع مكان مؤكد', `${f.name} · وصول ${f.travelMins} دقيقة في بيانات Demo.`);
  }

  function focusQty(f){
    if(selectedCategory==='all') return PRODUCT_KEYS.reduce((sum,k)=>sum+f.inventory[k].qty,0);
    return f.inventory[selectedCategory].qty;
  }
  function filteredFacilities(){
    const city=$('#filterCity').value, type=$('#filterType').value;
    const availability=$('#filterAvailability').value, freshness=$('#filterFreshness').value, sort=$('#filterSort').value;
    let list = facilities.filter(f=>{
      const q = searchQuery.trim().toLowerCase();
      const hay = `${f.name} ${f.type} ${f.city} ${f.area} ${PRODUCT_KEYS.map(k=>PRODUCTS[k].label).join(' ')}`.toLowerCase();
      if(q && !hay.includes(q)) return false;
      if(city!=='all' && f.city!==city) return false;
      if(type!=='all' && f.type!==type) return false;
      if(savedOnly && !state.saved.includes(f.id)) return false;
      if(freshness!=='all' && f.confirmedMins>Number(freshness)) return false;
      if(availability!=='all' && stockState(focusQty(f))!==availability) return false;
      return true;
    });
    const sorters = {
      fastest:(a,b)=>a.travelMins-b.travelMins || a.confirmedMins-b.confirmedMins,
      nearest:(a,b)=>a.distanceKm-b.distanceKm,
      freshest:(a,b)=>a.confirmedMins-b.confirmedMins,
      stock:(a,b)=>focusQty(b)-focusQty(a)
    };
    return list.sort(sorters[sort] || sorters.fastest);
  }
  function facilityCard(f){
    const qty = focusQty(f);
    const st = stockState(qty);
    const focusLabel = selectedCategory==='all' ? 'إجمالي الجرعات الحرجة' : PRODUCTS[selectedCategory].label;
    const meter = Math.min(100, qty<=0?4:qty*7);
    const saved = state.saved.includes(f.id);
    return `<article class="facility-card">
      <div class="card-visual">
        <span class="status-badge ${f.open?'':'closed'}"><i></i>${f.open?'مفتوح الآن':'مغلق'}</span>
        <span class="visual-route">${icon('i-clock')} ${f.travelMins} دقيقة</span>
        <span class="visual-icon">${icon(typeIcon(f.type))}</span>
      </div>
      <div class="card-body">
        <div class="card-top">
          <div><h3>${esc(f.name)}</h3><p>${esc(f.type)} · ${esc(f.area)}، ${esc(f.city)}</p></div>
          <button class="icon-btn save-btn ${saved?'saved':''}" data-save="${f.id}" aria-label="${saved?'إزالة من المحفوظة':'حفظ المنشأة'}" aria-pressed="${saved}">${icon('i-bookmark')}</button>
        </div>
        <div class="stock-focus">
          <div class="stock-line"><span>${focusLabel}</span><strong>${qty} <small>جرعة</small></strong></div>
          <div class="stock-meter ${st==='available'?'':st}"><i style="width:${meter}%"></i></div>
          <div class="stock-line" style="margin-top:7px"><span>${stockLabel(qty)}</span><span>تأكيد ${freshnessLabel(f.confirmedMins)}</span></div>
        </div>
        <div class="product-chips">
          ${PRODUCT_KEYS.map(k=>{const q=f.inventory[k].qty;return `<span class="product-chip ${stockState(q)}">${PRODUCTS[k].label}: ${q}</span>`}).join('')}
        </div>
        <div class="card-meta">
          <span>${icon('i-pin')} ${f.distanceKm} كم · ${f.travelMins} دقيقة</span>
          <span>${icon('i-shield')} موثوقية ${f.reliability}%</span>
          <span>${icon('i-refresh')} آخر تأكيد ${freshnessLabel(f.confirmedMins)}</span>
          <span>${icon('i-calendar')} ${selectedCategory==='all'?'صلاحيات متعددة':expiryLabel(f.inventory[selectedCategory].expiryDays)}</span>
        </div>
        <div class="card-actions">
          <button class="btn btn-primary" data-open-detail="${f.id}" data-product="${selectedCategory==='all'?selectedCase:selectedCategory}">التفاصيل والحجز</button>
          <button class="btn btn-ghost" data-open-detail="${f.id}" data-product="${selectedCategory==='all'?selectedCase:selectedCategory}">المخزون</button>
          <a class="call-btn" href="tel:${f.phone}" aria-label="اتصال تجريبي بـ${esc(f.name)}">${icon('i-phone')}</a>
        </div>
      </div>
    </article>`;
  }
  function renderFacilities(){
    const list = filteredFacilities();
    $('#facilityGrid').innerHTML = list.map(facilityCard).join('');
    $('#emptyState').hidden = list.length>0;
    $('#facilityGrid').hidden = list.length===0;
    $('#resultCount').textContent = `${list.length} منشأة تجريبية مطابقة`;
    bindDetailButtons($('#facilityGrid'));
    $$('#facilityGrid [data-save]').forEach(btn=>btn.addEventListener('click',()=>toggleSaved(btn.dataset.save)));
    renderSavedBadge();
  }
  function toggleSaved(id){
    const i = state.saved.indexOf(id);
    if(i>=0){ state.saved.splice(i,1); toast('أزيلت من المحفوظة'); }
    else { state.saved.push(id); toast('تم حفظ المنشأة','ستجدها بسرعة من زر المحفوظة أو فلتر المحفوظة فقط.'); }
    saveState(); renderFacilities();
  }
  function renderSavedBadge(){
    const b=$('#savedBadge');
    b.textContent=state.saved.length;
    b.hidden=state.saved.length===0;
  }

  function renderRadar(){
    const product = selectedCategory==='all' ? selectedCase : selectedCategory;
    $('#radarPoints').innerHTML = facilities.map(f=>{
      const st = stockState(f.inventory[product].qty);
      const cls = (!f.open || f.confirmedMins>180) ? 'out' : st==='available'?'ok':st;
      return `<g class="radar-point ${cls}" data-radar="${f.id}" tabindex="0" role="button" aria-label="${esc(f.name)}">
        <circle class="halo" cx="${f.x}" cy="${f.y}" r="17"></circle>
        <circle class="core" cx="${f.x}" cy="${f.y}" r="8"></circle>
      </g>`;
    }).join('');
    $$('#radarPoints .radar-point').forEach(point=>{
      const f = facilityById(point.dataset.radar);
      const show = () => {
        const tip=$('#radarTooltip');
        const inv=f.inventory[product];
        tip.innerHTML=`<strong>${esc(f.name)}</strong><small>${esc(f.city)} · ${PRODUCTS[product].label}: ${inv.qty} جرعة · تأكيد ${freshnessLabel(f.confirmedMins)}</small>`;
        tip.hidden=false;
        tip.style.right = `${Math.min(72, Math.max(3, 100-(f.x/640*100)-8))}%`;
        tip.style.top = `${Math.min(76, Math.max(4, f.y/430*100-4))}%`;
      };
      point.addEventListener('mouseenter',show);
      point.addEventListener('focus',show);
      point.addEventListener('mouseleave',()=>{$('#radarTooltip').hidden=true});
      point.addEventListener('blur',()=>{$('#radarTooltip').hidden=true});
      point.addEventListener('click',()=>openDetail(f.id,product));
      point.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===' '){e.preventDefault();openDetail(f.id,product);} });
    });
  }

  function renderStats(){
    const confirmedHour = facilities.filter(f=>f.confirmedMins<=60).length;
    const totalDoses = facilities.reduce((s,f)=>s+PRODUCT_KEYS.reduce((a,k)=>a+f.inventory[k].qty,0),0);
    const cities = unique('city').length;
    $('#heroStats').innerHTML = `
      <div><dt>${facilities.length}</dt><dd>منشأة في شبكة Demo</dd></div>
      <div><dt>${totalDoses}</dt><dd>جرعة حرجة تجريبية</dd></div>
      <div><dt>${Math.round(confirmedHour/facilities.length*100)}%</dt><dd>أكّدت خلال ساعة</dd></div>`;
    const sceneProduct = selectedCategory==='all' ? selectedCase : selectedCategory;
    const sceneAvailable = facilities.filter(f=>f.open && f.inventory[sceneProduct].qty>0);
    const sceneQty = sceneAvailable.reduce((sum,f)=>sum+f.inventory[sceneProduct].qty,0);
    const sceneFresh = sceneAvailable.length ? Math.min(...sceneAvailable.map(f=>f.confirmedMins)) : null;
    const stockLabelEl = $('#sceneStockLabel');
    const coreStatusEl = $('#sceneCoreStatus');
    if(stockLabelEl) stockLabelEl.textContent = `${sceneQty} جرعة ${PRODUCTS[sceneProduct].label} · Demo`;
    if(coreStatusEl) coreStatusEl.textContent = sceneAvailable.length
      ? `${sceneAvailable.length} منشأة متاحة · أحدث تأكيد ${freshnessLabel(sceneFresh)}`
      : 'لا توجد جرعة متاحة في العرض';
    window.__teryaqSceneState = {available:sceneAvailable.length, qty:sceneQty, fresh:sceneFresh, product:sceneProduct};
    const fresh15 = facilities.filter(f=>f.confirmedMins<=15).length;
    const availableSnake = facilities.filter(f=>f.open&&f.inventory.snake.qty>0).length;
    const lowAlerts = generateAlerts().length;
    const avgReliability = Math.round(facilities.reduce((s,f)=>s+f.reliability,0)/facilities.length);
    const cards = [
      {label:'تغطية المدن التجريبية',value:`${cities} مدن`,pct:Math.min(100,cities*16),text:`${facilities.length} منشأة موزعة على شبكة العرض.`},
      {label:'تأكيد خلال 15 دقيقة',value:`${Math.round(fresh15/facilities.length*100)}%`,pct:fresh15/facilities.length*100,text:`${fresh15} منشأة حدّثت مخزونها مؤخرًا.`},
      {label:'توفر مصل الثعبان',value:`${availableSnake}/${facilities.length}`,pct:availableSnake/facilities.length*100,text:'منشآت مفتوحة ولديها مخزون تجريبي الآن.'},
      {label:'متوسط الموثوقية',value:`${avgReliability}%`,pct:avgReliability,text:`${lowAlerts} تنبيه نقص أو صلاحية يحتاج متابعة.`}
    ];
    $('#coverageGrid').innerHTML = cards.map(c=>`<article class="coverage-card"><small>${c.label}</small><strong>${c.value}</strong><p>${c.text}</p><div class="progress"><i style="width:${Math.max(4,Math.min(100,c.pct))}%"></i></div></article>`).join('');
  }

  function generateAlerts(){
    const alerts=[];
    for(const f of facilities){
      for(const k of PRODUCT_KEYS){
        const inv=f.inventory[k];
        if(inv.qty===0) alerts.push({level:'critical',title:`نفاد ${PRODUCTS[k].label}`,body:`${f.name} — ${f.city}. يحتاج إعادة إمداد أو نقلًا داخل العرض.`,time:`تأكيد ${freshnessLabel(f.confirmedMins)}`});
        else if(inv.qty<=2) alerts.push({level:'warn',title:`مخزون منخفض: ${PRODUCTS[k].label}`,body:`تبقى ${inv.qty} جرعة في ${f.name}.`,time:`تأكيد ${freshnessLabel(f.confirmedMins)}`});
        if(inv.qty>0 && inv.expiryDays<=30) alerts.push({level:'warn',title:`قرب انتهاء ${PRODUCTS[k].label}`,body:`${f.name} — ${expiryLabel(inv.expiryDays)}.`,time:'تنبيه صلاحية Demo'});
      }
    }
    for(const r of state.reports.slice(0,4)){
      alerts.unshift({level:r.type==='shortage'?'critical':'warn',title:r.title,body:r.body,time:r.time});
    }
    return alerts.slice(0,9);
  }
  function renderAlerts(){
    const alerts=generateAlerts();
    $('#alertCount').textContent = `${alerts.length} تنبيه`;
    $('#alertsList').innerHTML = alerts.length ? alerts.map(a=>`<article class="alert-item ${a.level}">${icon('i-alert')}<div><strong>${esc(a.title)}</strong><p>${esc(a.body)}</p><small>${esc(a.time)}</small></div></article>`).join('')
      : '<div class="muted-empty">لا توجد تنبيهات حاليًا داخل بيانات العرض.</div>';
  }
  function renderNotifications(){
    const unread = state.notifications.filter(n=>!n.read).length;
    const badge=$('#notifBadge');
    badge.textContent=unread; badge.hidden=unread===0;
    $('#notifList').innerHTML = state.notifications.length ? state.notifications.map(n=>`<article class="notif-item ${n.read?'':'unread'}">${icon(n.kind==='warn'?'i-alert':'i-check')}<div><strong>${esc(n.title)}</strong><p>${esc(n.body)}</p><small>${esc(n.time)}</small></div></article>`).join('')
      : '<div class="muted-empty">لا توجد إشعارات.</div>';
  }
  function renderActivity(){
    $('#activityLog').innerHTML = state.activity.map(a=>`<li>${icon('i-check')}<span>${esc(a.text)}<br><small>${esc(a.time)}</small></span></li>`).join('');
  }
  function renderDashboard(){
    const f = facilityById($('#dashboardFacility').value) || facilities[0];
    $('#dashboardFacility').value=f.id;
    $('#dashboardTitle').textContent = f.name;
    $('#dashboardMeta').textContent = `${f.type} · ${f.area}، ${f.city} · آخر تأكيد ${freshnessLabel(f.confirmedMins)} · موثوقية ${f.reliability}%`;
    $('#inventoryEditor').innerHTML = PRODUCT_KEYS.map(k=>{
      const inv=f.inventory[k];
      return `<div class="inventory-row">
        <div class="inventory-name"><span class="inv-icon">${icon(PRODUCTS[k].icon)}</span><span><strong>${PRODUCTS[k].label}</strong><small>${stockLabel(inv.qty)} · ${expiryLabel(inv.expiryDays)}</small></span></div>
        <div class="qty-control">
          <button type="button" data-qty="-1" data-product="${k}" aria-label="إنقاص ${PRODUCTS[k].label}">${icon('i-minus')}</button>
          <output>${inv.qty}<small>جرعة</small></output>
          <button type="button" data-qty="1" data-product="${k}" aria-label="زيادة ${PRODUCTS[k].label}">${icon('i-plus')}</button>
        </div>
        <span class="expiry-tag ${inv.expiryDays>0&&inv.expiryDays<=30?'soon':''}">${expiryLabel(inv.expiryDays)}</span>
      </div>`;
    }).join('');
    $$('#inventoryEditor [data-qty]').forEach(btn=>btn.addEventListener('click',()=>{
      const k=btn.dataset.product;
      f.inventory[k].qty = Math.max(0, f.inventory[k].qty + Number(btn.dataset.qty));
      f.confirmedMins = 0;
      persistFacility(f);
      addActivity(`تحديث ${PRODUCTS[k].label} في ${f.name} إلى ${f.inventory[k].qty} جرعة`);
      refreshAll(false);
      toast('تم تحديث المخزون', `${PRODUCTS[k].label}: ${f.inventory[k].qty} جرعة — وانعكس على الرادار فورًا.`);
    }));
    renderActivity();
  }
  function renderReservations(){
    $('#reservationCount').textContent = state.reservations.length;
    const box=$('#reservationsList');
    if(!state.reservations.length){
      box.innerHTML='<div class="muted-empty">لا توجد حجوزات تجريبية بعد.<br>افتح منشأة واحجز جرعة لتجربة التدفق.</div>';
      return;
    }
    box.innerHTML = state.reservations.map(r=>{
      const left = Math.max(0, r.expiresAt-Date.now());
      const mins=Math.floor(left/60000), secs=Math.floor(left%60000/1000);
      return `<article class="reservation-item">
        <strong>${esc(r.productLabel)} · ${r.qty} جرعة</strong>
        <p>${esc(r.facilityName)} — ${esc(r.city)}</p>
        <p><span class="reservation-code">${esc(r.code)}</span> ${left>0?`· الاحتفاظ متبقٍ ${mins}:${String(secs).padStart(2,'0')}`:'· انتهى الاحتفاظ التجريبي'}</p>
      </article>`;
    }).join('');
  }
  function planRabies(announce=true){
    const raw=$('#rabiesStart').value;
    if(!raw){ toast('اختر تاريخ أول جرعة'); return; }
    const start=new Date(`${raw}T12:00:00`);
    const days=[0,3,7,14,28];
    $('#dosePlan').innerHTML = days.map((d,i)=>{
      const date=new Date(start); date.setDate(date.getDate()+d);
      const label=date.toLocaleDateString('ar-EG',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
      return `<li><span><strong>الجرعة ${i+1} — اليوم ${d}</strong><small>${label} · تذكير تجريبي قبل الموعد بيوم</small></span></li>`;
    }).join('');
    if(announce){
      addNotification('تم إنشاء خطة تذكير السعار','خطة توضيحية من خمس جرعات. التزم بتعليمات الطبيب والمنشأة.','ok');
      toast('تم إنشاء خطة التذكير','راجع المواعيد مع الطبيب أو المنشأة المعالجة.');
    }
  }

  function bindDetailButtons(root=document){
    $$('[data-open-detail]',root).forEach(btn=>{
      if(btn.dataset.bound) return;
      btn.dataset.bound='1';
      btn.addEventListener('click',()=>openDetail(btn.dataset.openDetail, btn.dataset.product || selectedCase));
    });
  }
  function openDetail(id, product=selectedCase){
    const f=facilityById(id); if(!f) return;
    modalFacilityId=id; modalProduct=PRODUCT_KEYS.includes(product)?product:'snake';
    const inv=f.inventory[modalProduct];
    $('#modalContent').innerHTML = `
      <div class="modal-hero">
        <span class="eyebrow">${icon(typeIcon(f.type))} ${esc(f.type)} · Demo</span>
        <h2 id="modalTitle">${esc(f.name)}</h2>
        <p>${esc(f.area)}، ${esc(f.city)} · ${f.distanceKm} كم · وصول تجريبي ${f.travelMins} دقيقة · ${f.open?'مفتوح الآن':'مغلق الآن'}</p>
        <div class="result-meta">
          <span class="chip">${icon('i-refresh')} آخر تأكيد ${freshnessLabel(f.confirmedMins)}</span>
          <span class="chip">${icon('i-shield')} موثوقية ${f.reliability}%</span>
          <span class="chip">${icon('i-box')} ${PRODUCTS[modalProduct].label}: ${inv.qty} جرعة</span>
        </div>
      </div>
      <div class="modal-body">
        <div class="modal-grid">
          <div class="modal-box">
            <h3>مخزون الجرعات الحرجة</h3>
            <div class="inventory-table">
              ${PRODUCT_KEYS.map(k=>{const x=f.inventory[k];return `<div class="inventory-line"><span><strong>${PRODUCTS[k].label}</strong><br><small>${stockLabel(x.qty)}</small></span><strong>${x.qty} جرعة</strong><small>${expiryLabel(x.expiryDays)}</small></div>`}).join('')}
            </div>
          </div>
          <div class="modal-box">
            <h3>خطوات الوصول والحجز</h3>
            <ol class="steps">
              <li>احجز الجرعة تجريبيًا واحتفظ بالرقم المرجعي.</li>
              <li>اتصل بالمنشأة للتأكيد قبل التحرك في أي استخدام حقيقي مستقبلي.</li>
              <li>توجه إلى ${esc(f.area)}، ${esc(f.city)} — زمن وصول العرض ${f.travelMins} دقيقة.</li>
              <li>اعرض الرقم المرجعي عند الاستقبال داخل سيناريو Demo.</li>
            </ol>
            <div class="result-actions">
              <a class="btn btn-ghost" href="tel:${f.phone}">${icon('i-phone')} اتصال تجريبي</a>
              <button class="btn btn-ghost" id="modalSaveBtn">${icon('i-bookmark')} ${state.saved.includes(f.id)?'محفوظة':'حفظ المنشأة'}</button>
            </div>
          </div>
        </div>
        <form class="reserve-form" id="reserveForm">
          <h3 style="margin:0">حجز جرعة تجريبي</h3>
          <div class="form-row" style="margin:0">
            <label>الجرعة
              <select id="reserveProduct">${PRODUCT_KEYS.map(k=>`<option value="${k}" ${k===modalProduct?'selected':''} ${f.inventory[k].qty<=0?'disabled':''}>${PRODUCTS[k].label} — متاح ${f.inventory[k].qty}</option>`).join('')}</select>
            </label>
            <label>الكمية
              <select id="reserveQty"><option value="1">جرعة واحدة</option><option value="2">جرعتان</option><option value="3">3 جرعات</option></select>
            </label>
          </div>
          <label>الاسم أو مرجع الحالة (اختياري)
            <input id="reserveName" type="text" maxlength="60" placeholder="مثال: حالة طوارئ — مرافق المريض" style="min-height:47px;border:1px solid var(--line-strong);background:var(--surface-2);border-radius:13px;padding:10px 12px">
          </label>
          <button class="btn btn-emergency btn-wide" type="submit" ${inv.qty<=0||!f.open?'disabled':''}>${icon('i-box')} تأكيد الحجز التجريبي واحتفاظ 20 دقيقة</button>
          <p class="micro-note">هذا الحجز للعرض فقط ولا يصل إلى أي منشأة حقيقية.</p>
        </form>
        <div id="reserveSuccess"></div>
      </div>`;
    $('#modalBackdrop').hidden=false;
    document.body.classList.add('modal-open');
    $('#modalCloseBtn').focus();
    $('#modalSaveBtn').addEventListener('click',()=>{ toggleSaved(f.id); openDetail(f.id,modalProduct); });
    $('#reserveForm').addEventListener('submit',submitReservation);
  }
  function closeDetail(){
    $('#modalBackdrop').hidden=true;
    document.body.classList.remove('modal-open');
    modalFacilityId=null;
  }
  function submitReservation(e){
    e.preventDefault();
    const f=facilityById(modalFacilityId); if(!f) return;
    const product=$('#reserveProduct').value;
    const qty=Math.min(Number($('#reserveQty').value), f.inventory[product].qty);
    if(qty<=0){ toast('لا توجد جرعات متاحة','اختر جرعة أو منشأة أخرى داخل العرض.'); return; }
    f.inventory[product].qty -= qty;
    f.confirmedMins = 0;
    persistFacility(f);
    const code = `TRY-${Math.random().toString(36).slice(2,6).toUpperCase()}-${Math.floor(100+Math.random()*900)}`;
    const reservation = {
      id:`r${Date.now()}`, code, facilityId:f.id, facilityName:f.name, city:f.city,
      product, productLabel:PRODUCTS[product].label, qty,
      name:$('#reserveName').value.trim(), createdAt:Date.now(), expiresAt:Date.now()+20*60*1000
    };
    state.reservations.unshift(reservation);
    lastReservation=reservation;
    saveState();
    addActivity(`حجز تجريبي ${code} في ${f.name}`);
    addNotification('تم إنشاء حجز تجريبي',`${PRODUCTS[product].label} في ${f.name} برقم ${code}.`,'ok');
    $('#reserveSuccess').innerHTML = `<div class="reserve-success">
      <h3>تم الاحتفاظ بالجرعة تجريبيًا</h3>
      <p>الرقم المرجعي: <span class="reservation-code">${code}</span></p>
      <p>${esc(f.name)} · ${PRODUCTS[product].label} · ${qty} جرعة</p>
      <div class="countdown" id="reserveCountdown">20:00</div>
      <p class="micro-note">عدّاد احتفاظ داخل العرض فقط. في طارئ حقيقي اتصل بالإسعاف فورًا.</p>
    </div>`;
    e.target.querySelector('button[type="submit"]').disabled=true;
    refreshAll(false);
    toast('تم الحجز التجريبي',`الرقم المرجعي ${code}`);
  }
  function updateCountdowns(){
    renderReservations();
    if(lastReservation){
      const el=$('#reserveCountdown');
      if(el){
        const left=Math.max(0,lastReservation.expiresAt-Date.now());
        el.textContent=`${String(Math.floor(left/60000)).padStart(2,'0')}:${String(Math.floor(left%60000/1000)).padStart(2,'0')}`;
      }
    }
  }

  function searchEntries(){
    const entries=[];
    for(const k of PRODUCT_KEYS) entries.push({title:PRODUCTS[k].label,sub:`حالة: ${PRODUCTS[k].caseLabel}`,icon:PRODUCTS[k].icon,action:()=>{selectedCase=k;selectedCategory=k;renderCases();renderCategories();renderFacilities();renderRadar();runEmergency(false);document.querySelector('#emergency').scrollIntoView({behavior:'smooth'});}});
    for(const city of unique('city')) entries.push({title:city,sub:'مدينة داخل شبكة Demo',icon:'i-pin',action:()=>{$('#filterCity').value=city;renderFacilities();document.querySelector('#facilities').scrollIntoView({behavior:'smooth'});}});
    for(const f of facilities) entries.push({title:f.name,sub:`${f.type} · ${f.area}، ${f.city}`,icon:typeIcon(f.type),action:()=>openDetail(f.id,selectedCase)});
    return entries;
  }
  function renderSuggestions(query){
    const box=$('#searchSuggestions');
    const q=query.trim().toLowerCase();
    if(!q){ box.hidden=true; $('#globalSearch').setAttribute('aria-expanded','false'); return; }
    const matches=searchEntries().filter(e=>`${e.title} ${e.sub}`.toLowerCase().includes(q)).slice(0,8);
    box.innerHTML = matches.length ? matches.map((e,i)=>`<button type="button" class="suggestion" role="option" data-suggestion="${i}">${icon(e.icon)}<span><strong>${esc(e.title)}</strong><small>${esc(e.sub)}</small></span></button>`).join('')
      : '<div class="muted-empty">لا توجد اقتراحات مطابقة.</div>';
    box.hidden=false;
    $('#globalSearch').setAttribute('aria-expanded','true');
    $$('#searchSuggestions [data-suggestion]').forEach(btn=>btn.addEventListener('click',()=>{
      matches[Number(btn.dataset.suggestion)].action();
      box.hidden=true;
    }));
  }

  function refreshAll(run=true){
    renderRadar();
    renderFacilities();
    renderDashboard();
    renderAlerts();
    renderStats();
    renderNotifications();
    renderReservations();
    if(run) runEmergency(false);
  }

  function bindEvents(){
    $('#themeBtn').addEventListener('click',toggleTheme);
    $('#findEmergencyBtn').addEventListener('click',()=>runEmergency(true));
    $('#emergencyCity').addEventListener('change',()=>runEmergency(false));
    $('#emergencyMaxTime').addEventListener('change',()=>runEmergency(false));
    ['filterCity','filterType','filterAvailability','filterFreshness','filterSort'].forEach(id=>{
      document.getElementById(id).addEventListener('change',renderFacilities);
    });
    $('#savedOnlyToggle').addEventListener('click',()=>{
      savedOnly=!savedOnly;
      $('#savedOnlyToggle').setAttribute('aria-checked',String(savedOnly));
      renderFacilities();
    });
    const clearFilters=()=>{
      searchQuery=''; $('#globalSearch').value='';
      $('#filterCity').value='all'; $('#filterType').value='all';
      $('#filterAvailability').value='all'; $('#filterFreshness').value='all'; $('#filterSort').value='fastest';
      savedOnly=false; $('#savedOnlyToggle').setAttribute('aria-checked','false');
      renderFacilities(); toast('تم مسح الفلاتر');
    };
    $('#clearFiltersBtn').addEventListener('click',clearFilters);
    $('#emptyResetBtn').addEventListener('click',clearFilters);
    $('#savedBtn').addEventListener('click',()=>{
      savedOnly=true; $('#savedOnlyToggle').setAttribute('aria-checked','true');
      renderFacilities(); document.querySelector('#facilities').scrollIntoView({behavior:'smooth'});
    });
    $('#resetDemoBtn').addEventListener('click',()=>{
      const theme=state.theme;
      state=clone(DEFAULT_STATE); state.theme=theme;
      facilities=buildFacilities(); saveState(); initControls(); refreshAll();
      toast('تمت إعادة بيانات Demo','رجع المخزون والحجوزات والتنبيهات لحالتها الأولى.');
    });
    $('#dashboardFacility').addEventListener('change',renderDashboard);
    $('#confirmNowBtn').addEventListener('click',()=>{
      const f=facilityById($('#dashboardFacility').value);
      f.confirmedMins=0; persistFacility(f);
      addActivity(`تأكيد مخزون ${f.name} الآن`);
      addNotification('تم تأكيد مخزون منشأة',`${f.name} حدّثت تأكيدها الآن داخل العرض.`,'ok');
      refreshAll(false); runEmergency(false);
      toast('تم التأكيد الآن',f.name);
    });
    $('#submitReportBtn').addEventListener('click',()=>{
      const f=facilityById($('#dashboardFacility').value);
      const type=$('#reportType').value, product=$('#reportProduct').value;
      const note=$('#reportNote').value.trim();
      const labels={shortage:'بلاغ نقص حاد',expiry:'بلاغ قرب انتهاء صلاحية',transfer:'طلب نقل جرعات'};
      const report={type,title:`${labels[type]}: ${PRODUCTS[product].label}`,body:`${f.name} — ${note||'بلاغ تجريبي من لوحة المنشأة.'}`,time:'الآن'};
      state.reports.unshift(report); saveState();
      addActivity(`${labels[type]} من ${f.name}`);
      addNotification(report.title,report.body,type==='shortage'?'warn':'ok');
      $('#reportNote').value='';
      refreshAll(false);
      toast('تم إرسال البلاغ التجريبي','ظهر الآن في تنبيهات الشبكة.');
    });
    $('#planRabiesBtn').addEventListener('click',()=>planRabies(true));

    const search=$('#globalSearch');
    search.addEventListener('input',()=>{
      searchQuery=search.value;
      renderSuggestions(search.value);
      renderFacilities();
    });
    search.addEventListener('focus',()=>renderSuggestions(search.value));
    document.addEventListener('click',e=>{
      if(!e.target.closest('.search-wrap')) $('#searchSuggestions').hidden=true;
      if(!e.target.closest('#notifPanel') && !e.target.closest('#notifBtn')) $('#notifPanel').hidden=true;
    });
    document.addEventListener('keydown',e=>{
      if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){
        e.preventDefault(); search.focus(); search.select();
      }
      if(e.key==='Escape'){
        closeDetail(); closeDrawer(); $('#notifPanel').hidden=true; $('#searchSuggestions').hidden=true;
      }
    });

    $('#notifBtn').addEventListener('click',()=>{
      const panel=$('#notifPanel');
      panel.hidden=!panel.hidden;
      $('#notifBtn').setAttribute('aria-expanded',String(!panel.hidden));
    });
    $('#markReadBtn').addEventListener('click',()=>{
      state.notifications.forEach(n=>n.read=true); saveState(); renderNotifications();
    });

    $('#menuBtn').addEventListener('click',openDrawer);
    $('#closeDrawerBtn').addEventListener('click',closeDrawer);
    $('#scrim').addEventListener('click',closeDrawer);
    $$('#mobileDrawer a').forEach(a=>a.addEventListener('click',closeDrawer));

    $('#modalCloseBtn').addEventListener('click',closeDetail);
    $('#modalBackdrop').addEventListener('click',e=>{ if(e.target.id==='modalBackdrop') closeDetail(); });
  }
  function openDrawer(){
    $('#mobileDrawer').classList.add('open');
    $('#mobileDrawer').setAttribute('aria-hidden','false');
    $('#scrim').hidden=false;
    document.body.classList.add('drawer-open');
    $('#menuBtn').setAttribute('aria-expanded','true');
  }
  function closeDrawer(){
    $('#mobileDrawer').classList.remove('open');
    $('#mobileDrawer').setAttribute('aria-hidden','true');
    $('#scrim').hidden=true;
    document.body.classList.remove('drawer-open');
    $('#menuBtn').setAttribute('aria-expanded','false');
  }

  function initChapterExperience(){
    const sections = $$('[data-chapter]');
    const fill = $('#chapterProgressFill');
    const name = $('#chapterName');
    const percent = $('#chapterPercent');
    const controls = $$('.scene-controls a');
    const revealTargets = $$('.section-head,.emergency-shell,.radar-layout,.filter-shell,.facility-card,.dashboard-grid,.alerts-grid,.coverage-grid,.how-grid');
    revealTargets.forEach(el=>el.classList.add('reveal'));
    if('IntersectionObserver' in window){
      const revealObserver = new IntersectionObserver(entries=>{
        entries.forEach(entry=>{ if(entry.isIntersecting) entry.target.classList.add('inview'); });
      },{threshold:.08,rootMargin:'0px 0px -6% 0px'});
      revealTargets.forEach(el=>revealObserver.observe(el));
      const chapterObserver = new IntersectionObserver(entries=>{
        const visible = entries.filter(e=>e.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio)[0];
        if(!visible) return;
        const label = visible.target.dataset.chapter;
        if(name) name.textContent = label;
        const id = visible.target.id;
        controls.forEach(a=>a.classList.toggle('active', a.getAttribute('href') === `#${id}`));
      },{threshold:[.18,.35,.55],rootMargin:'-18% 0px -45% 0px'});
      sections.forEach(el=>chapterObserver.observe(el));
    } else {
      revealTargets.forEach(el=>el.classList.add('inview'));
    }
    const updateProgress = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      const progress = Math.min(1, Math.max(0, scrollY / max));
      if(fill) fill.style.height = `${progress*100}%`;
      if(percent) percent.textContent = `${String(Math.round(progress*100)).padStart(2,'0')}%`;
    };
    addEventListener('scroll', updateProgress, {passive:true});
    updateProgress();
  }

  function initIceScene(){
    const canvas = $('#iceCanvas');
    const hero = $('.ice-hero');
    if(!canvas || !hero) return;
    const ctx = canvas.getContext('2d');
    if(!ctx) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width=0, height=0, dpr=1, raf=0, running=true;
    let pointerX=0, pointerY=0, targetX=0, targetY=0, scrollMix=0;
    const particles = Array.from({length:150},(_,i)=>({
      x:Math.random(), y:Math.random(), r:.7+Math.random()*2.3,
      speed:.08+Math.random()*.34, drift:(Math.random()-.5)*.22, phase:Math.random()*Math.PI*2
    }));
    const blocks=[];
    const elevations=[.08,.24,.40,.56,.71,.84,.94];
    elevations.forEach((elevation,rowIndex)=>{
      const count=[11,10,9,8,7,5,3][rowIndex];
      for(let i=0;i<count;i++){
        const azimuth=count===1?0:-1.02+(i/(count-1))*2.04;
        const frontOpening=Math.abs(azimuth)<.24 && elevation>.16 && elevation<.78;
        if(frontOpening) continue;
        blocks.push({
          row:rowIndex,elevation,azimuth,
          depth:.62+Math.cos(azimuth)*.38,
          shade:Math.random()*.16,seed:Math.random()*Math.PI*2
        });
      }
    });
    const facilityDots = facilities.map((f,i)=>({
      x:.14+((f.x/640)*.72), y:.58+((f.y/430)*.3), phase:i*.7, id:f.id
    }));
    function resize(){
      const rect=hero.getBoundingClientRect();
      dpr=Math.min(2, devicePixelRatio||1);
      width=Math.max(320,rect.width); height=Math.max(560,rect.height);
      canvas.width=Math.round(width*dpr); canvas.height=Math.round(height*dpr);
      canvas.style.width=`${width}px`; canvas.style.height=`${height}px`;
      ctx.setTransform(dpr,0,0,dpr,0,0);
      if(reduced) draw(0);
    }
    function polygon(points,fill,stroke){
      ctx.beginPath();
      points.forEach((pt,i)=> i?ctx.lineTo(pt[0],pt[1]):ctx.moveTo(pt[0],pt[1]));
      ctx.closePath(); ctx.fillStyle=fill; ctx.fill();
      if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke();}
    }
    function drawTerrain(time,dark){
      const horizon=height*.69 + pointerY*8;
      const layers=[
        {base:horizon-92,amp:42,color:dark?'rgba(119,130,142,.24)':'rgba(154,167,178,.34)',par:8},
        {base:horizon-42,amp:56,color:dark?'rgba(93,104,117,.38)':'rgba(119,130,142,.42)',par:16},
        {base:horizon+52,amp:70,color:dark?'rgba(53,65,77,.72)':'rgba(93,104,117,.58)',par:26},
        {base:height+30,amp:88,color:dark?'rgba(32,38,45,.92)':'rgba(119,130,142,.72)',par:38}
      ];
      layers.forEach((layer,li)=>{
        ctx.beginPath(); ctx.moveTo(-60,height+60);
        for(let x=-60;x<=width+60;x+=42){
          const n=Math.sin(x*.006+li*1.7)*layer.amp+Math.sin(x*.017+li)*layer.amp*.28;
          ctx.lineTo(x+pointerX*layer.par,layer.base+n);
        }
        ctx.lineTo(width+60,height+60); ctx.closePath(); ctx.fillStyle=layer.color; ctx.fill();
      });
      const fog=ctx.createLinearGradient(0,horizon-170,0,height);
      fog.addColorStop(0,'rgba(238,241,243,0)');
      fog.addColorStop(.52,dark?'rgba(183,196,205,.14)':'rgba(238,241,243,.48)');
      fog.addColorStop(1,dark?'rgba(32,38,45,.34)':'rgba(238,241,243,.2)');
      ctx.fillStyle=fog; ctx.fillRect(0,horizon-180,width,height-horizon+180);
    }
    function drawBlock(cx,cy,w,h,depth,shade,dark,glow){
      const topY=cy-h*.5, midY=cy-h*.08, bottomY=cy+h*.5;
      const top=dark?`rgba(${170+shade*45},${183+shade*38},${194+shade*30},.98)`:`rgba(${226+shade*22},${232+shade*18},${237+shade*14},.99)`;
      const left=dark?`rgba(${104+shade*32},${116+shade*28},${128+shade*22},.99)`:`rgba(${130+shade*28},${141+shade*24},${152+shade*20},.99)`;
      const right=dark?`rgba(${62+shade*26},${74+shade*22},${86+shade*18},.99)`:`rgba(${93+shade*24},${104+shade*20},${117+shade*16},.99)`;
      polygon([[cx-w/2,topY+h*.22],[cx,midY],[cx,bottomY],[cx-w/2,bottomY-h*.22]],left,'rgba(255,255,255,.2)');
      polygon([[cx,midY],[cx+w/2,topY+h*.22],[cx+w/2,bottomY-h*.22],[cx,bottomY]],right,'rgba(255,255,255,.16)');
      polygon([[cx,topY],[cx+w/2,topY+h*.22],[cx,midY],[cx-w/2,topY+h*.22]],top,'rgba(255,255,255,.5)');
      if(glow>.08){
        ctx.save(); ctx.globalAlpha=glow*.26; ctx.fillStyle='#d9eeff';
        ctx.beginPath(); ctx.ellipse(cx,cy+h*.08,w*.3,h*.2,0,0,Math.PI*2); ctx.fill(); ctx.restore();
      }
    }
    function draw(time){
      const dark=document.documentElement.dataset.theme==='dark';
      ctx.clearRect(0,0,width,height);
      const sky=ctx.createLinearGradient(0,0,0,height);
      if(dark){sky.addColorStop(0,'#2b353f');sky.addColorStop(.52,'#20262d');sky.addColorStop(1,'#29323b');}
      else{sky.addColorStop(0,'#d7dee4');sky.addColorStop(.42,'#e8edf0');sky.addColorStop(.72,'#eef1f3');sky.addColorStop(1,'#dfe7ec');}
      ctx.fillStyle=sky; ctx.fillRect(0,0,width,height);
      const mobile=width<760;
      const centerX=width*(mobile?.5:.41)+pointerX*(mobile?8:20);
      const centerY=height*(mobile?.72:.60)+pointerY*10-scrollMix*height*.03;
      const sceneScale=Math.min(width*(mobile?.96:.52),700)*(1+scrollMix*.12);
      const domeW=sceneScale, domeH=sceneScale*.98;
      const stateInfo=window.__teryaqSceneState||{available:8,qty:80,fresh:20};
      const availability=Math.max(.16,Math.min(1,stateInfo.available/10));
      const pulse=reduced?0.72:.72+Math.sin(time*.00135)*.18;
      const open=.22+scrollMix*.78+Math.abs(pointerX)*.12;

      // distant shard / crystal
      ctx.save(); ctx.translate(centerX+domeW*.39,centerY-domeH*.72+Math.sin(time*.0006)*7); ctx.rotate(.16+pointerX*.05);
      polygon([[0,-92],[28,0],[8,104],[-24,12]],dark?'rgba(183,196,205,.5)':'rgba(255,255,255,.66)','rgba(255,255,255,.72)');
      polygon([[0,-92],[28,0],[8,104],[2,8]],dark?'rgba(119,130,142,.45)':'rgba(154,167,178,.48)');
      ctx.restore();

      drawTerrain(time,dark);

      // ground ellipse and energy rings
      ctx.save(); ctx.translate(centerX,centerY+domeH*.48); ctx.scale(1,.24);
      for(let i=0;i<3;i++){
        ctx.beginPath(); ctx.arc(0,0,domeW*(.34+i*.11),0,Math.PI*2);
        ctx.strokeStyle=dark?`rgba(217,238,255,${.2-i*.045})`:`rgba(93,104,117,${.24-i*.05})`;
        ctx.lineWidth=1.2; ctx.stroke();
      }
      ctx.restore();

      // glowing core behind blocks
      const coreR=domeW*.16*(.9+pulse*.16);
      const glow=ctx.createRadialGradient(centerX,centerY+domeH*.02,0,centerX,centerY+domeH*.02,coreR*3.4);
      glow.addColorStop(0,`rgba(255,255,255,${.98*availability})`);
      glow.addColorStop(.22,`rgba(217,238,255,${.78*availability*pulse})`);
      glow.addColorStop(1,'rgba(217,238,255,0)');
      ctx.fillStyle=glow; ctx.beginPath(); ctx.arc(centerX,centerY+domeH*.02,coreR*3.4,0,Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(centerX,centerY+domeH*.02,coreR*.46,0,Math.PI*2);
      ctx.fillStyle=dark?'#ffffff':'#f8fdff'; ctx.shadowColor='#d9eeff'; ctx.shadowBlur=42*availability; ctx.fill(); ctx.shadowBlur=0;
      ctx.beginPath(); ctx.arc(centerX,centerY+domeH*.02,coreR*.72,0,Math.PI*2);
      ctx.strokeStyle=`rgba(255,255,255,${.72*availability})`; ctx.lineWidth=1.4; ctx.stroke();

      // leader lines from core
      ctx.save(); ctx.strokeStyle=dark?'rgba(217,238,255,.42)':'rgba(53,65,77,.34)'; ctx.lineWidth=1;
      [[-.42,-.2],[.43,-.16],[.34,.24]].forEach(([dx,dy])=>{
        ctx.beginPath(); ctx.moveTo(centerX,centerY+domeH*.02);
        ctx.lineTo(centerX+domeW*dx,centerY+domeH*dy); ctx.stroke();
        ctx.beginPath(); ctx.arc(centerX+domeW*dx,centerY+domeH*dy,3,0,Math.PI*2); ctx.fillStyle='#fff'; ctx.fill();
      }); ctx.restore();

      // dome blocks, back-to-front on a hemispherical shell
      const sorted=[...blocks].sort((a,b)=>(Math.cos(a.azimuth)*Math.cos(a.elevation))-(Math.cos(b.azimuth)*Math.cos(b.elevation)));
      sorted.forEach(block=>{
        const cosEl=Math.cos(block.elevation), sinEl=Math.sin(block.elevation);
        const radial=open*(10+block.row*3.2);
        const bx=centerX+Math.sin(block.azimuth)*cosEl*domeW*.5+Math.sin(block.azimuth)*radial+pointerX*block.depth*9;
        const by=centerY+domeH*.36-sinEl*domeH*.8+Math.cos(block.azimuth)*cosEl*domeH*.1-radial*.32+Math.sin(time*.0007+block.seed)*(reduced?0:1.8);
        const size=(.125-block.row*.007)*domeW*block.depth;
        drawBlock(bx,by,size,size*.92,block.depth,block.shade,dark,availability*pulse*Math.max(0,1-Math.abs(block.azimuth)));
      });

      // facility points in the fog
      facilityDots.forEach(dot=>{
        const f=facilityById(dot.id);
        const product=stateInfo.product||selectedCase;
        const qty=f?f.inventory[product].qty:0;
        const x=dot.x*width+pointerX*18;
        const y=dot.y*height+Math.sin(time*.001+dot.phase)*(reduced?0:3);
        ctx.beginPath(); ctx.arc(x,y,qty>0?3.4:2.4,0,Math.PI*2);
        ctx.fillStyle=qty>0?'rgba(255,255,255,.96)':'rgba(217,45,32,.72)';
        ctx.shadowColor=qty>0?'#d9eeff':'rgba(217,45,32,.5)'; ctx.shadowBlur=qty>0?16:8; ctx.fill(); ctx.shadowBlur=0;
        ctx.beginPath(); ctx.arc(x,y,10+Math.sin(time*.0014+dot.phase)*2,0,Math.PI*2);
        ctx.strokeStyle=qty>0?'rgba(255,255,255,.42)':'rgba(217,45,32,.28)'; ctx.stroke();
      });

      // snow / fog particles
      particles.forEach(pt=>{
        const drift=reduced?0:((time*.00001*pt.speed+pt.x)%1);
        const x=((pt.x+drift)%1)*width+Math.sin(time*.0005+pt.phase)*12+pointerX*24*pt.r;
        const y=((pt.y+((time*.000018*pt.speed)%1))%1)*height;
        ctx.beginPath(); ctx.arc(x,y,pt.r,0,Math.PI*2);
        ctx.fillStyle=dark?'rgba(238,241,243,.42)':'rgba(255,255,255,.72)'; ctx.fill();
      });

      // foreground fog bands
      for(let i=0;i<4;i++){
        const y=height*(.66+i*.085)+Math.sin(time*.00035+i)*8;
        const grad=ctx.createLinearGradient(0,y-34,0,y+42);
        grad.addColorStop(0,'rgba(238,241,243,0)');
        grad.addColorStop(.5,dark?'rgba(183,196,205,.1)':'rgba(255,255,255,.34)');
        grad.addColorStop(1,'rgba(238,241,243,0)');
        ctx.fillStyle=grad; ctx.fillRect(0,y-34,width,76);
      }
    }
    function frame(time){
      pointerX+=(targetX-pointerX)*.045;
      pointerY+=(targetY-pointerY)*.045;
      const rect=hero.getBoundingClientRect();
      scrollMix=Math.min(1,Math.max(0,-rect.top/Math.max(1,rect.height*.72)));
      draw(time);
      if(running && !reduced) raf=requestAnimationFrame(frame);
    }
    hero.addEventListener('pointermove',e=>{
      const rect=hero.getBoundingClientRect();
      targetX=((e.clientX-rect.left)/rect.width-.5)*2;
      targetY=((e.clientY-rect.top)/rect.height-.5)*2;
    },{passive:true});
    hero.addEventListener('pointerleave',()=>{targetX=0;targetY=0;});
    addEventListener('resize',resize);
    if('IntersectionObserver' in window){
      new IntersectionObserver(entries=>{
        running=entries[0].isIntersecting;
        if(running && !reduced){cancelAnimationFrame(raf);raf=requestAnimationFrame(frame);}
      },{threshold:.02}).observe(hero);
    }
    resize();
    if(reduced) draw(0); else raf=requestAnimationFrame(frame);
  }


  initTheme();
  initControls();
  bindEvents();
  refreshAll();
  planRabies(false);
  initChapterExperience();
  initIceScene();
  setInterval(updateCountdowns,1000);
})();
