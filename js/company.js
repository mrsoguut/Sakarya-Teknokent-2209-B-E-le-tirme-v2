function renderCompanyViews() {
    const main = document.getElementById('dynamicMain');
    const comp = getCompany(auth.userId);
    const myTopics = topics.filter(t => t.companyId === comp.id);

    if (activeTab === 'comp-topics') {
      if (!myTopics.some(t => t.id === compSelectedTopicId)) {
        compSelectedTopicId = myTopics[0]?.id || null;
      }
      const activeTopic = myTopics.find(t => t.id === compSelectedTopicId) || null;

      let rightHtml = '';
      if (!activeTopic) {
        rightHtml = `
          <div class="card">
            <div class="card-title">Henüz 2209-B Konusu Yayınlamadınız</div>
            <p class="card-sub">Sağ üst sekmeden firmanıza ait ilk bitirme konusunu ve destek taahhütlerinizi ekleyebilirsiniz.</p>
          </div>
        `;
      } else {
        const approvedApps = applications.filter(a =>
          a.topicId === activeTopic.id && (a.status === 'approved_for_company' || a.status === 'matched_by_company')
        );
        const hiddenPendingCount = applications.filter(a =>
          a.topicId === activeTopic.id && a.status === 'pending_admin'
        ).length;

        rightHtml = `
          <div class="card">
            <div class="card-title">
              <span>${escapeHtml(activeTopic.title)}</span>
              <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
                <span class="pill pill-blue">${approvedApps.length} Onaylı Başvuru</span>
                <button class="btn btn-outline btn-sm" onclick="companyToggleTopicClosed('${activeTopic.id}')">
                  ${activeTopic.isClosed ? 'Başvuruya Aç' : 'Başvuruya Kapat'}
                </button>
              </div>
            </div>
            <p style="font-size:13px; color:var(--muted); margin-bottom:12px;">${escapeHtml(activeTopic.summary)}</p>

            <div class="support-box" style="margin-bottom:20px;">
              <div class="support-box-title">Taahhüt Edilen Destekler</div>
              <div class="support-chips">
                ${activeTopic.supports.map(sp => `<span class="support-chip">✓ ${escapeHtml(sp)}</span>`).join('')}
              </div>
            </div>

            ${hiddenPendingCount > 0 ? `
              <div style="background:#fffbeb; border:1px solid #fde68a; border-radius:8px; padding:10px 12px; font-size:12.5px; color:#78350f; margin-bottom:16px;">
                Bu konuya yapılmış <strong>${hiddenPendingCount} yeni başvuru</strong> Teknokent ön onayındadır.
              </div>
            ` : ''}

            ${approvedApps.length === 0
              ? `<p style="font-size:13.5px; color:var(--muted);">Teknokent tarafından onaylanıp iletilmiş başvuru henüz bulunmuyor.</p>`
              : `
                <!-- FİRMA İÇİN TEK BAKIŞTA SIRALAMA TABLOSU -->
                <h4 style="font-size:14.5px; color:var(--navy); margin-bottom:10px;">Gelen Başvurular — Hızlı Bakış (${approvedApps.length} Grup)</h4>
                <label class="checkbox-inline option"><input type="checkbox" id="last-${activeTopic.id}"> Eşleşince yeni başvurulara kapat</label>
                <div class="glance-table-wrap">
                  <table class="glance-table">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Grup & Akademik Danışman</th>
                        <th>Proje Yürütücüsü Öğrenci</th>
                        <th>Ekip</th>
                        <th>Durum</th>
                        <th>İşlem</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${approvedApps.map((app, i) => {
                        const acad = getAcademic(app.academicId);
                        const lead = getLeadStudent(app.students);
                        const isMatched = app.status === 'matched_by_company';
                        return `
                          <tr>
                            <td><strong>${i + 1}</strong></td>
                            <td>
                              <div style="font-weight:700; color:var(--navy);">${escapeHtml(app.groupName)}</div>
                              <div style="font-size:12px; color:var(--muted);">${escapeHtml(acad.name)}</div>
                            </td>
                            <td>
                              ${lead ? `<strong>${escapeHtml(lead.fullName)}</strong><div style="font-size:11.5px; color:var(--muted);">${escapeHtml(lead.dept)} • ${escapeHtml(lead.grade)}</div>` : '-'}
                            </td>
                            <td>${app.students.length} Öğrenci</td>
                            <td>
                              <span class="pill ${isMatched ? 'pill-green' : 'pill-blue'}">${isMatched ? '✓ Eşleşti' : 'Değerlendirmede'}</span>
                            </td>
                            <td>
                              ${isMatched
                                ? `<span style="font-size:12px; color:var(--emerald); font-weight:700;">Onaylandı</span>`
                                : `<button class="btn btn-emerald btn-sm" onclick="companyMatchApplication('${app.id}')">Eşleş</button>`
                              }
                            </td>
                          </tr>
                        `;
                      }).join('')}
                    </tbody>
                  </table>
                </div>

                <!-- DETAYLI GRUP KARTLARI -->
                <h4 style="font-size:14.5px; color:var(--navy); margin-bottom:10px;">Başvuru Detayları</h4>
                ${approvedApps.map((app, i) => {
                  const acad = getAcademic(app.academicId);
                  const isMatched = app.status === 'matched_by_company';
                  return `
                    <div class="app-review-card ${isMatched ? 'matched' : 'approved'}">
                      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
                        <div>
                          <span class="pill pill-navy">#${i + 1} ${escapeHtml(app.groupName)}</span>
                          <strong style="font-size:15px; color:var(--navy); margin-left:8px;">${escapeHtml(acad.name)}</strong>
                          <span style="font-size:12.5px; color:var(--muted); margin-left:6px;">(${escapeHtml(acad.department)})</span>
                        </div>
                        <span class="pill ${isMatched ? 'pill-green' : 'pill-blue'}">${isMatched ? '✓ Eşleşen Grup' : 'Teknokent Ön Onaylı'}</span>
                      </div>

                      <div style="font-size:13px; margin-bottom:10px;">${escapeHtml(app.projectProposalNote)}</div>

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

                      ${isMatched
                        ? `<div style="margin-top:12px; font-size:13px; font-weight:700; color:var(--emerald);">✓ Eşleşme kaydedildi. ${escapeHtml(app.companyNote)}</div>`
                        : `<div style="margin-top:12px; display:flex; gap:8px; flex-wrap:wrap;">
                            <input type="text" id="comp-note-${app.id}" class="form-input" style="flex:1; min-width:220px;" placeholder="Eşleşme notu (isteğe bağlı)..."  />
                            <button class="btn btn-emerald" onclick="companyMatchApplication('${app.id}')">✓ Bu Grupla Eşleş</button>
                          </div>`
                      }
                    </div>
                  `;
                }).join('')}
              `
            }
          </div>
        `;
      }

      main.innerHTML = `
        <div class="split-layout">
          <div class="card">
            <div class="card-title">2209-B Konularım (${myTopics.length})</div>
            <div class="card-sub">Başvuruları görmek için bir konu seçin:</div>

            ${myTopics.map(t => {
              const approvedCnt = applications.filter(a => a.topicId === t.id && (a.status === 'approved_for_company' || a.status === 'matched_by_company')).length;
              return `
                <div class="topic-select-card ${t.id === compSelectedTopicId ? 'selected' : ''}" onclick="compSelectedTopicId='${t.id}'; renderCompanyViews();">
                  <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:6px;">
                    <span class="pill pill-blue">${escapeHtml(t.category)}</span>
                    <span class="pill pill-amber">${approvedCnt} Başvuru</span>
                  </div>
                  <div style="font-size:14px; font-weight:700; color:var(--navy);">${escapeHtml(t.title)}</div>
                </div>
              `;
            }).join('')}

            <button class="btn btn-emerald" style="width:100%; margin-top:8px;" onclick="setTab('comp-new-topic')">+ Yeni Konu Yayınla</button>
          </div>

          <div>${rightHtml}</div>
        </div>
      `;
    } else if (activeTab === 'comp-new-topic') {
      main.innerHTML = `
        <div class="card" style="max-width:780px; margin:0 auto;">
          <div class="card-title">+ Yeni TÜBİTAK 2209-B Konusu Yayınla</div>
          <div class="card-sub">Konu başlığını, aranan yetkinlikleri ve firmanızın sağlayacağı destekleri belirleyin.</div>

          <form onsubmit="companyCreateTopic(event)">
            <div class="form-group">
              <label class="form-label">Proje Konusu Başlığı *</label>
              <input type="text" id="newTopTitle" class="form-input" placeholder="Örn: Şantiye İlerleme Takibi İçin Görüntü İşleme Sistemi" required />
            </div>

            <div class="form-grid-2">
              <div class="form-group">
                <label class="form-label">Proje Alanı *</label>
                <input type="text" id="newTopCat" class="form-input" placeholder="Örn: Yapı & Yapay Zeka" required />
              </div>
              <div class="form-group">
                <label class="form-label">Hedef Ekip Büyüklüğü</label>
                <select id="newTopTeamSize" class="form-select">

                  ${Array.from({length:5},(_,i)=>Array.from({length:5-i},(_,j)=>{
                    const n = i+1, m = n+j;
                    return `<option ${n===2&&m===3?'selected':''}>${n===m?n:n+'–'+m} Öğrenci</option>`;
                  }).join('')).join('')}
                </select>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Proje Özeti *</label>
              <textarea id="newTopSummary" class="form-textarea" rows="3" placeholder="Beklenen Ar-Ge çıktısını kısaca özetleyin..." required></textarea>
            </div>

            <div class="form-grid-2">
              <div class="form-group">
                <label class="form-label">Tercih Edilen Bölümler (Virgülle) *</label>
                <input type="text" id="newTopDepts" class="form-input" placeholder="Örn. İnşaat Mühendisliği" required />
              </div>
              <div class="form-group">
                <label class="form-label">Aranan Yetkinlikler (Virgülle) *</label>
                <input type="text" id="newTopSkills" class="form-input" placeholder="Örn. Python, AutoCAD" required />
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Taahhüt Edilen Firma Destekleri *</label>
              <div class="checkbox-grid">
                ${SUPPORT_OPTIONS.map(sp => `
                  <label class="checkbox-inline">
                    <input type="checkbox" name="newTopSupports" value="${escapeHtml(sp)}" />
                    <span>${escapeHtml(sp)}</span>
                  </label>
                `).join('')}
              </div>
              <div style="margin-top:8px;">
                <input type="text" id="newTopCustomSupport" class="form-input" placeholder="Varsa ek destek yazın..." />
              </div>
            </div>

            <div style="display:flex; justify-content:flex-end; gap:10px; margin-top:16px;">
              <button type="button" class="btn btn-outline" onclick="setTab('comp-topics')">İptal</button>
              <button type="submit" class="btn btn-emerald">Konuyu Yayınla</button>
            </div>
          </form>
        </div>
      `;
    }
  }

  function companyCreateTopic(e) {
    e.preventDefault();
    const title = document.getElementById('newTopTitle').value.trim();
    const category = document.getElementById('newTopCat').value.trim();
    const teamSize = document.getElementById('newTopTeamSize').value;
    const summary = document.getElementById('newTopSummary').value.trim();
    const departments = document.getElementById('newTopDepts').value.split(',').map(s => s.trim()).filter(Boolean);
    const requiredSkills = document.getElementById('newTopSkills').value.split(',').map(s => s.trim()).filter(Boolean);

    const supports = Array.from(document.querySelectorAll('input[name="newTopSupports"]:checked')).map(el => el.value);
    const customSup = document.getElementById('newTopCustomSupport').value.trim();
    if (customSup) supports.push(customSup);

    if(auth.role!=='company' || !getCompany(auth.userId)) return;
    if(!title || !category || !summary || !requiredSkills.length || !departments.length) return notify('Zorunlu alanları doldurun.',true);
    if(!supports.length) return notify('En az bir destek seçin veya yazın.',true);

    const newId = 'top-' + Date.now();
    topics.unshift({
      id: newId,
      companyId: auth.userId,
      title,
      category,
      summary,
      departments,
      teamSize,
      requiredSkills,
      supports,
      isClosed: false
    });

    compSelectedTopicId = newId;
    if (!saveState()) return;
    notify("Konu yayımlandı.");
    setTab('comp-topics');
  }

  function companyMatchApplication(appId) {
    const app = applications.find(a => a.id === appId);

    const topic = app && getTopic(app.topicId);
    if(!topic || auth.role!=='company' || topic.companyId!==auth.userId || app.status!=='approved_for_company') return;
    const close = byId('last-'+topic.id)?.checked;
    const emails=new Set(app.students.map(s=>s.email.trim().toLowerCase()));
    const overlap=applications.some(a=>a.id!==app.id && a.status==='matched_by_company' &&
      a.students.some(s=>emails.has(s.email.trim().toLowerCase())));
    const warning=overlap?'Bu ekipten en az bir öğrenci başka bir eşleşmede görünüyor. Devam etmek istiyor musunuz?\n':'';
    if(!confirm(warning+app.groupName+' grubuyla eşleşilsin mi?'+(close?' Konu yeni taleplere kapatılacak.':''))) return;
    if(close) topic.isClosed=true;
    app.companyNote = byId('comp-note-'+app.id)?.value.trim() || 'Eşleşme onaylandı.';
    app.matchedAt = new Date().toISOString();
    transition(app,'matched_by_company',app.companyNote);
    if(saveState()){renderApp();notify('Eşleşme kaydedildi.');}
  }
  function companyToggleTopicClosed(topicId) {
    const topic = getTopic(topicId);
    if (!topic || auth.role!=='company' || topic.companyId!==auth.userId) return;
    topic.isClosed = !topic.isClosed;
    if (!saveState()) return;
    renderCompanyViews();
  }
