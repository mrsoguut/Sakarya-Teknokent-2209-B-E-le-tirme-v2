// Öğrenci ve danışman aynı arama kurallarını kullanır.
function normalizeText(text){
  return String(text).toLocaleLowerCase('tr-TR').normalize('NFD')
    .replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i').trim();
}
function findTopics(query='',dept='',skill='',support=''){
  const terms=normalizeText(query).split(/\s+/);
  return topics.filter(t=>{
    if(!openTopic(t) || (dept&&!t.departments.includes(dept)) ||
       (skill&&!t.requiredSkills.includes(skill)) || (support&&!t.supports.includes(support))) return false;
    const data=normalizeText([getCompany(t.companyId).name,t.title,t.category,t.summary,
      ...t.departments,...t.requiredSkills,...t.supports].join(' '));
    return terms.every(word=>data.includes(word));
  });
}
function catalog(){
  function select(field,label){
    const options=[...new Set(topics.filter(openTopic).flatMap(t=>t[field]))].sort((a,b)=>a.localeCompare(b,'tr'));
    return `<select class="form-select" name="${field}" aria-label="${label}"><option value="">${label}</option>
    ${options.map(x=>`<option>${escapeHtml(x)}</option>`).join('')}</select>`;
  }
  return `<h2>Açık konular</h2>
    <form class="finder" onsubmit="return false" oninput="filterCatalog(this)">
      <input type="search" name="term" class="form-input" aria-label="Konu ara" placeholder="Konu, firma veya beceri ara">
      ${select('departments','Tüm bölümler')}${select('requiredSkills','Tüm beceriler')}${select('supports','Tüm destekler')}
      <button type="button" class="btn btn-outline" onclick="this.form.reset();filterCatalog(this.form);stNav.save()">Temizle</button>
    </form>
    <div id="results">${cards(findTopics())}</div>`;
}
function filterCatalog(form){
  const f=form.elements;
  byId('results').innerHTML=cards(findTopics(f.term.value,f.departments.value,f.requiredSkills.value,f.supports.value));
}
function cards(list){
  return `<p aria-live="polite" class="count">${list.length?list.length+' konu':'Sonuç bulunamadı. Filtreleri temizleyip tekrar deneyin.'}</p>
  <div class="grid-cards">${list.map(t=>{
    const count=applications.filter(a=>a.topicId===t.id && a.academicId===auth.userId && active(a)).length;
    return `<article class="entity-card">
      <div>
        <div class="headline"><span class="pill pill-navy">${escapeHtml(getCompany(t.companyId).name)}</span>
          <span class="pill pill-blue">${escapeHtml(t.teamSize)}</span></div>
        <h3>${escapeHtml(t.title)}</h3>
        <p class="proposal">${escapeHtml(t.summary)}</p>
        <div class="tag-list">${t.departments.map(d=>`<span class="tag-item">${escapeHtml(d)}</span>`).join('')}
        ${t.requiredSkills.map(x=>`<span class="tag-item skill">${escapeHtml(x)}</span>`).join('')}</div>
        <details class="history" data-nav-key="support-${t.id}"><summary>Firma destekleri (${t.supports.length})</summary>
        ${t.supports.map(sp=>`<p>✓ ${escapeHtml(sp)}</p>`).join('')}</details>
      </div>
      ${auth.role==='academic'?`<button class="btn btn-emerald" ${count||quota(auth.userId)>=5?"disabled":""} onclick="openApplyModal('${t.id}')">${count?'Aktif başvuru var':quota(auth.userId)>=5?'Başvuru sınırı dolu':'Ekip oluştur ve başvur'}</button>`:
      `<button class="btn btn-navy" onclick="studentCopyTopicInfo('${t.id}')">Danışman için bilgileri kopyala</button>`}
    </article>`;
  }).join('')}</div>`;
}
function renderStudentViews(){byId('dynamicMain').innerHTML=catalog();}
async function studentCopyTopicInfo(id){
  const t=getTopic(id);
  if(!t||!openTopic(t))return;
  const text=['2209-B Eşleşme Talebi',getCompany(t.companyId).name,t.title,t.summary,
    'Destekler: '+t.supports.join(', '),'Ad soyad:','Bölüm ve sınıf:','E-posta:','Telefon:','Proje yürütücüsü:'].join('\n');
  try{await navigator.clipboard.writeText(text);notify('Konu bilgileri kopyalandı.');}
  catch(e){window.prompt('Otomatik kopyalama yapılamadı. Metni elle kopyalayın.',text);}
}
