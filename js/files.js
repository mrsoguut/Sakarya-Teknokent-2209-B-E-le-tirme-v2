// Belgeler IndexedDB'de tutulur. localStorage yalnızca ad ve anahtarı içerir.
let pendingFile=null, removeFile=false, busy=false;
function selectAttachment(input){
  const file=input.files[0];
  if(!file)return;
  if(!/\.(pdf|docx|xlsx|pptx)$/i.test(file.name)||!file.size||file.size>10*1024*1024){
    input.value='';return notify('PDF veya Office belgesi seçin. En fazla 10 MB.',true);
  }
  pendingFile=file;removeFile=false;syncModalStudentInputs();renderApplyModalContent();
}
function fileStore(action,key,file){
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open('sau2209_documents',1);
    req.onupgradeneeded=()=>req.result.createObjectStore('files');
    req.onerror=()=>reject(req.error);
    req.onsuccess=()=>{
      const db=req.result;
      const tx=db.transaction('files',action==='get'?'readonly':'readwrite');
      const store=tx.objectStore('files');
      const result=action==='put'?store.put(file,key):action==='clear'?store.clear():store[action](key);
      tx.oncomplete=()=>{db.close();resolve(result.result)};
      tx.onabort=()=>{db.close();reject(tx.error)};
    };
  });
}
function download(blob,name){
  const link=document.createElement('a');
  link.href=URL.createObjectURL(blob);link.download=name;link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
}
async function getDocumentFile(id){
  const a=applications.find(x=>x.id===id);
  if(!a?.file || !(auth.role==='admin'||(auth.role==='academic'&&auth.userId===a.academicId)||
    (auth.role==='company'&&auth.userId===getTopic(a.topicId).companyId&&['approved_for_company','matched_by_company'].includes(a.status))))return;
  try{
    const blob=await fileStore('get',a.file.key);
    if(!blob)throw Error();
    download(blob,a.file.name);
  }catch{notify('Belge bu tarayıcıda bulunamadı.',true);}
}
