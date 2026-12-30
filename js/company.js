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
        rightHtml=companyList(activeTopic,approvedApps);
      }

      main.innerHTML = `
        <div class="split-layout">
          <div class="card">
            <div class="card-title">2209-B Konularım (${myTopics.length})</div>
            <div class="card-sub">Başvuruları görmek için bir konu seçin:</div>

            ${myTopics.map(t => {
              const approvedCnt = applications.filter(a => a.topicId === t.id && (a.status === 'approved_for_company' || a.status === 'matched_by_company')).length;
              return `
                <div class="topic-select-card ${t.id === compSelectedTopicId ? 'selected' : ''}" onclick="compSelectedTopicId='${t.id}'; renderCompanyViews(); stNav.track();">
                  <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:6px;">
                    <span class="pill pill-blue">${topicLabel(t)}</span>
                    <span class="pill pill-amber">${approvedCnt} Başvuru</span>
                  </div>
                  <div style="font-size:14px; font-weight:700; color:var(--navy);">${escapeHtml(t.title)}</div>
                </div>
              `;
            }).join('')}

            <button class="btn btn-emerald" style="width:100%; margin-top:8px;" onclick="setTab('comp-new-topic')">+ Yeni konu</button>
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
            <label class="form-label">Bildirim e-postası *</label>
            <input id="companyEmail" class="form-input" type="email" required value="${escapeHtml(comp.email||'')}" style="margin-bottom:12px">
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
              <button type="submit" class="btn btn-emerald">Ön onaya gönder</button>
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

    const contactEmail=byId('companyEmail').value.trim();
    if(!contactEmail)return notify('Firma e-postası gerekli.',true);
    getCompany(auth.userId).email=contactEmail;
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
      contactEmail, approval:"pending",createdAt:new Date().toISOString(),isClosed:true
    });

    compSelectedTopicId = newId;
    if (!saveState()) return;
    notify("Konu Teknokent ön onayına gönderildi.");
    setTab('comp-topics');
  }

  function companyToggleTopicClosed(topicId) {
    const topic = getTopic(topicId);
    if (!topic || matched(topicId) || (topic.approval&&topic.approval!=='approved') || auth.role!=='company' || topic.companyId!==auth.userId) return;
    topic.isClosed = !topic.isClosed;
    if (!saveState()) return;
    renderCompanyViews();
  }
