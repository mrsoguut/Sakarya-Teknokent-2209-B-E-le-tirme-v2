const active = a=>['pending_admin','revision','approved_for_company','matched_by_company'].includes(a.status);
const matched = id=>applications.some(a=>a.topicId===id && a.status==='matched_by_company');
const openTopic = t=>!t.isClosed && (!t.approval||t.approval==='approved') && !matched(t.id);
const quota = id=>new Set(applications.filter(a=>active(a)&&a.academicId===id).map(a=>a.topicId)).size;
function eligibility(topicId,academicId,students=[],except=null){
  const existing=applications.filter(a=>a.id!==except && active(a));
  const mine=existing.filter(a=>a.academicId===academicId);
  if(!except && mine.some(a=>a.topicId===topicId)) return 'Bu konuda aktif bir talebiniz var.';
  if(!except && quota(academicId)>=5) return 'Beş aktif konu sınırına ulaştınız.';
  const used=new Set(existing.flatMap(a=>a.students.map(s=>s.email.trim().toLowerCase())));
  const duplicate=students.find(s=>used.has(s.email.trim().toLowerCase()));
  return duplicate ? duplicate.fullName+' için başka bir aktif başvuru var.' : '';
}
function topicLabel(t){
  return matched(t.id)?'Eşleşti':t.approval==='pending'?'Ön onayda':t.approval==='rejected'?'Reddedildi':t.isClosed?'Kapalı':'Açık';
}
function decideTopic(id,ok){
  const t=getTopic(id);
  if(auth.role!=='admin'||t?.approval!=='pending') return;
  const note=ok?'Konu başvuruya açıldı.':byId('reason-'+id).value.trim();
  if(!note) return notify('Ret gerekçesi gerekli.',true);
  Object.assign(t,{approval:ok?'approved':'rejected',decision:note,isClosed:!ok,reviewedAt:new Date().toISOString()});
  queueMail(t,t.contactEmail,ok?'Konu onaylandı':'Konu reddedildi',note);
  if(saveState()){renderApp();notify(note);}
}
function companyDecision(id,ok){
  const a=applications.find(x=>x.id===id), t=a&&getTopic(a.topicId);
  if(auth.role!=='company'||t?.companyId!==auth.userId||a?.status!=='approved_for_company'||matched(t.id))return;
  const note=byId('comp-note-'+id).value.trim();
  if(!ok&&!note) return notify('Ret gerekçesi gerekli.',true);
  const conflicts=applications.filter(x=>x.topicId===t.id&&x.id!==id&&active(x));
  if(!confirm(ok?a.groupName+' ile eşleşilsin mi? Konu kapanacak. Diğer '+conflicts.length+' talep arşivlenecek.':'Bu talep reddedilsin mi?'))return;
  a.companyNote=note||(ok?'Eşleşme onaylandı.':'');
  if(ok){
    a.matchedAt=new Date().toISOString();
    t.isClosed=true;
    for(const x of conflicts){
      x.companyNote='Konu başka bir grupla eşleşti. Yeni bir başvuru yapabilirsiniz.';
      transition(x,'archived',x.companyNote);
    }
  }
  transition(a,ok?'matched_by_company':'company_rejected',a.companyNote);
  if(saveState()){renderApp();notify(ok?'Eşleşme kaydedildi.':'Başvuru reddedildi.');}
}
function queueMail(t,to,subject,note){
  (t.outbox ||= []).unshift({id:crypto.randomUUID(),to:to||'',subject:'2209-B · '+subject,body:t.title+'\n\n'+note,at:new Date().toISOString()});
}
function onDecision(a,status,note){
  if(status==='pending_admin')return;
  const t=getTopic(a.topicId), title=getAppStatusInfo(status).text;
  queueMail(t,a.email||getAcademic(a.academicId).email,title,a.groupName+' · '+note);
  if(status==='approved_for_company'||status==='matched_by_company')
    queueMail(t,t.contactEmail,status==='matched_by_company'?'Eşleşme kaydedildi':'Yeni başvuru',a.groupName);
}
function mailPanel(){
  const rows=topics.flatMap(t=>t.outbox||[]).sort((a,b)=>b.at.localeCompare(a.at));
  return `<h2>Bildirimler · ${rows.length}</h2><p class="proposal">Demo ön izlemesi · E-postalar gönderilmez.</p>
  ${rows.map(r=>`<details class="card"><summary>${escapeHtml(r.subject)} · ${escapeHtml(r.to||'Firma adresi eksik')}</summary><small>${new Date(r.at).toLocaleString('tr-TR')}</small><p style="white-space:pre-line">${escapeHtml(r.body)}</p></details>`).join('')}`;
}
function evidence(a){
  return `<p class="proposal">${escapeHtml(a.email||getAcademic(a.academicId).email)} · ${escapeHtml(a.phone||'Telefon belirtilmemiş')}</p>
    ${a.file?`<button class="btn btn-outline btn-sm" onclick="getDocumentFile('${a.id}')">Belgeyi indir · ${escapeHtml(a.file.name)}</button>`:''}`;
}
function companyList(t,rows){
  return `<section class="card"><div class="headline"><span class="pill pill-blue">${topicLabel(t)}</span>
    ${!matched(t.id)&&(!t.approval||t.approval==='approved')?`<button class="btn btn-outline btn-sm" onclick="companyToggleTopicClosed('${t.id}')">${t.isClosed?'Başvuruya aç':'Başvuruya kapat'}</button>`:''}</div>
    <h3>${escapeHtml(t.title)}</h3>
    ${t.approval==='rejected'?`<p>${escapeHtml(t.decision)}</p>`:''}
    <details class="history"><summary>Konu ve destekler</summary><p>${escapeHtml(t.summary)}</p><p>${escapeHtml(t.supports.join(' · '))}</p></details>
    <h3>${matched(t.id)?'Eşleşen grup':'Başvurular · '+rows.length}</h3>
    ${rows.map(a=>`<details class="candidate"><summary><b>${escapeHtml(a.groupName)}</b><span>${escapeHtml(getAcademic(a.academicId).name)}</span><small>${a.students.length} öğrenci</small></summary>
      ${evidence(a)}<p class="proposal">${escapeHtml(a.projectProposalNote)}</p>
      ${a.students.map(s=>`<p class="student-card-row">${s.isLead?'★ ':''}${escapeHtml([s.fullName,s.dept,s.grade,s.email,s.phone].join(' · '))}</p>`).join('')}
      ${a.academicNotes.map(n=>`<p class="proposal">${escapeHtml(n.text)}</p>`).join('')}
      ${a.status==='matched_by_company'?`<p>${escapeHtml(a.companyNote)}</p>`:`<input class="form-input" id="comp-note-${a.id}" placeholder="Karar notu · ret için zorunlu">
      <div class="actions"><button class="btn btn-emerald" onclick="companyDecision('${a.id}',true)">Bu grupla eşleş</button><button class="btn btn-outline-rose" onclick="companyDecision('${a.id}',false)">Reddet</button></div>`}
    </details>`).join('')}</section>`;
}
