function renderAdminViews() {
    const main = document.getElementById('dynamicMain');

    if (activeTab === 'admin-approvals') {
      const pendingCount = applications.filter(a => a.status === 'pending_admin').length;
      const approvedCount = applications.filter(a => a.status === 'approved_for_company').length;
      const matchedCount = applications.filter(a => a.status === 'matched_by_company').length;

      const filteredApps = adminAppFilter === 'all'
        ? applications
        : applications.filter(a => a.status === adminAppFilter);

      main.innerHTML = `
        <div class="grid-4">
          <div class="kpi">
            <div class="kpi-label">Ön Onay Bekleyen</div>
            <div class="kpi-value" style="color:var(--amber);">${pendingCount} Başvuru</div>
          </div>
          <div class="kpi">
            <div class="kpi-label">Firmaya İletilen</div>
            <div class="kpi-value" style="color:var(--primary);">${approvedCount} Başvuru</div>
          </div>
          <div class="kpi">
            <div class="kpi-label">Eşleşen Proje</div>
            <div class="kpi-value" style="color:var(--emerald);">${matchedCount} Grup</div>
          </div>
          <div class="kpi">
            <div class="kpi-label">Toplam Konu</div>
            <div class="kpi-value">${topics.length} Konu</div>
          </div>
        </div>

        <div class="toolbar">
          <div class="filter-bar">
            <button class="filter-chip ${adminAppFilter === 'pending_admin' ? 'active' : ''}" onclick="adminAppFilter='pending_admin'; renderAdminViews();">Onay Bekleyenler (${pendingCount})</button>
            <button class="filter-chip ${adminAppFilter === 'approved_for_company' ? 'active' : ''}" onclick="adminAppFilter='approved_for_company'; renderAdminViews();">Firmaya İletilenler (${approvedCount})</button>
            <button class="filter-chip ${adminAppFilter === 'matched_by_company' ? 'active' : ''}" onclick="adminAppFilter='matched_by_company'; renderAdminViews();">Eşleşenler (${matchedCount})</button>

            ${['revision','rejected_by_admin'].map(st => `<button class="filter-chip ${adminAppFilter===st?'active':''}" onclick="adminAppFilter='${st}';renderAdminViews()">${getAppStatusInfo(st).text} (${applications.filter(a=>a.status===st).length})</button>`).join('')}
            <button class="filter-chip ${adminAppFilter === 'all' ? 'active' : ''}" onclick="adminAppFilter='all'; renderAdminViews();">Tümü (${applications.length})</button>
          </div>
          <button class="btn btn-outline btn-sm" onclick="resetAllData()">Demo Verilerini Sıfırla</button>
        </div>

        ${filteredApps.length ? `<input class="form-input queue" type="search" oninput="searchQueue(this.value)" aria-label="Başvuru ara" placeholder="Firma, konu, akademisyen, grup veya öğrenci ara">
        <p id="emptyQueue" role="status" hidden>Bu aramayla eşleşen başvuru yok.</p>`:''}
        ${filteredApps.length === 0
          ? `<div class="card"><p style="color:var(--muted); font-size:14px;">Bu filtrede başvuru bulunmuyor.</p></div>`
          : filteredApps.map(app => {
              const topic = getTopic(app.topicId);
              const comp = getCompany(topic.companyId);
              const acad = getAcademic(app.academicId);
              const stInfo = getAppStatusInfo(app.status);
              const cardCls = ['pending_admin','revision'].includes(app.status) ? 'pending' : (app.status === 'matched_by_company' ? 'matched' : (app.status === 'rejected_by_admin' ? 'rejected' : 'approved'));

              return `

                <details data-request="${app.id}" class="app-review-card ${cardCls}">
                  <summary>
                    <span class="headline"><b>${escapeHtml(comp.name)}</b><span class="pill ${stInfo.cls}">${stInfo.text}</span></span>
                    <strong>${escapeHtml(topic.title)}</strong>
                    <small>${escapeHtml(acad.name)} · ${escapeHtml(app.groupName)} · ${app.students.length} öğrenci · ${escapeHtml(app.submittedAt)}</small>
                  </summary>
                  ${historyPanel(app)}
                  <div class="two-col" style="gap:16px;">
                    <div>
                      <div style="font-size:12px; font-weight:700; color:var(--navy); margin-bottom:4px;">Proje Ekibi (${app.students.length} Öğrenci)</div>
                      ${app.students.map(st => `
                        <div class="student-card-row ${st.isLead ? 'is-lead' : ''}">
                          <div>
                            <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                              <strong>${escapeHtml(st.fullName)}</strong>
                              ${st.isLead ? `<span class="pill pill-amber">★ Proje Yürütücüsü</span>` : ''}
                            </div>
                            <div style="font-size:12px; color:var(--muted); margin-top:2px;">
                              ${escapeHtml(st.dept)} • ${escapeHtml(st.grade)}
                            </div>
                            <div style="font-size:11.5px; color:var(--text); margin-top:2px;">
                              ${escapeHtml(st.email)} • ${escapeHtml(st.phone)}
                            </div>
                          </div>
                        </div>
                      `).join('')}
                    </div>

                    <div>
                      <div style="font-size:12px; font-weight:700; color:var(--navy); margin-bottom:4px;">Proje Yaklaşımı & Firma Destekleri</div>
                      <div style="background:var(--surface-alt); border:1px solid var(--border); border-radius:8px; padding:11px; font-size:12.5px;">
                        ${escapeHtml(app.projectProposalNote)}
                      </div>

                      ${(app.academicNotes && app.academicNotes.length > 0) ? `
                        <div class="acad-notes-box">
                          <strong style="color:var(--purple); font-size:11.5px;">Akademisyen Notları:</strong>
                          ${app.academicNotes.map(n => `
                            <div class="acad-note-item">
                              <span>${escapeHtml(n.text)}</span>
                              <span style="font-size:11px; color:var(--muted);">${escapeHtml(n.createdAt)}</span>
                            </div>
                          `).join('')}
                        </div>
                      ` : ''}

                      <div class="support-box">
                        <div class="support-box-title">Firma Taahhütleri</div>
                        <div class="support-chips">
                          ${topic.supports.map(sp => `<span class="support-chip">✓ ${escapeHtml(sp)}</span>`).join('')}
                        </div>
                      </div>
                    </div>
                  </div>

                  ${app.status === 'pending_admin' ? `
                    <div style="margin-top:16px; padding-top:14px; border-top:1px solid var(--border); display:flex; gap:10px; flex-wrap:wrap;">

                      <input id="admin-note-${app.id}" class="form-input" placeholder="Karar notu (ret ve revizyonda zorunlu)">
                      <button class="btn btn-emerald" onclick="review('${app.id}','approved_for_company')">Onayla ve ilet</button>
                      <button class="btn btn-amber" onclick="review('${app.id}','revision')">Revizyon iste</button>
                      <button class="btn btn-outline-rose" onclick="review('${app.id}','rejected_by_admin')">Reddet</button>
                    </div>
                  ` : `
                    <div style="margin-top:14px; padding:10px 14px; background:var(--surface-alt); border-radius:8px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; font-size:12.5px;">
                      <span><strong>Teknokent Notu:</strong> ${escapeHtml(app.adminNote)}</span>
                      ${app.status === 'approved_for_company' ? `<button class="btn btn-amber btn-sm" onclick="compSelectedTopicId='${topic.id}'; switchRole('company', '${comp.id}', 'comp-topics');">Firma Ekranında Gör →</button>` : ''}
                    </div>
                  `}
                </details>
              `;
            }).join('')
        }
      `;
    } else if (activeTab === 'admin-topics') {
      main.innerHTML = `
        <div class="grid-cards">
          ${topics.map(t => {
            const comp = getCompany(t.companyId);
            const appCount = applications.filter(a => a.topicId === t.id).length;
            return `
              <div class="entity-card">
                <div>
                  <div class="admin-company-banner" style="padding:9px 12px;">
                    <div class="admin-company-name" style="font-size:16px;">${escapeHtml(comp.name)}</div>
                    <span class="pill pill-amber">${appCount} Başvuru</span>
                  </div>
                  <h4 style="font-size:15.5px; color:var(--navy); margin-bottom:6px;">${escapeHtml(t.title)}</h4>
                  <p style="font-size:13px; color:var(--muted);">${escapeHtml(t.summary)}</p>
                  <div class="support-box">
                    <div class="support-box-title">Taahhüt Edilen Destekler</div>
                    <div class="support-chips">${t.supports.map(sp => `<span class="support-chip">✓ ${escapeHtml(sp)}</span>`).join('')}</div>
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;
    } else if (activeTab === 'admin-companies') {
      main.innerHTML = `
        <div class="grid-cards">
          ${companies.map(c => {
            const cTopics = topics.filter(t => t.companyId === c.id);
            return `
              <div class="entity-card">
                <div>
                  <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:8px;">
                    <span class="pill pill-blue">${escapeHtml(c.location)}</span>
                    <button class="btn btn-outline btn-sm" onclick="switchRole('company', '${c.id}')">Firma Hesabına Gir →</button>
                  </div>
                  <h3 style="font-size:18px; color:var(--navy);">${escapeHtml(c.name)}</h3>
                  <div style="font-size:13px; color:var(--muted); margin-top:4px;">${escapeHtml(c.sector)}</div>
                  <div style="font-size:13px; margin-top:8px;"><strong>Sanayi Danışmanı:</strong> ${escapeHtml(c.industrialAdvisor)}</div>
                  <div style="font-size:13px; margin-top:4px;"><strong>Açılan Konu Sayısı:</strong> ${cTopics.length}</div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;
    }
  }

function review(id, next) {
  const app = applications.find(a=>a.id===id);
  if (auth.role !== 'admin' || app?.status !== 'pending_admin' ||
      !['revision','rejected_by_admin','approved_for_company'].includes(next)) return;
  const field = byId('admin-note-'+id);
  const note = field.value.trim();
  if (!note && next!=='approved_for_company') {
    field.focus();
    return notify('Lütfen karar gerekçesini yazın.',true);
  }
  if (next==='rejected_by_admin' && !confirm('Bu başvuru sonlandırılsın mı?')) return;
  app.adminNote = note || 'Ön inceleme tamamlandı, firmaya iletildi.';
  app.adminReviewedAt = formatNowTr();
  transition(app,next,app.adminNote);
  if (saveState()) {renderApp();notify(getAppStatusInfo(next).text);}
}

function searchQueue(query) {
  const terms=normalizeText(query).split(/\s+/);
  let visible=0;
  for(const row of document.querySelectorAll('[data-request]')){
    const app=applications.find(a=>a.id===row.dataset.request);
    const key=normalizeText([row.querySelector('summary').textContent,...app.students.map(s=>s.fullName)].join(' '));
    row.hidden=!terms.every(term=>key.includes(term));
    if(!row.hidden) visible++;
  }
  byId('emptyQueue').hidden=visible>0;
}
