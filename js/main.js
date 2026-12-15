function renderApp() {
    renderHeaderAndNav();
    chromePanel();
    if (auth.role === 'admin') renderAdminViews();
    else if (auth.role === 'academic') renderAcademicViews();
    else if (auth.role === 'company') renderCompanyViews();
    else if (auth.role === 'student') renderStudentViews();
  }

  loadState();
  initShell();
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {closeApplyModal();closeAuthModal();document.body.classList.remove('drawer');}
  });
document.addEventListener('click',e=>{
 if(e.target.closest?.('a[href="#giris"]')){e.preventDefault();goHome()}
});
