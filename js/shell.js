const symbols={
 person:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2a6 5 0 0 1 6-5h4a6 5 0 0 1 6 5v2',
 firm:'M2 8l10-6 10 6H2zm3 3v7m7-7v7m7-7v7M2 21h20',
 dash:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 file:'M5 2h10l4 4v16H5zM9 9h6m-6 4h6m-6 4h3',
 folder:'M2 6h7l2-2h5l2 2h4v14H2zM2 10h20',
 mail:'M2 5h20v14H2zM3 6l9 7 9-7',arrow:'M3 12h18m-7-7 7 7-7 7',
 moon:'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12z',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
 check:'M4 12l5 5L20 6',menu:'M3 5h18M3 12h18M3 19h18',
 chart:'M4 20V11m8 9V4m8 16V8',exit:'M9 3H3v18h6m0-9h12m-5-5 5 5-5 5',
 date:'M3 5h18v16H3zM3 10h18M8 3v4m8-4v4',down:'M4 10l8 7 8-7'
};
function ico(key){
 return `<svg width="21" height="21" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true"><path d="${symbols[key]}"/></svg>`;
}
const brand='<img class="brandLight" alt="Sakarya Teknokent" src="assets/brand6.png"><img class="brandDark" alt="Sakarya Teknokent" src="assets/brand7.png">';
function themeButton(){return `<button type="button" class="iconButton themeSwitch" title="Açık / koyu tema" aria-label="Açık veya koyu temaya geç" onclick="changeTheme()">${ico('moon')}${ico('sun')}</button>`;}
function changeTheme(){
 const value=document.documentElement.dataset.theme==='dark'?'light':'dark';
 document.documentElement.dataset.theme=value;
 try{localStorage.setItem('stTheme',value)}catch{notify('Tema bu oturumda geçerli.',true)}
}
function welcome(){
 const entry=(role,label,icon)=>`<button class="entry" onclick="chooseRole('${role}')"><i>${ico(icon)}</i>${label}${ico('arrow')}</button>`;
 return `<div class="hero"><h1><span>2209-B</span>Proje Eşleştirme<br>Platformu</h1><p>Üniversite ve sanayiyi ortak projelerde buluşturur.</p></div>
 <section class="sign">${themeButton()}<div class="login"><div class="signature">${brand}</div>
 <h2>Hoş geldiniz</h2><p>Devam etmek için rolünüzü seçin.</p>
 ${entry('academic','Akademisyen','person')}${entry('company','Firma','firm')}${entry('admin','Teknokent yönetimi','dash')}
 <div class="studentLink">Öğrenci misiniz?<button onclick="chooseRole('student')">Açık proje konularını inceleyin ${ico('arrow')}</button></div>
 <small>Demo v0.4.3 · Yalnızca örnek bilgiler kullanın.</small></div></section>`;
}
function chooseRole(role){
 if(['admin','student'].includes(role))return switchRole(role);
 const acad=role==='academic';
 byId('authModalBody').innerHTML=`<label for="account">${acad?'Akademisyen':'Firma'} demo hesabı</label>
 <select id="account" class="form-select">${(acad?academics:companies).map(x=>`<option value="${x.id}">${escapeHtml(x.name)}</option>`).join('')}</select>
 <button class="btn btn-navy" onclick="switchRole('${role}',byId('account').value)">Devam et ${ico('arrow')}</button>`;
 byId('authModal').classList.add('open');byId('authModal').dataset.picker=role;byId('account').focus();stNav.track();
}
function goHome(){
 if(busy)return;
 closeAuthModal();closeApplyModal();
 document.body.className='landing';byId('dynamicMain').innerHTML='';
 window.scrollTo(0,0);stNav.logout();
}
function toggleRail(){
 if(!window.matchMedia('(max-width: 960px)').matches){
   document.body.classList.toggle('compact');return;
 }
 if(document.body.classList.contains('drawer')){stNav.back();return}
 document.body.classList.add('drawer');stNav.track();
}
function chromePanel(){
 const admin=auth.role==='admin';
 const menus=[['dashboard','Genel bakış','dash'],['admin-topics','Konu onayı','folder',topics.filter(t=>t.approval==='pending').length],['admin-approvals','Başvurular','file',applications.filter(a=>a.status==='pending_admin').length],['admin-companies','Firmalar','firm'],['academics','Akademisyenler','person'],['mail','E-posta','mail'],['reports','Raporlar','chart']];
 document.body.classList.remove('landing','drawer');
 document.body.classList.toggle('management',admin);
 if(!admin)document.body.classList.remove('compact');
 if(admin){
   byId('dynamicNavBar').innerHTML=menus.map(([id,label,i,num])=>`<button title="${label}" class="sideItem ${id===activeTab?'here':''}" onclick="setTab('${id}')">${ico(i)}<span>${label}</span>${num===undefined?'':'<b>'+num+'</b>'}</button>`).join('');
   byId('activeUserDisplay').innerHTML='<b class="circle">ST</b><span>Teknokent<br><small>Yönetici</small></span>';
 }
 byId('tools').innerHTML=`<button class="iconButton navBack" type="button" onclick="stNav.back()" aria-label="Geri" title="Geri"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M20 12H4m7-7-7 7 7 7"/></svg></button>${admin?`<button class="iconButton" onclick="toggleRail()" aria-label="Menüyü aç veya daralt">${ico('menu')}</button><h1>${menus.find(m=>m[0]===activeTab)?.[1]||'Yönetim'}</h1>`:`<button class="wordmark" aria-label="Giriş sayfası" onclick="goHome()">${brand}</button>`}
 <small class="badgeDemo" title="Yalnızca örnek bilgiler kullanın">Demo v0.4.3</small><div class="toolEnd">
 ${admin&&['dashboard','reports'].includes(activeTab)?`<span class="period">${ico('date')}${new Date().getFullYear()}</span><button class="btn btn-outline" onclick="exportExcel()">Excel</button><button class="btn btn-navy" onclick="exportPDF()">PDF</button>`:''}
 ${themeButton()}<button class="iconButton" aria-label="Giriş ekranına dön" title="Giriş ekranına dön" onclick="goHome()">${ico('exit')}</button></div>`;
 byId('dynamicMain').getAnimations?.().forEach(a=>a.cancel());
 if(document.visibilityState==='visible'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   byId('dynamicMain').animate?.([{opacity:0.93,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:200});
 }
}
function initShell(){
 byId('welcome').innerHTML=welcome();
 byId('sideFoot').innerHTML=`<button title="Rol değiştir" onclick="openAuthModal()">${ico('exit')}<span>Rol değiştir</span></button>`;
 byId('splash').hidden=true;
}
