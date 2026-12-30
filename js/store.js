// Tarayıcıya özgü demo deposu. Önceki sürümün anahtarı korunur.
let companies=[],academics=[],topics=[],applications=[],auth;
let activeTab,adminAppFilter='pending_admin',compSelectedTopicId=null;
const home={admin:'dashboard',academic:'acad-topics',company:'comp-topics',student:'student-topics'};
const byId=id=>document.getElementById(id);
const getCompany=id=>companies.find(c=>c.id===id);
const getAcademic=id=>academics.find(a=>a.id===id);
const getTopic=id=>topics.find(t=>t.id===id);
let timer, lastSaved, snapshot, blocked=false;
function notify(text,error=false){
  clearTimeout(timer);
  const box=byId('notice');
  box.textContent=text;
  box.hidden=false;
  box.className=error?'error':'';
  timer=setTimeout(()=>box.hidden=true,error?6500:3200);
}
function defaults(){
  return JSON.parse(JSON.stringify({companies:DEFAULT_COMPANIES,academics:DEFAULT_ACADEMICS,
    topics:DEFAULT_TOPICS,applications:DEFAULT_APPLICATIONS,auth:{role:'admin',userId:null}}));
}
function install(data){
  ({companies,academics,topics,applications,auth}=data);
  for (const list of [companies,academics,topics,applications]) {
    if(!Array.isArray(list)||list.some(x=>!/^[-\w]+$/.test(x.id))) throw Error('Kayıt biçimi');
  }
  if(topics.some(t=>!getCompany(t.companyId))||applications.some(a=>!getTopic(a.topicId)||!getAcademic(a.academicId))) throw Error('Eksik bağlantı');
  for (const a of applications) {
    if(a.status==='rejected_by_admin' && a.adminNote==='Teknokent ön incelemesi tamamlandı, firmaya iletildi.')
      a.adminNote='Önceki sürümde kaydedilen ret gerekçesi doğrulanamadı.';
  }
  for(const t of topics){
    if(matched(t.id)){
      t.isClosed=true;
      for(const a of applications.filter(a=>a.topicId===t.id && active(a)&&a.status!=='matched_by_company')){
        a.status='archived'; a.companyNote='Konu önceki sürümde eşleşti.';
      }
    }
  }
  if(!auth || !Object.prototype.hasOwnProperty.call(home,auth.role) || (auth.role==='company'&&!getCompany(auth.userId)) ||
      (auth.role==='academic'&&!getAcademic(auth.userId))) auth={role:'student',userId:null};
  activeTab=home[auth.role];
  compSelectedTopicId=null;
}
function loadState(){
  try{
    lastSaved=localStorage.getItem(STORAGE_KEY);
    install(lastSaved===null?defaults():JSON.parse(lastSaved));
  }catch(e){
    blocked=true;
    install(defaults());
    notify('Yerel kayıt okunamadı. Eski veri korunuyor, kayıt işlemi kapalı.',true);
  }
  snapshot=JSON.stringify({companies,academics,topics,applications,auth});
}
function saveState(){
  try {
    if(blocked || localStorage.getItem(STORAGE_KEY)!==lastSaved) throw Error('Depo değişti');
    const data=JSON.stringify({companies,academics,topics,applications,auth});
    localStorage.setItem(STORAGE_KEY,data);
    snapshot=lastSaved=data;
    return true;
  }catch(e){
    install(JSON.parse(snapshot));
    renderApp();
    notify('Kaydedilemedi. Sayfayı yenileyin ve tarayıcı depolama alanını kontrol edin.',true);
    return false;
  }
}
function resetAllData(){
  if(!confirm('Bu tarayıcıdaki tüm demo değişiklikleri silinsin mi?')) return;
  try{localStorage.removeItem(STORAGE_KEY);}catch(e){return notify('Sıfırlama başarısız.',true);}
  if(typeof indexedDB!=='undefined')fileStore('clear').catch(()=>notify('Belge deposu temizlenemedi.',true));
  reportFilter={};reportView="topics";
  blocked=false;adminAppFilter='pending_admin';loadState();renderApp();notify('Demo sıfırlandı.');
}
function transition(app,status,note){
  app.status=status;
  onDecision(app,status,note);
  app.history=(app.history||[]).concat([{status,note,at:new Date().toISOString()}]);
}
function historyPanel(app){
  if(!app.history?.length) return '';
  return `<details class="history" data-nav-key="history-${app.id}"><summary>İşlem geçmişi (${app.history.length})</summary>
    ${app.history.map(h=>`<p>${new Date(h.at).toLocaleString('tr-TR')} · <b>${getAppStatusInfo(h.status).text}</b> · ${escapeHtml(h.note)}</p>`).join('')}
    ${(app.versions||[]).map(v=>`<p>Önceki sürüm · ${escapeHtml(v.date)} · ${escapeHtml(v.groupName)}<br>${escapeHtml(v.proposal)}</p>`).join('')}
  </details>`;
}
