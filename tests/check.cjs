// No dependencies. Run with node tests/check.cjs. Uses an in-memory DOM stub.
const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm'), assert=require('node:assert/strict');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const scripts=Array.from(read('index.html').matchAll(/<script src="([^"]+)"/g),m=>m[1]);
let data=null, run, field, selected=[], count=0;
function boot(){
  const nodes={};
  field=id=>nodes[id]??={value:'',innerHTML:'',classList:{add(){},remove(){}},focus(){}};
  const ctx=vm.createContext({document:{getElementById:id=>nodes[id]||(id==='applyGroupName'?{focus(){}}:null),addEventListener(){},querySelectorAll:()=>selected},
    localStorage:{getItem:()=>data,setItem:(k,v)=>data=v,removeItem:()=>data=null},confirm:()=>true,
    setTimeout(){},clearTimeout(){},event:{preventDefault(){}},console});
  for(const id of ['applyModal','applyModalBody','authModal','authModalBody','activeUserDisplay','dynamicMain','dynamicNavBar','notice'])field(id);
  run=code=>vm.runInContext(code,ctx);
  for(const file of scripts) vm.runInContext(read(file),ctx,{filename:file});
}
function check(expr){
  assert.ok(run(expr),expr);count++;
}
boot();
check("auth.role==='admin' && applications.length===3");
field('admin-note-app-1');
run("review('app-1','rejected_by_admin')");
check("applications[0].status==='pending_admin'");
field('admin-note-app-1').value='Yöntemi detaylandırın';
run("review('app-1','revision')");
check("applications[0].status==='revision' && byId('dynamicNavBar').innerHTML.includes('0 Bekleyen')");
run("switchRole('academic','acad-1')");
boot();
check("activeTab==='acad-topics' && byId('dynamicMain').innerHTML.includes('Ekip oluştur')");
run("setTab('acad-apps');openApplyModal('top-1','app-1')");
check("modalStudents.length===3 && byId('applyModalBody').innerHTML.includes('Yapı &amp; BIM')");
check("!teamError(modalStudents,getTopic('top-1'))");
check("teamError(modalStudents.slice(0,1),getTopic('top-1'))");
check("teamError([...modalStudents,modalStudents[1]],getTopic('top-1'))");
check("teamError([modalStudents[0],{...modalStudents[1],phone:'12'}],getTopic('top-1'))");
check("teamError([modalStudents[0],{...modalStudents[1],email:modalStudents[0].email.toUpperCase()}],getTopic('top-1')).includes('iki kez')");
field('applyGroupName').value='Yeni Grup';
field('applyProposalNote').value='Yeni yöntem';
field('applyInitialAcadNote');
run('submitAcademicApplication(event)');
check("applications.length===3 && applications[0].status==='pending_admin' && applications[0].versions.length===1");
field('admin-note-app-1');
run("switchRole('admin');review('app-1','approved_for_company');switchRole('company','comp-1')");
boot();
check("activeTab==='comp-topics' && byId('dynamicMain').innerHTML.includes('Yeni Grup')");
field('last-top-1').checked=true;
run("companyMatchApplication('app-1')");
check("applications[0].status==='matched_by_company' && applications[0].matchedAt && getTopic('top-1').isClosed");
check("!findTopics().some(t=>t.id==='top-1')");
run("companyToggleTopicClosed('top-1');setTab('comp-new-topic')");
check("!byId('dynamicMain').innerHTML.includes(' checked') && byId('dynamicMain').innerHTML.includes('5 Öğrenci')");
for(const key of ['Title','Cat','Summary','Depts','Skills','TeamSize'])field('newTop'+key).value=key==='TeamSize'?'1 Öğrenci':'Test';
field('newTopCustomSupport');
run('companyCreateTopic(event)');
check('topics.length===4');
selected=[{value:'Saha'}];
run('companyCreateTopic(event)');
check("topics.length===5 && topics[0].supports.join()==='Saha'");
run("switchRole('student')");
for(const query of ['İnşaat','inşaat','insaat','Python','BETONARME','python autocad'])check("findTopics('"+query+"').some(t=>t.id==='top-1')");
check("findTopics('', 'İnşaat Mühendisliği','AutoCAD').length===1");
check("!getCompany('unknown') && !getAcademic('unknown') && !getTopic('unknown')");
run("resetAllData();setTab('admin-topics');setTab('admin-companies');setTab('admin-approvals')");
field('admin-note-app-1').value='Kapsam dışı';
run("review('app-1','rejected_by_admin')");
check("applications[0].status==='rejected_by_admin' && applications[0].adminNote==='Kapsam dışı'");
run("switchRole('academic','acad-2');openApplyModal('top-2');addModalStudentRow();setModalStudentLead(1);removeModalStudentRow(1)");
check('modalStudents.length===2 && modalStudents[0].isLead');
run("closeApplyModal();openAuthModal()");
check("byId('applyModalBody').innerHTML==='' && byId('authModalBody').innerHTML.includes('Firma Paneli')");
run("switchRole('academic','acad-1');openApplyModal('top-1')");
for(const i of [0,1]){
  for(const [key,v] of Object.entries({name:'Test '+i,grade:'3. Sınıf',dept:'Test',phone:'05321234567',email:'test'+i+'@example.org'})) field('ms-'+key+'-'+i).value=v;
}
field('applyGroupName').value='Yeni ekip';
field('applyProposalNote').value='Saha testi';
field('applyInitialAcadNote').value='';
run("submitAcademicApplication(event)");
check("applications.length===4 && applications[0].students.length===2 && applications[0].status==='pending_admin'");
run("switchRole('admin');setTab('admin-approvals')");
check("byId('dynamicMain').innerHTML.includes('Yeni ekip')");
data='bad';
boot();
check('blocked && !saveState()');
assert.equal(data,'bad');
console.log(count+' kontrole ait sonuçlar başarılı.');
