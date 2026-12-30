function showApplications(status='all',id=''){
  adminAppFilter=status;activeTab='admin-approvals';renderApp();
  const row=id&&document.querySelector('[data-request="'+id+'"]');
  if(row){row.open=true;row.scrollIntoView({block:'center'});}else window.scrollTo(0,0);
  stNav.track();
}
function openReport(key){
  reportFilter={};reportView=key;setTab('reports');
}
function submittedDay(a){
  const m=(a.versions?.[0]?.date||a.submittedAt||'').match(/(\d{1,2})\.(\d{1,2})\.(\d{4})/);
  if(a.createdAt)return new Date(a.createdAt);
  return m?new Date(+m[3],+m[2]-1,+m[1]):new Date(0);
}
function weeks(){
  const end=new Date(Math.max(0,...applications.map(a=>+submittedDay(a))));
  if(!applications.length)end.setTime(Date.now());
  end.setHours(0,0,0,0);end.setDate(end.getDate()+7-(end.getDay()+6)%7);
  return Array.from({length:6},(_,i)=>{
    const left=new Date(end),right=new Date(end);
    left.setDate(end.getDate()-(6-i)*7);right.setDate(end.getDate()-(5-i)*7);
    return {label:left.toLocaleDateString('tr-TR',{day:'numeric',month:'short'}),items:applications.filter(a=>submittedDay(a)>=left&&submittedDay(a)<right)};
  });
}
function weekTable(i){
  const w=weeks()[i],box=byId('recent');
  box.dataset.week=String(i);
  box.innerHTML=recentTable(w.items,w.label+' haftası',true);
  box.scrollIntoView({block:'nearest'});stNav.track();
}
function recentTable(rows,title='Son başvurular',filtered=false){
  return `<div class="heading"><h3>${escapeHtml(title)}</h3><button onclick="${filtered?'renderApp();stNav.track()':'showApplications()'}">${filtered?'Temizle':'Tümünü gör'}</button></div>
  <div class="request headerRow"><span>Grup ve konu</span><span>Firma</span><span>Durum</span></div>
  ${rows.map(a=>{
    const topic=getTopic(a.topicId),company=getCompany(topic.companyId),info=getAppStatusInfo(a.status);
    return `<button class="request" onclick="showApplications('all','${a.id}')"><span title="${escapeHtml(topic.title)}">${escapeHtml(a.groupName)}<small>${escapeHtml(topic.title)}</small></span><span title="${escapeHtml(company.name)}">${escapeHtml(company.name)}</span><span class="pill ${info.cls}">${escapeHtml(shortStatus(a.status))}</span></button>`;
  }).join('')||'<p class="proposal">Bu aralıkta kayıt yok.</p>'}`;
}
function shortStatus(st){
 return ({pending_admin:'Ön onayda',approved_for_company:'Firmada',matched_by_company:'Eşleşti',revision:'Revizyonda',archived:'Arşivde',company_rejected:'Firma reddi',rejected_by_admin:'Reddedildi'})[st]||st;
}
function overview(){
 const d=reportData({},'topics');
 const weekly=weeks(),peak=Math.max(1,...weekly.map(w=>w.items.length));
 const amount=st=>applications.filter(a=>a.status===st).length;
 const cards=[['open','Açık konu','folder'],['apps','Başvuru','file'],['matches','Eşleşen proje','check'],['owners','Katılımcı firma','firm']];
 const jobs=[['Konu onayı',topics.filter(t=>t.approval==='pending').length,"setTab('admin-topics')"],['Başvuru ön onayı',amount('pending_admin'),"showApplications('pending_admin')"],['Revizyon takibi',amount('revision'),"showApplications('revision')"]];
 return `<div class="stats">${cards.map(([key,label,ic])=>`<button class="slab" onclick="openReport('${key}')"><span>${label}</span><strong data-count>${d.metrics.find(r=>r[0]===key)[2]}</strong><i>${ico(ic)}</i></button>`).join('')}</div>
 <div class="charts"><section class="slab"><div class="heading"><h3>Haftalık başvuru</h3><small>Son kayda kadar 6 hafta</small></div>
 <div class="weekly">${weekly.map((w,j)=>`<button onclick="weekTable(${j})" title="${w.label} haftası · ${w.items.length} başvuru"><strong>${w.items.length}</strong><i style="height:${w.items.length*70/peak}%"></i><small>${w.label}</small></button>`).join('')}</div></section>
 <section class="slab"><h3>Başvuru dağılımı</h3>
 <div class="distribution">${['matched_by_company','approved_for_company','pending_admin','revision','closed'].map((st,j)=>{
 const n=st==='closed'?applications.filter(a=>!active(a)).length:amount(st);
 return `<button onclick="showApplications('${st}')"><span>${st==='closed'?'Sonuçsuz kapandı':shortStatus(st)}</span><i><b style="width:${n*100/(applications.length||1)}%"></b></i><strong>${n}</strong></button>`;
 }).join('')}</div></section></div>
 <div class="lower"><section id="recent" class="slab">${recentTable([...applications].sort((a,b)=>submittedDay(b)-submittedDay(a)).slice(0,3))}</section>
 <section class="slab"><h3>İşlem bekleyenler</h3>${jobs.map(([label,n,action])=>`<button class="task" onclick="${action}"><b>${n}</b>${label}${ico('arrow')}</button>`).join('')}</section></div>`;
}
function animateCounts(){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 for(const el of document.querySelectorAll('[data-count]')){
  const target=Number(el.textContent),start=performance.now();
  function tick(now){
   const ratio=Math.min(1,Math.max(0,(now-start)/480));
   el.textContent=Math.round(target*(1-(1-ratio)**3));
   if(ratio<1&&el.isConnected)requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
 }
}
