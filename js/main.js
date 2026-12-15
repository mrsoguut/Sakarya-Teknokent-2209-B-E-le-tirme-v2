function renderApp() {
    renderHeaderAndNav();
    if (auth.role === 'admin') renderAdminViews();
    else if (auth.role === 'academic') renderAcademicViews();
    else if (auth.role === 'company') renderCompanyViews();
    else if (auth.role === 'student') renderStudentViews();
  }

  loadState();
  renderApp();
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {closeApplyModal();closeAuthModal();}
  });
