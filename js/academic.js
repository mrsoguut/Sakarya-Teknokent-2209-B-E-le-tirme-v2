function renderAcademicViews() {
    const main = document.getElementById('dynamicMain');
    const ac = getAcademic(auth.userId);

    if (activeTab === 'acad-topics') {
      main.innerHTML = catalog();
    } else if (activeTab === 'acad-apps') {
      const myApps = applications.filter(a => a.academicId === ac.id);

      main.innerHTML = `
        <div class="card">
          <div class="card-title">Başvurularım (${quota(ac.id)}/5)</div>
          <div class="card-sub">Her başvuruya eklediğiniz notlar Teknokent ön incelemesinde ve onay sonrasında firmada görünür.</div>

          ${myApps.length === 0
            ? `<p style="font-size:13.5px; color:var(--muted);">Henüz bir konuya başvurmadınız.</p>`
            : myApps.map(app => {
                const topic = getTopic(app.topicId);
                const comp = getCompany(topic.companyId);
                const stInfo = getAppStatusInfo(app.status);
                const notes = app.academicNotes || [];

                return `
                  <div class="app-review-card ${app.status === 'matched_by_company' ? 'matched' : ''}">
                    <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
                      <div>
                        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:4px;">
                          <span class="pill pill-navy">${escapeHtml(comp.name)}</span>
                          <span class="pill pill-purple">${escapeHtml(app.groupName)}</span>
                        </div>
                        <h4 style="font-size:15.5px; color:var(--navy);">${escapeHtml(topic.title)}</h4>
                      </div>
                      <span class="pill ${stInfo.cls}">${stInfo.text}</span>
                    </div>

                    <div>
                      ${app.students.map(st => `
                        <div class="student-card-row ${st.isLead ? 'is-lead' : ''}">
                          <div>
                            <strong>${escapeHtml(st.fullName)}</strong>
                            ${st.isLead ? `<span class="pill pill-amber" style="margin-left:6px;">★ Proje Yürütücüsü</span>` : ''}
                            <span style="color:var(--muted); margin-left:8px;">${escapeHtml(st.dept)} • ${escapeHtml(st.grade)}</span>
                          </div>
                          <div style="font-size:12px; color:var(--muted);">${escapeHtml(st.email)} • ${escapeHtml(st.phone)}</div>
                        </div>
                      `).join('')}
                    </div>


                    <p class="proposal">${escapeHtml(app.projectProposalNote)}</p>
                    ${evidence(app)}${historyPanel(app)}
                    ${app.status==='revision'?`<button class="btn btn-navy" onclick="openApplyModal('${topic.id}','${app.id}')">Düzenle ve yeniden gönder</button>`:''}
                    <div class="acad-notes-box">
                      <strong style="color:var(--purple); font-size:12px;">Notlarım (${notes.length})</strong>
                      ${notes.map(n => `
                        <div class="acad-note-item">
                          <div>
                            <div>${escapeHtml(n.text)}</div>
                            <div style="font-size:11px; color:var(--muted);">${escapeHtml(n.createdAt)}</div>
                          </div>
                          <button class="btn btn-outline-rose btn-sm" onclick="academicDeleteAppNote('${app.id}', '${n.id}')">Sil</button>
                        </div>
                      `).join('')}
                      <div style="display:flex; gap:8px; margin-top:8px; flex-wrap:wrap;">
                        <input type="text" id="new-app-note-${app.id}" class="form-input" style="flex:1; min-width:220px;" placeholder="Yeni not ekleyin..." />
                        <button class="btn btn-purple btn-sm" onclick="academicAddAppNote('${app.id}')">+ Not Ekle</button>
                      </div>
                    </div>

                    ${app.adminNote ? `
                      <div style="background:var(--surface-alt); border-left:3px solid var(--primary); padding:9px 12px; border-radius:6px; font-size:12.5px; margin-top:10px;">
                        <strong>Teknokent Notu:</strong> ${escapeHtml(app.adminNote)}
                      </div>
                    ` : ''}
                    ${app.companyNote ? `
                      <div style="background:#ecfdf5; border-left:3px solid var(--emerald); padding:9px 12px; border-radius:6px; font-size:12.5px; margin-top:8px; color:#065f46;">
                        <strong>Firma Notu:</strong> ${escapeHtml(app.companyNote)}
                      </div>
                    ` : ''}
                  </div>
                `;
              }).join('')
          }
        </div>
      `;
    }
  }

  function academicAddAppNote(appId) {
    const app = applications.find(a => a.id === appId);
    if (!app || auth.role!=='academic' || app.academicId!==auth.userId) return;
    const input = document.getElementById(`new-app-note-${appId}`);
    const text = input ? input.value.trim() : '';
    if (!text) return;
    if (!Array.isArray(app.academicNotes)) app.academicNotes = [];
    app.academicNotes.push({ id: 'an-' + Date.now(), text, createdAt: formatNowTr() });
    if (!saveState()) return;
    renderAcademicViews();
  }

  function academicDeleteAppNote(appId, noteId) {
    const app = applications.find(a => a.id === appId);
    if (!app || auth.role!=='academic' || app.academicId!==auth.userId) return;
    app.academicNotes = (app.academicNotes || []).filter(n => n.id !== noteId);
    if (!saveState()) return;
    renderAcademicViews();
  }
