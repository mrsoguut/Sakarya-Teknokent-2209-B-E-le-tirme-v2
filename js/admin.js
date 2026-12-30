function filterQueue(key) {
  adminAppFilter=key;
  renderAdminViews();
  const heading=byId('queueHeading');
  heading.focus({preventScroll:true});
  heading.scrollIntoView({block:'nearest'});
  notify(heading.textContent);stNav.track();
}

function renderAdminViews() {
    const main = document.getElementById('dynamicMain');

    if(activeTab==='dashboard'){main.innerHTML=overview();animateCounts();return;}
    if(activeTab==='reports'){main.innerHTML=dashboard();return;}
    if(activeTab==='mail'){main.innerHTML=mailPanel();return;}
    if(activeTab==='admin-topics'){main.innerHTML=approvalList();return;}
    if(['admin-companies','academics'].includes(activeTab)){main.innerHTML=directory(activeTab==='academics');return;}
    if (activeTab === 'admin-approvals') {
      const cards=[
        ['pending_admin','Ön Onay Bekleyen','Başvuru','amber'],
        ['approved_for_company','Firmaya İletilen','Başvuru','primary'],
        ['matched_by_company','Eşleşen Proje','Grup','emerald'],
        ['topics','Toplam Konu','Konu','navy']
      ];
      const labels={
        pending_admin:'Onay Bekleyenler',approved_for_company:'Firmaya İletilenler',
        matched_by_company:'Eşleşenler',revision:'Revizyon istendi',
        rejected_by_admin:'Reddedildi',company_rejected:'Firma reddetti',
        archived:'Diğer grup seçildi',all:'Tümü'
      };
      if(adminAppFilter==='closed')labels.closed='Sonuçsuz kapandı';
      const rowsFor = key => key==='all' ? applications :
        applications.filter(a=>key==='closed' ? !active(a) : a.status===key);
      const filteredApps=rowsFor(adminAppFilter);
      const action=key=>key==='topics' ? "onclick=\"openReport('topics')\"" :
        `aria-pressed="${adminAppFilter===key}" onclick="filterQueue('${key}')"`;
      main.innerHTML = `
        <div class="grid-4 queueCards" role="group" aria-label="Başvuru özetleri">
          ${cards.map(([key,label,unit,color])=>`<button type="button" class="kpi queueCard" data-queue-card="${key}" ${action(key)}>
            <span class="kpi-label">${label}</span>
            <span class="kpi-value" style="color:var(--${color})">${key==='topics'?topics.length:rowsFor(key).length} ${unit}</span>
            <span class="queueArrow" aria-hidden="true">${key==='topics'?'↗':'↓'}</span>
          </button>`).join('')}
        </div>
        <div class="toolbar">
          <div class="filter-bar">
            ${Object.entries(labels).map(([key,label])=>`<button type="button" class="filter-chip ${adminAppFilter===key?'active':''}" ${action(key)}>${label} (${rowsFor(key).length})</button>`).join('')}
          </div>
          <button class="btn btn-outline btn-sm" onclick="resetAllData()">Demo Verilerini Sıfırla</button>
        </div>

        <h3 id="queueHeading" tabindex="-1">${adminAppFilter==='all'?'Tüm başvurular':labels[adminAppFilter]} · ${filteredApps.length} başvuru</h3>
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
                  ${evidence(app)}${historyPanel(app)}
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
