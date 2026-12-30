// Geçmiş yalnızca görünümü taşır. Kararlar, dosyalar ve form içerikleri burada saklanmaz.
const stNav = (() => {
  const enabled=typeof history!=='undefined' && typeof history.pushState==='function';
  const key='st-view-43';
  let restoring=false, session='', scrollTimer, inputTimer, previous=null;
  const qs=s=>document.querySelector(s);
  const details=()=>Array.from(document.querySelectorAll('#dynamicMain details'));
  const pages={
    admin:['dashboard','admin-topics','admin-approvals','admin-companies','academics','reports','mail'],
    academic:['acad-topics','acad-apps'],company:['comp-topics','comp-new-topic'],student:['student-topics']
  };
  function renew(){
    session=Date.now().toString(36)+Math.random().toString(36).slice(2);
    try{sessionStorage.setItem(key,session)}catch{}
  }
  function itemKey(el,i){
    return el.dataset.navKey || el.dataset.request || 'detail-'+i;
  }
  function view(){
    const landing=document.body.classList.contains('landing');
    const state={st:43,tab:landing?'login':activeTab,y:window.scrollY};
    if(!landing){
      if(document.body.classList.contains('drawer'))state.drawer=true;
      Object.assign(state,{session,role:auth.role,user:auth.userId,
        open:details().map((d,i)=>d.open?itemKey(d,i):null).filter(Boolean)});
      if(activeTab==='admin-approvals'){
        state.filter=adminAppFilter;
        state.query=qs('.queue')?.value || '';
      }
      if(activeTab==='reports'){state.report=reportView;state.filters={...reportFilter}}
      if(activeTab==='comp-topics')state.topic=compSelectedTopicId;
      const finder=qs('#dynamicMain form.finder');
      if(finder)state.find=Object.fromEntries(new FormData(finder));
      if(activeTab==='dashboard')state.week=byId('recent')?.dataset.week || '';
      if(byId('applyModal').classList.contains('open')){
        state.apply=modalTopicId;state.edit=editingId;
      }
    }
    if(byId('authModal').classList.contains('open'))state.picker=byId('authModal').dataset.picker;
    return state;
  }
  function route(s){
    return JSON.stringify([s.tab,s.session,s.drawer,s.filter,s.report,s.topic,s.week,s.open,s.picker,s.apply,s.edit]);
  }
  function write(push=false,forceReplace=false){
    if(!enabled||restoring)return;
    clearTimeout(scrollTimer);clearTimeout(inputTimer);
    const s=view(), old=history.state;
    const next=push && !forceReplace && old?.st===43 && route(old)!==route(s);
    s.entry=next||!old?.entry ? Math.random().toString(36).slice(2) : old.entry;
    s.depth=(old?.depth||0)+(next?1:0);
    if(!next && JSON.stringify(old)===JSON.stringify(s))return;
    try{
      if(next)history.pushState(s,'');
      else history.replaceState(s,'');
      previous=s;
    }catch(err){console.warn('Gezinme kaydı yazılamadı',err)}
  }
  function track(){
    if(!enabled||restoring)return;
    const old=history.state;
    const replace=old?.drawer || old?.picker&&!byId('authModal').classList.contains('open') ||
      old?.apply&&!byId('applyModal').classList.contains('open') ||
      old?.tab==='comp-new-topic'&&activeTab==='comp-topics';
    write(true,replace);
  }
  function updateOpen(s){
    details().forEach((d,i)=>{d.open=s.open.includes(itemKey(d,i))});
  }
  function restore(s){
    if(!enabled)return;
    clearTimeout(inputTimer);clearTimeout(scrollTimer);
    const old=previous;
    restoring=true;
    const usable=s?.st===43 && s.session===session && s.role===auth.role &&
      s.user===auth.userId && pages[auth.role]?.includes(s.tab);
    try{
      closeAuthModal();closeApplyModal();
      document.body.classList.remove('drawer');
      byId('notice').hidden=true;
      if(!usable)goHome();
      else{
        const same=old && old.tab===s.tab && old.session===s.session &&
          old.filter===s.filter && old.topic===s.topic && old.report===s.report &&
          old.week===s.week && JSON.stringify(old.filters)===JSON.stringify(s.filters) &&
          JSON.stringify(old.find)===JSON.stringify(s.find) && old.query===s.query;
        if(!same){
          activeTab=s.tab;
          if(s.filter)adminAppFilter=s.filter;
          if(s.report){reportView=s.report;reportFilter={...s.filters}}
          if(s.topic)compSelectedTopicId=s.topic;
          renderApp();
          if(s.week)weekTable(Number(s.week));
          if(s.find){
            const form=qs('form.finder');
            if(form){
              for(const [name,value] of Object.entries(s.find)){
                const input=form.elements.namedItem(name);
                if(input)input.value=value;
              }
              filterCatalog(form);
            }
          }
          if(s.query && qs('.queue')){qs('.queue').value=s.query;searchQueue(s.query)}
        }
        updateOpen(s);
        if(s.drawer && matchMedia('(max-width: 960px)').matches)document.body.classList.add('drawer');
        if(s.apply)openApplyModal(s.apply,s.edit);
      }
      if(s?.tab==='login'||usable){
        if(['company','academic'].includes(s.picker))chooseRole(s.picker);
        else if(s.picker==='roles' && usable)openAuthModal();
      }
      window.scrollTo(0,usable||s?.tab==='login'?s.y||0:0);
    }finally{
      restoring=false;
      previous=s;
      write();
    }
  }
  function back(){
    if(!enabled||busy)return;
    if(history.state?.depth>0)history.back();
    else goHome();
  }
  function dismiss(){
    if(busy)return;
    if(enabled&&(history.state?.drawer||history.state?.picker||history.state?.apply))back();
    else {closeApplyModal();closeAuthModal()}
  }
  function logout(){
    if(!enabled||restoring)return;
    renew();write(true);
  }
  function start(){
    if(!enabled)return;
    try{session=sessionStorage.getItem(key)}catch{}
    if(!session)renew();
    history.scrollRestoration='manual';
    let current=history.state;
    // Yenileme, son kaydırma olayının işlenmesinden önce başlayabilir.
    try{
      const cached=JSON.parse(sessionStorage.getItem(key+'-last'));
      sessionStorage.removeItem(key+'-last');
      if(current?.entry && cached?.entry===current.entry)current=cached;
    }catch{}
    if(current?.st===43)restore(current);
    else write();
    window.addEventListener('popstate',e=>{
      if(busy){
        const delta=(previous?.depth||0)-(e.state?.depth||0);
        if(delta)history.go(delta);
        return;
      }
      restore(e.state);
    });
    // Kaydırmayı sayfa değişmeden önce ve kaydırma bittiğinde kaydet.
    window.addEventListener('scroll',()=>{
      clearTimeout(scrollTimer);scrollTimer=setTimeout(()=>write(),120);
    },{passive:true});
    window.addEventListener('pagehide',()=>{
      const last=history.state;
      if(last?.st!==43)return;
      try{sessionStorage.setItem(key+'-last',JSON.stringify({...view(),entry:last.entry,depth:last.depth}))}catch{}
    });
    document.addEventListener('click',e=>{
      if(e.target.closest('button,summary,.topic-select-card,a'))write();
      const summary=e.target.closest('#dynamicMain details > summary');
      if(!summary||e.target.closest('button,a,input'))return;
      e.preventDefault();
      const node=summary.parentElement;
      node.open=!node.open;
      if(!node.open)node.querySelectorAll('details').forEach(d=>d.open=false);
      write(true);
    },true);
    document.addEventListener('input',e=>{
      if(e.target.matches('.queue,form.finder input,form.finder select')){
        clearTimeout(inputTimer);inputTimer=setTimeout(()=>write(),150);
      }
    });
    document.addEventListener('change',e=>{if(e.target.closest('.finder'))write()});
  }
  function beforeTab(){if(enabled && !history.state?.apply)write()}
  return {start,track,back,dismiss,logout,beforeTab,save:()=>write()};
})();
