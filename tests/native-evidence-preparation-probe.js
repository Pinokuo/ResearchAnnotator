/* Read/preview/index-only acceptance; never grants scope or applies research writes. */
var _evidencePreparationStartup=startup;
startup=async function(params){await _evidencePreparationStartup({...params,rootURI:UI_UX_ROOT});setTimeout(async()=>{
 const report={checks:{},errors:[]};try{
 if(!Zotero.DataDirectory.dir.includes('researchannotator-native-workspace-'))throw Error('Not isolated');
 const g=AnnotaIntegration.requireGrant(),pdf=await AnnotaIntegration.target(g.library,'BJN82RIQ',g),before=pdf.getAnnotations().map(a=>({key:a.key,text:a.annotationText,comment:a.annotationComment}));
 const note=await AnnotaData.annotation(pdf.libraryID,'HTGSKV4F'),noteBefore=note.getNote(),storeBefore=JSON.stringify(AnnotaCardFields._store);
 const reader=await Zotero.Reader.open(pdf.id);for(let i=0;i<150&&!Annota.getPDFDocument(reader)?.getPageData;i++)await new Promise(r=>setTimeout(r,100));
 const indexing=await AnnotaIntegration.dispatch({action:'evidence',attachmentKey:pdf.key,index:true});await AnnotaInfrastructure.jobs.wait(indexing.jobID);
 let cursor=0,entries=[],r;do{r=await AnnotaIntegration.dispatch({action:'evidence',attachmentKey:pdf.key,offset:cursor});entries.push(...r.entries);cursor=r.nextOffset;}while(cursor!==null);
 report.checks.indexAvailable=r.indexStatus==='available';const passages=entries.filter(e=>e.kind==='passage');report.checks.discoverableVerifiedPassageIDs=passages.length>0&&passages.every(e=>e.evidence.passageID);report.checks.multiPageProtocol=passages.some(e=>e.evidence.pageIndex===0)&&passages.some(e=>e.evidence.pageIndex===1);
 const n=entries.find(e=>e.kind==='native'&&e.annotationKey==='BEYFBX2N');report.checks.existingValuesInspectable=n.fields.every(f=>typeof f.exists==='boolean');
 const fields=AnnotaIntegration.fields(await AnnotaData.annotation(pdf.libraryID,n.annotationKey)).filter(f=>g.fields.includes(f.id)&&['text','textarea','ai'].includes(f.type)).slice(0,2);
 const selected=passages.slice(0,Math.min(3,passages.length)),evidence=selected.map(e=>({id:e.evidence.id,attachmentKey:pdf.key,passageID:e.evidence.passageID}));
 const payload={version:1,requestID:'automated-preparation-preview',library:g.library,evidence,records:[{attachmentKey:pdf.key,annotationKey:n.annotationKey,fields:Object.fromEntries(fields.map(f=>[f.id,{value:selected.map(e=>'[[evidence:'+e.evidence.id+'|p. '+(e.evidence.pageIndex+1)+']]').join(' '),evidenceIDs:evidence.map(e=>e.id)}]))}],relationships:[]};
 const preview=await AnnotaIntegration.dispatch({action:'preview',payload});report.checks.multiPassagePreview=!!preview.previewDigest&&preview.evidence.length===selected.length;
 try{await AnnotaIntegration.dispatch({action:'evidence',attachmentKey:'M749IPXZ'});report.checks.excludedDenied=false;}catch(_){report.checks.excludedDenied=true;}
 report.checks.nativeAnnotationsUnchanged=JSON.stringify(before)===JSON.stringify(pdf.getAnnotations().map(a=>({key:a.key,text:a.annotationText,comment:a.annotationComment})));
 report.checks.managedNoteUnchanged=noteBefore===note.getNote();report.checks.structuredValuesUnchanged=storeBefore===JSON.stringify(AnnotaCardFields._store);report.success=Object.values(report.checks).every(Boolean);
 }catch(e){report.errors.push(String(e));}await IOUtils.writeJSON(UI_UX_REPORT,report,{flush:true});Services.startup.quit(Ci.nsIAppStartup.eAttemptQuit);
 },2800);};
