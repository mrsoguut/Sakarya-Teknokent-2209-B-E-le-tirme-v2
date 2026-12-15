let reportFilter={},reportView='topics';
const reportStates=['pending_admin','revision','approved_for_company','matched_by_company','rejected_by_admin','company_rejected','archived'];
function dashboard(){
  const picker=(key,title,list)=>`<select class="form-select" aria-label="${title}" onchange="reportFilter['${key}']=this.value;refreshReport()"><option value="">${title}</option>
    ${list.map(o=>`<option value="${o.id}" ${reportFilter[key]===o.id?'selected':''}>${escapeHtml(o.name)}</option>`).join('')}</select>`;
  return `<div class="headline"><h2>Genel bakış</h2><div class="actions"><button class="btn btn-outline" onclick="exportExcel()">Excel</button><button class="btn btn-navy" onclick="exportPDF()" title="Yazdır penceresinde PDF olarak kaydet">PDF</button></div></div>
    <div class="finder">${picker('firm','Tüm firmalar',companies)}${picker('advisor','Tüm akademisyenler',academics)}
    ${picker('state','Başvuru durumu',reportStates.map(id=>({id,name:getAppStatusInfo(id).text})))}
    <button class="btn btn-outline" onclick="reportFilter={};reportView='topics';renderApp()">Temizle</button></div>
    <section id="report">${reportHTML()}</section>`;
}
function refreshReport(){byId('report').innerHTML=reportHTML();}
function reportData(f=reportFilter,view=reportView){
  const list=topics.filter(t=>!f.firm||t.companyId===f.firm);
  const ids=new Set(list.map(t=>t.id));
  const apps=applications.filter(a=>ids.has(a.topicId)&&(!f.advisor||f.advisor===a.academicId)&&(!f.state||f.state===a.status));
  const used=new Set(apps.map(a=>a.topicId));
  const ts=list.filter(t=>!(f.advisor||f.state)||used.has(t.id));
  const firms=new Set(ts.map(t=>t.companyId)), staff=new Set(apps.map(a=>a.academicId));
  const open=ts.filter(openTopic), winners=apps.filter(a=>a.status==='matched_by_company');
  const allFirms=companies.filter(c=>(!f.firm||c.id===f.firm)&&(!(f.advisor||f.state)||firms.has(c.id)));
  const allStaff=academics.filter(c=>(!f.advisor||c.id===f.advisor)&&(!(f.firm||f.state)||staff.has(c.id)));
  const metrics=[
    ['topics','Toplam konu',ts.length],['open','Başvuruya açık',open.length],['apps','Başvuru',apps.length],['matches','Eşleşen proje',winners.length],
    ['companies','Firmalar',allFirms.length],['owners','Konu açan firma',firms.size],['academics','Akademisyenler',allStaff.length],['contributors','Başvuran akademisyen',staff.size]
  ];
  let head,rows,people;
  if(['companies','owners','academics','contributors'].includes(view)){
    const acad=['academics','contributors'].includes(view);
    const records=acad?allStaff:allFirms;
    people=records.map(p=>{
      const sub=acad?apps.filter(a=>a.academicId===p.id):apps.filter(a=>getTopic(a.topicId).companyId===p.id);
      const related=ts.filter(t=>acad?sub.some(a=>a.topicId===t.id):t.companyId===p.id);
      return {p,sub,related};
    }).filter(x=>['companies','academics'].includes(view)||x.related.length);
    head=[acad?'Akademisyen':'Firma','Konu','Başvuru','Eşleşme'];
    rows=people.map(({p,sub,related})=>[p.name,related.length,sub.length,sub.filter(a=>a.status==='matched_by_company').length]);
  }else if(['apps','matches'].includes(view)){
    head=['Grup','Konu','Firma','Akademisyen','Durum','Tarih'];
    rows=(view==='matches'?winners:apps).map(a=>[a.groupName,getTopic(a.topicId).title,getCompany(getTopic(a.topicId).companyId).name,getAcademic(a.academicId).name,getAppStatusInfo(a.status).text,a.submittedAt]);
  }else{
    head=['Konu','Firma','Durum','Başvuru'];
    rows=(view==='open'?open:ts).map(t=>[t.title,getCompany(t.companyId).name,topicLabel(t),apps.filter(a=>a.topicId===t.id).length]);
  }
  const filter=[getCompany(f.firm)?.name,getAcademic(f.advisor)?.name,f.state&&getAppStatusInfo(f.state).text].filter(Boolean).join(' · ')||'Tüm kayıtlar';
  return {metrics,rows,people,head,filter,title:metrics.find(m=>m[0]===view)[1]};
}
function peopleHTML(people){
  return people.map(({p,sub,related})=>`<details class="candidate"><summary><b>${escapeHtml(p.name)}</b><span>${related.length} konu · ${sub.length} başvuru</span></summary>
    <p class="proposal">${escapeHtml([p.department||p.sector,p.email,p.phone].filter(Boolean).join(' · '))}</p>
    ${related.map(t=>`<div class="history"><b>${escapeHtml(t.title)}</b> · ${escapeHtml(getCompany(t.companyId).name)} · ${topicLabel(t)}
    ${sub.filter(a=>a.topicId===t.id).map(a=>`<p>${escapeHtml(a.groupName)} · ${escapeHtml(getAcademic(a.academicId).name)} · ${getAppStatusInfo(a.status).text}</p>`).join('')}</div>`).join('')||'Henüz konu yok.'}
    </details>`).join('');
}
function directory(acad){
  const d=reportData({},acad?'academics':'companies');
  return `<section class="card"><h2>${d.title} · ${d.rows.length}</h2>${peopleHTML(d.people)}</section>`;
}
function reportHTML(){
  const d=reportData();
  return `<div class="metrics">${d.metrics.map(([key,label,n])=>`<button class="kpi" aria-pressed="${reportView===key}" onclick="reportView='${key}';refreshReport()"><span class="kpi-label">${label}</span><div class="kpi-value">${n}</div></button>`).join('')}</div>
    <div class="card"><h3>${d.title} · ${d.rows.length}</h3>${!d.rows.length?'Kayıt bulunamadı.':d.people?peopleHTML(d.people):`<div class="glance-table-wrap"><table class="glance-table"><thead><tr>${d.head.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>
    ${d.rows.map(r=>`<tr>${r.map(v=>`<td>${escapeHtml(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`}</div>`;
}
function approvalList(){
  return `<h2>Konu onayı</h2>${[...topics].sort((a,b)=>Number(b.approval==='pending')-Number(a.approval==='pending')).map(t=>`<details class="card candidate"><summary><b>${escapeHtml(t.title)}</b><span>${escapeHtml(getCompany(t.companyId).name)}</span><small>${topicLabel(t)}</small></summary>
    <p class="proposal">${escapeHtml(t.summary)}</p><p>${escapeHtml([t.category,t.teamSize,...t.departments,...t.requiredSkills].join(' · '))}</p>
    <p class="proposal">${escapeHtml(t.supports.join(' · '))}</p>
    ${t.approval==='pending'?`<input id="reason-${t.id}" class="form-input" placeholder="Ret gerekçesi"><div class="actions"><button class="btn btn-emerald" onclick="decideTopic('${t.id}',true)">Onayla ve yayımla</button><button class="btn btn-outline-rose" onclick="decideTopic('${t.id}',false)">Reddet</button></div>`:escapeHtml(t.decision||'')}</details>`).join('')}`;
}
