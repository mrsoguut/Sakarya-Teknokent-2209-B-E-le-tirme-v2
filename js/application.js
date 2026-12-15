let modalTopicId, modalStudents=[], editingId;
function editing() { return applications.find(a=>a.id===editingId); }
function limits(topic) {
  const [lo,hi] = topic.teamSize.match(/\d+/g).map(Number);
  return [lo,Math.min(hi || lo,5)];
}
function closeApplyModal(){
  byId('applyModal').classList.remove('open');
  byId('applyModalBody').innerHTML='';
  modalStudents=[];
  modalTopicId=editingId=null;
}
function openApplyModal(topicId,id=null){
  closeApplyModal();
  const topic=getTopic(topicId);
  if(auth.role!=='academic' || !topic) return;
  editingId=id;
  const app=editing();
  if (id && (app?.status!=='revision'||app.academicId!==auth.userId||app.topicId!==topicId)) return;
  if(!id && topic.isClosed) return notify('Konu yeni taleplere kapalı.',true);
  modalTopicId=topicId;
  modalStudents=app ? app.students.map(st=>({...st})) :
    Array.from({length:limits(topic)[0]},(_,i)=>({fullName:'',dept:'',grade:'4. Sınıf',phone:'',email:'',isLead:i===0}));
  renderApplyModalContent();
  byId('applyModal').classList.add('open');
  byId('applyGroupName').focus();
}
  function syncModalStudentInputs() {
    modalStudents = modalStudents.map((st, idx) => ({
      fullName: document.getElementById(`ms-name-${idx}`)?.value ?? st.fullName,
      dept: document.getElementById(`ms-dept-${idx}`)?.value ?? st.dept,
      grade: document.getElementById(`ms-grade-${idx}`)?.value ?? st.grade,
      email: document.getElementById(`ms-email-${idx}`)?.value ?? st.email,
      phone: document.getElementById(`ms-phone-${idx}`)?.value ?? st.phone,
      isLead: st.isLead
    }));
  }

  function addModalStudentRow() {
    syncModalStudentInputs();
    if (modalStudents.length>=limits(getTopic(modalTopicId))[1]) return notify('Ekip üst sınırına ulaşıldı.',true);
    modalStudents.push({ fullName: '', dept: '', grade: '4. Sınıf', email: '', phone: '', isLead: false });
    renderApplyModalContent();
  }

  function removeModalStudentRow(idx) {
    syncModalStudentInputs();
    if (modalStudents.length <= 1) return;
    const removedWasLead = modalStudents[idx].isLead;
    modalStudents.splice(idx, 1);
    if (removedWasLead && modalStudents.length > 0) {
      modalStudents[0].isLead = true;
    }
    renderApplyModalContent();
  }

  function setModalStudentLead(idx) {
    syncModalStudentInputs();
    modalStudents = modalStudents.map((st, i) => ({ ...st, isLead: i === idx }));
    renderApplyModalContent();
  }

  function renderApplyModalContent() {
    const topic = getTopic(modalTopicId);
    const comp = getCompany(topic.companyId);
    const ac = getAcademic(auth.userId);
    const myExistingCount = applications.filter(a => a.topicId === topic.id && a.academicId === ac.id).length;

    const currentGroupName = document.getElementById('applyGroupName')?.value ?? editing()?.groupName ?? `Proje Grubu #${myExistingCount + 1}`;
    const currentProposal = document.getElementById('applyProposalNote')?.value ?? editing()?.projectProposalNote ?? '';
    const currentInitialNote = document.getElementById('applyInitialAcadNote')?.value || '';

    document.getElementById('applyModalBody').innerHTML = `
      <div style="background:var(--surface-alt); border:1px solid var(--border); border-radius:9px; padding:12px; margin:12px 0 16px; font-size:13px;">
        <strong>${escapeHtml(comp.name)}</strong> — ${escapeHtml(topic.title)}
      </div>

      <form onsubmit="submitAcademicApplication(event)">
        <div class="form-group">
          <label class="form-label">Proje Grubu Adı *</label>
          <input type="text" id="applyGroupName" class="form-input" value="${escapeHtml(currentGroupName)}" required />
        </div>

        <div class="form-group">
          <div class="form-label">
            <span>Ekip · ${escapeHtml(topic.teamSize)}</span>
            <button type="button" class="btn btn-navy btn-sm" onclick="addModalStudentRow()">+ Öğrenci Ekle</button>
          </div>

          ${modalStudents.map((st, idx) => `
            <div class="dynamic-student-box ${st.isLead ? 'lead-selected' : ''}">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:10px; flex-wrap:wrap;">
                <label class="checkbox-inline" style="color:var(--navy);">
                  <input type="radio" name="projectLeadRadio" ${st.isLead ? 'checked' : ''} onchange="setModalStudentLead(${idx})" required />
                  <span>${st.isLead ? '★ Proje Yürütücüsü Seçildi' : 'Proje Yürütücüsü Yap'}</span>
                </label>
                ${modalStudents.length > 1 ? `<button type="button" class="btn btn-outline-rose btn-sm" onclick="removeModalStudentRow(${idx})">Öğrenciyi Çıkar</button>` : ''}
              </div>

              <div class="form-grid-3" style="margin-bottom:8px;">
                <input type="text" id="ms-name-${idx}" class="form-input" value="${escapeHtml(st.fullName)}" placeholder="Ad Soyad *" required />
                <input type="text" id="ms-dept-${idx}" class="form-input" value="${escapeHtml(st.dept)}" placeholder="Bölüm (Örn: İnşaat Müh.) *" required />
                <select id="ms-grade-${idx}" class="form-select" required>
                  <option value="1. Sınıf" ${st.grade === '1. Sınıf' ? 'selected' : ''}>1. Sınıf</option>
                  <option value="2. Sınıf" ${st.grade === '2. Sınıf' ? 'selected' : ''}>2. Sınıf</option>
                  <option value="3. Sınıf" ${st.grade === '3. Sınıf' ? 'selected' : ''}>3. Sınıf</option>
                  <option value="4. Sınıf" ${st.grade === '4. Sınıf' ? 'selected' : ''}>4. Sınıf</option>
                </select>
              </div>

              <div class="form-grid-2">
                <input type="email" id="ms-email-${idx}" class="form-input" value="${escapeHtml(st.email)}" placeholder="E-posta (ornek@ogr.sakarya.edu.tr) *" required />
                <input type="tel" id="ms-phone-${idx}" class="form-input" value="${escapeHtml(st.phone)}" placeholder="Telefon (05XX XXX XX XX) *" required />
              </div>
            </div>
          `).join('')}
        </div>

        <div class="form-group">
          <label class="form-label">Proje Yöntemi ve Çözüm Özeti *</label>
          <textarea id="applyProposalNote" class="form-textarea" rows="2" placeholder="Ekibin çözüm yaklaşımını kısaca yazın..." required>${escapeHtml(currentProposal)}</textarea>
        </div>

        <div class="form-group">
          <label class="form-label">Ek Not (İsteğe Bağlı)</label>
          <input type="text" id="applyInitialAcadNote" class="form-input" value="${escapeHtml(currentInitialNote)}" placeholder="Teknokent veya firmaya iletmek istediğiniz not..." />
        </div>

        <div style="display:flex; justify-content:flex-end; gap:10px; margin-top:16px;">
          <button type="button" class="btn btn-outline" onclick="closeApplyModal()">Vazgeç</button>
          <button type="submit" class="btn btn-emerald">${editingId?'Yeniden gönder':'Talebi gönder'}</button>
        </div>
      </form>
    `;
  }

function teamError(team,topic) {
  const [lo,hi]=limits(topic);
  if(team.length<lo || team.length>hi) return 'Ekip büyüklüğü konuya uymuyor. Hedef grup: '+topic.teamSize;
  if(team.filter(s=>s.isLead).length!==1) return 'Bir yürütücü seçin.';
  const emails=new Set();
  for(const s of team) {
    if(!s.fullName || !s.dept || !s.grade) return 'Öğrenci bilgilerini tamamlayın.';
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.email)) return 'E-posta adresini kontrol edin.';
    if(emails.has(s.email.toLowerCase())) return 'Aynı e-posta ekipte iki kez kullanılamaz.';
    emails.add(s.email.toLowerCase());
    if(!/^(?:(?:\+?90|0)?5\d{9}|\+[1-9]\d{7,14})$/.test(s.phone.replace(/[\s()\-]/g,''))) return 'Telefonu kontrol edin. Örnek: 0532 123 45 67';
  }
  return '';
}
function submitAcademicApplication(e){
  e.preventDefault();
  const topic=getTopic(modalTopicId), old=editing();
  if(!topic || auth.role!=='academic' || (!editingId && topic.isClosed)) return;
  if(editingId && (old?.status!=='revision'||old.academicId!==auth.userId||old.topicId!==topic.id)) return;
  syncModalStudentInputs();
  const students=modalStudents.map(s=>Object.fromEntries(Object.entries(s).map(([k,v])=>[k,typeof v==='string'?v.trim():v])));
  const error=teamError(students,topic);
  if(error) return notify(error,true);
  const groupName=byId('applyGroupName').value.trim(), projectProposalNote=byId('applyProposalNote').value.trim();
  if(!groupName||!projectProposalNote) return notify('Grup adı ve yöntem özeti gereklidir.',true);
  const note=byId('applyInitialAcadNote').value.trim();
  const app=old || {id:'app-'+Date.now(),topicId:topic.id,academicId:auth.userId,academicNotes:[],companyNote:'',createdAt:new Date().toISOString()};
  if(old) {
    app.versions=(app.versions||[]).concat([{groupName:old.groupName,students:old.students,proposal:old.projectProposalNote,date:old.submittedAt}]);
  }
  if(note) app.academicNotes.push({id:'an-'+Date.now(),text:note,createdAt:formatNowTr()});
  Object.assign(app,{groupName,students,projectProposalNote,submittedAt:formatNowTr(),adminNote:'',adminReviewedAt:''});
  transition(app,'pending_admin',old?'Düzenlendi ve yeniden gönderildi':'Talep oluşturuldu');
  if(!old) applications.unshift(app);
  if(!saveState()) return;
  closeApplyModal();
  setTab('acad-apps');
  notify('Talep Teknokent incelemesine gönderildi.');
}
