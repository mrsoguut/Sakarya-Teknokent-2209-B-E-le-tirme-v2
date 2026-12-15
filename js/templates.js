// Paylaşılan şablon. Tarayıcı ön izlemesinde ve sunucu işçisinde aynı içeriği kullanın.
function letter(r,logoURL='assets/brand6.png',target=''){
 const esc=x=>String(x||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
 const [project,...lines]=r.body.split('\n');
 const state=r.subject.replace(/^2209-B · /,'');
 const match=state.includes('Eşleş')||state.includes('eşleş');
 const negative=/redd|seçildi/i.test(state);
 const revision=state.includes('Revizyon');
 const ink=negative?'#ad2943':revision?'#925516':match?'#14735e':'#08688d';
 const pale=negative?'#ffebed':revision?'#fff2da':match?'#e3f5ef':'#e5f5fb';
 const heading=match?'Proje grubunuz eşleşti':state;
 const action=match?'Eşleşmeyi görüntüle':revision?'Başvuruyu düzenle':'Platformu aç';
 return `<article style="background:white;color:#22274b;padding:5%;max-width:660px;margin:auto;border:1px solid #dde4ee;border-radius:16px;text-align:left;font:16px/1.55 Calibri,Arial,sans-serif;overflow-wrap:anywhere">
  <div style="padding-bottom:20px;border-bottom:1px solid #dde4ee"><img src="${esc(logoURL)}" alt="Sakarya Teknokent" style="width:172px;max-width:58%;vertical-align:middle">
  <span style="float:right;margin-top:12px;color:#53627a;font-size:13px">2209-B</span></div>
  <p style="display:inline-block;color:${ink};background:${pale};font-weight:bold;font-size:13px;padding:4px 14px;border-radius:20px;margin:24px 0 0">${esc(match?'Eşleşme onayı':state)}</p>
  <h2 style="font-size:25px;color:#2a2b61;margin:18px 0"> ${esc(heading)}</h2>
  <p>Sayın ${esc(r.recipient||'Yetkili')},</p>
  <p style="margin:12px 0 22px">${esc(lines.join(' ').trim())}</p>
  <div style="padding:18px;background:#f3f6fa;border-radius:10px;margin-bottom:24px"><strong>${esc(project)}</strong><br><small style="color:#556884">${esc(r.firm)} · ${new Date(r.at).toLocaleDateString('tr-TR')}</small></div>
  ${target?`<a href="${esc(target)}" style="display:inline-block;padding:12px 20px;background:#2a2b61;color:white;border-radius:8px;text-decoration:none;font-weight:bold">${action} →</a>`:''}
  ${match?'<p style="margin:24px 0">Resmî TÜBİTAK başvurusu için TYBS üzerinden ayrıca işlem yapılmalıdır.</p>':''}
  <p style="color:#54647d;font-size:13px;margin-top:26px">Sakarya Teknokent &nbsp; / &nbsp; Otomatik bildirim</p>
  <div style="height:4px;background:linear-gradient(to right,#2a2b61 33%,#eb6450 33%,#eb6450 66%,#9fa8b8 66%);margin-top:18px"></div></article>`;
}
if(typeof module!=='undefined')module.exports={letter};
function mailPanel(){
 const rows=topics.flatMap(t=>(t.outbox||[]).map(r=>({...r,firm:r.firm||getCompany(t.companyId).name}))).sort((a,b)=>b.at.localeCompare(a.at));
 const examples=['Eşleşme kaydedildi','Revizyon istendi','Firma reddetti','Firmaya iletildi'].map((subject,j)=>({
  subject:'2209-B · '+subject,recipient:'Dr. Kaya',firm:'YapıTek',at:new Date().toISOString(),body:'Betonarme donatı metrajı\n'+['YapıTek, proje grubunuzun eşleşme talebini kabul etti.','Proje yöntemini ve veri kaynağını açıklayarak talebinizi yeniden gönderin.','Proje yaklaşımı bu dönem için belirlenen kapsamla uyuşmadı. Başka bir konu seçebilirsiniz.','Teknokent ön incelemesi tamamlandı. Talebiniz firma değerlendirmesinde.'][j]
 }));
 return `<div class="headline"><h2>Bildirimler · ${rows.length}</h2><small>Demo · E-postalar gönderilmez</small></div>
 ${[...rows,...examples].map((r,i)=>`<details class="card letter" ${!i?'open':''}><summary>${escapeHtml(r.subject)} · ${i>=rows.length?'Örnek':escapeHtml(r.to||'Adres eksik')}</summary><div style="margin-top:18px">${letter(r,undefined,'#giris')}</div></details>`).join('')}`;
}
