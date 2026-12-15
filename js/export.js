// Yerel XLSX. Hücreler veri tipine göre sayı veya sabit metin olarak yazılır.
const utf8=s=>new TextEncoder().encode(s);
function archive(files){
  const parts=[],index=[];
  function record(...fields){
    const bytes=new Uint8Array(fields.reduce((n,[size])=>n+size,0)),view=new DataView(bytes.buffer);
    let offset=0;
    for(const [size,n] of fields){view['setUint'+(8*size)](offset,n,true);offset+=size;}
    return bytes;
  }
  let pos=0;
  for(const [name,text] of Object.entries(files)){
    const data=typeof text==="string"?utf8(text):text,filename=utf8(name);
    let crc=-1;
    for(const b of data){
      crc^=b;
      for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);
    }
    const fields=[[2,20],[2,0],[2,0],[2,0],[2,33],[4,~crc],[4,data.length],[4,data.length],[2,filename.length],[2,0]];
    const local=record([4,0x04034b50],...fields);
    parts.push(local,filename,data);
    index.push(record([4,0x02014b50],[2,20],...fields,[2,0],[2,0],[2,0],[4,0],[4,pos]),filename);
    pos+=local.length+filename.length+data.length;
  }
  const n=index.length/2;
  return new Blob([...parts,...index,record([4,0x06054b50],[4,0],[2,n],[2,n],[4,index.reduce((s,a)=>s+a.length,0)],[4,pos],[2,0])],
    {type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
}
function workbook(d){
  const ns='http://schemas.openxmlformats.org/',sheet=ns+'spreadsheetml/2006/main',doc=ns+'officeDocument/2006/relationships';
  const rel=(type,path)=>`<Relationships xmlns="${ns}package/2006/relationships"><Relationship Id="rId1" Type="${doc}/${type}" Target="${path}"/></Relationships>`;
  const rows=[['','Sakarya Teknokent · 2209-B  |  '+d.title],[d.filter,new Date().toLocaleDateString('tr-TR')],...d.metrics.map(m=>m.slice(1)),[],d.head,...d.rows];
  const xml=rows.map((line,i)=>`<row r="${i+1}" ht="${i===0?58:i===10?10:i===11?30:i>11?54:i===1?36:22}" customHeight="1">${line.map((v,j)=>{
    const style=i===0?(j?1:3):i===11?5:i<10?(j?6:2):i%2?4:3;
    const id=String.fromCharCode(65+j)+(i+1);
    return typeof v==='number'?`<c s="${style}" r="${id}"><v>${v}</v></c>`:`<c s="${style}" r="${id}" t="inlineStr"><is><t>${escapeHtml(v).replace(/[\x00-\x08\x0B-\x1F]/g,'')}</t></is></c>`;
  }).join('')}</row>`).join('');
  return archive({
    ...bookBrand,'xl/media/image1.png':Uint8Array.from(atob(bookLogo),c=>c.charCodeAt(0)),
    '[Content_Types].xml':`<Types xmlns="${ns}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/><Override PartName="/xl/drawings/drawing1.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/></Types>`,
    '_rels/.rels':rel('officeDocument','xl/workbook.xml'),
    'xl/workbook.xml':`<workbook xmlns="${sheet}" xmlns:r="${doc}"><sheets><sheet name="2209-B" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    'xl/_rels/workbook.xml.rels':rel('worksheet','worksheets/sheet1.xml').replace('</Relationships>',`<Relationship Id="rId2" Type="${doc}/styles" Target="styles.xml"/></Relationships>`),
    'xl/worksheets/sheet1.xml':`<worksheet xmlns:r="${doc}" xmlns="${sheet}"><cols><col min="1" max="6" width="42" customWidth="1"/></cols><sheetData>${xml}</sheetData><autoFilter ref="A12:${String.fromCharCode(64+d.head.length)}${rows.length}"/><mergeCells count="1"><mergeCell ref="B1:${String.fromCharCode(64+d.head.length)}1"/></mergeCells><drawing r:id="rId1"/></worksheet>`
  });
}
const exportData=()=>activeTab==='dashboard'?reportData({},'topics'):reportData();
function exportExcel(){download(workbook(exportData()),'2209B-'+(activeTab==='dashboard'?'topics':reportView)+'.xlsx');}

// Tarayıcının PDF yazıcısı metin seçimini ve Türkçe karakterleri korur.
async function exportPDF(){
  const d=exportData();
  const page=document.createElement('section');
  page.id='printout';
  page.innerHTML=`<div class="reportBrand"><img src="assets/brand6.png" width="170" alt="Sakarya Teknokent"><strong>2209-B · Proje Eşleştirme Platformu</strong></div><h3>${d.title} · ${new Date().toLocaleDateString('tr-TR')}</h3><p>${escapeHtml(d.filter)}</p>
  <div class="metrics">${d.metrics.map(([,name,n])=>`<div>${name}<br><b>${n}</b></div>`).join('')}</div>
  <table><thead><tr>${d.head.map(h=>`<th>${escapeHtml(h)}</th>`).join('')}</tr></thead>
  <tbody>${d.rows.map(r=>`<tr>${r.map(v=>`<td>${escapeHtml(v)}</td>`).join('')}</tr>`).join('')}</tbody></table><div class="stripe"></div>`;
  byId('printout')?.remove();document.body.append(page);
  const img=page.querySelector("img");if(!img.complete)await new Promise(done=>{img.onload=img.onerror=done});
  if(!page.isConnected)return;
  document.body.classList.add('printMode');
  window.addEventListener('afterprint',()=>{page.remove();document.body.classList.remove('printMode')},{once:true});
  window.print();
}
