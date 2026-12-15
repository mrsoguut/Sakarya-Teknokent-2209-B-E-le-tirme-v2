// YARDIMCI FONKSİYONLAR
  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatNowTr() {
    const d = new Date();
    return d.toLocaleDateString('tr-TR') + ' ' + d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
  }

  function getAppStatusInfo(status) {
    if(status==='archived')return {text:'Diğer grup seçildi',cls:'pill-navy'};
    if(status==='company_rejected')return {text:'Firma reddetti',cls:'pill-rose'};
    if (status === 'pending_admin') return { text: 'Teknokent Ön Onayı Bekliyor', cls: 'pill-amber' };
    if (status === 'approved_for_company') return { text: 'Firmaya İletildi', cls: 'pill-blue' };
    if (status === 'matched_by_company') return { text: '✓ Eşleşti', cls: 'pill-green' };
    if (status === 'rejected_by_admin') return { text: 'Reddedildi', cls: 'pill-rose' };
    if (status === 'revision') return {text:'Revizyon istendi',cls:'pill-amber'};
    return { text: 'Bilinmeyen durum', cls: 'pill-navy' };
  }

  function getLeadStudent(students) {
    return (students || []).find(s => s.isLead) || (students || [])[0] || null;
  }
  // ROL DEĞİŞTİRME
  function switchRole(role, userId = null, targetTab = null) {
    if (!home[role]) return;
    if (role === 'academic' && !getAcademic(userId)) return;
    if (role === 'company' && !getCompany(userId)) return;
    closeApplyModal();
    adminAppFilter = 'pending_admin';
    auth = { role, userId };
    if (role === 'admin') {
      activeTab = targetTab || 'dashboard';
    } else if (role === 'academic') {
      const ac = getAcademic(userId);
      auth.userId = ac.id;
      activeTab = targetTab || 'acad-topics';
    } else if (role === 'company') {
      const comp = getCompany(userId);
      auth.userId = comp.id;
      const myTopics = topics.filter(t => t.companyId === comp.id);
      if (!myTopics.some(t => t.id === compSelectedTopicId)) {
        compSelectedTopicId = myTopics[0]?.id || null;
      }
      activeTab = targetTab || 'comp-topics';
    } else if (role === 'student') {
      activeTab = 'student-topics';
    }
    if (!saveState()) return;
    closeAuthModal();
    renderApp();
  }

  function setTab(tab) {
    activeTab = tab;
    renderApp();
  }

  // ÜST BAR VE NAVİGASYON
  function renderHeaderAndNav() {
    const userDisp = document.getElementById('activeUserDisplay');
    const nav = document.getElementById('dynamicNavBar');
    const pendingCount = applications.filter(a => a.status === 'pending_admin').length;

    if (auth.role === 'admin') {
      userDisp.innerHTML = `<span class="role-tag role-admin">Teknokent Yönetici</span><strong>Sakarya Teknokent</strong>`;
      nav.innerHTML = `
        ${[['dashboard','Genel bakış'],['admin-approvals','Başvurular ('+pendingCount+')'],['admin-topics','Konu onayı ('+topics.filter(t=>t.approval==='pending').length+')'],['admin-companies','Firmalar'],['academics','Akademisyenler'],['mail','E-posta']].map(([id,label])=>`<button class="tab-btn ${activeTab===id?'active':''}" onclick="setTab('${id}')">${label}</button>`).join('')}
      `;
    } else if (auth.role === 'academic') {
      const ac = getAcademic(auth.userId);
      const myAppsCount = applications.filter(a => a.academicId === ac.id).length;
      userDisp.innerHTML = `<span class="role-tag role-academic">Akademisyen</span><strong>${escapeHtml(ac.name)}</strong>`;
      nav.innerHTML = `
        <button class="tab-btn ${activeTab === 'acad-topics' ? 'active' : ''}" onclick="setTab('acad-topics')">Başvuruya Açık Konular (${topics.filter(openTopic).length})</button>
        <button class="tab-btn ${activeTab === 'acad-apps' ? 'active' : ''}" onclick="setTab('acad-apps')">Başvurularım (${quota(auth.userId)}/5)</button>
      `;
    } else if (auth.role === 'company') {
      const comp = getCompany(auth.userId);
      const myTopics = topics.filter(t => t.companyId === comp.id);
      userDisp.innerHTML = `<span class="role-tag role-company">Firma</span><strong>${escapeHtml(comp.name)}</strong>`;
      nav.innerHTML = `
        <button class="tab-btn ${activeTab === 'comp-topics' ? 'active' : ''}" onclick="setTab('comp-topics')">2209-B Konularım & Başvurular (${myTopics.length})</button>
        <button class="tab-btn tab-highlight ${activeTab === 'comp-new-topic' ? 'active' : ''}" onclick="setTab('comp-new-topic')">+ Yeni konu</button>
      `;
    } else if (auth.role === 'student') {
      userDisp.innerHTML = `<span class="role-tag role-student">Öğrenci</span><strong>SAÜ Öğrenci Görünümü</strong>`;
      nav.innerHTML = `
        <button class="tab-btn active" onclick="setTab('student-topics')">Başvuruya Açık 2209-B Konuları (${topics.filter(openTopic).length})</button>
      `;
    }
  }

  // =========================================================================
  function openAuthModal() {
    const body = document.getElementById('authModalBody');
    body.innerHTML = `
      <div class="role-login-card ${auth.role === 'admin' ? 'active-role-card' : ''}">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
          <div>
            <span class="pill pill-blue">Ön Onay Makamı</span>
            <h4 style="font-size:15px; color:var(--navy); margin-top:4px;">Teknokent Yönetici Paneli</h4>
          </div>
          <button class="btn btn-navy" onclick="switchRole('admin')">Yönetici Girişi</button>
        </div>
      </div>

      <div class="role-login-card ${auth.role === 'academic' ? 'active-role-card' : ''}">
        <span class="pill pill-green">Akademik Danışman</span>
        <h4 style="font-size:15px; color:var(--navy); margin:4px 0 8px;">Akademisyen Paneli</h4>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <select id="authAcadSelect" class="form-select" style="flex:1; min-width:200px;">
            ${academics.map(a => `<option value="${a.id}" ${auth.role === 'academic' && auth.userId === a.id ? 'selected' : ''}>${escapeHtml(a.name)} (${escapeHtml(a.department)})</option>`).join('')}
          </select>
          <button class="btn btn-emerald" onclick="switchRole('academic', document.getElementById('authAcadSelect').value)">Giriş Yap</button>
        </div>
      </div>

      <div class="role-login-card ${auth.role === 'company' ? 'active-role-card' : ''}">
        <span class="pill pill-amber">Teknokent Firması</span>
        <h4 style="font-size:15px; color:var(--navy); margin:4px 0 8px;">Firma Paneli</h4>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <select id="authCompSelect" class="form-select" style="flex:1; min-width:200px;">
            ${companies.map(c => `<option value="${c.id}" ${auth.role === 'company' && auth.userId === c.id ? 'selected' : ''}>${escapeHtml(c.name)}</option>`).join('')}
          </select>
          <button class="btn btn-amber" onclick="switchRole('company', document.getElementById('authCompSelect').value)">Giriş Yap</button>
        </div>
      </div>

      <div class="role-login-card ${auth.role === 'student' ? 'active-role-card' : ''}">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
          <div>
            <span class="pill pill-purple">SAÜ Öğrenci</span>
            <h4 style="font-size:15px; color:var(--navy); margin-top:4px;">Öğrenci Paneli (Açık Konular)</h4>
          </div>
          <button class="btn btn-purple" onclick="switchRole('student')">Öğrenci Girişi</button>
        </div>
      </div>
    `;
    document.getElementById('authModal').classList.add('open');
  }

  function closeAuthModal() {
    document.getElementById('authModal').classList.remove('open');
  }
