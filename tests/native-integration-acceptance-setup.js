/* User-operated ChatGPT acceptance fixture; isolated profile only, stays open. */
var _acceptanceStartup=startup;
startup=async function(params){
 await _acceptanceStartup({...params,rootURI:UI_UX_ROOT});
 setTimeout(async()=>{
  const report={checks:{},errors:[]};
  try{
   if(!Zotero.DataDirectory.dir.includes('researchannotator-native-workspace-')||Zotero.Prefs.get('httpServer.port')!==23119)throw Error('Wrong isolated profile or port');
   const statePath=PathUtils.join(Zotero.DataDirectory.dir,'live-acceptance.json');
   if(await IOUtils.exists(statePath))throw Error('Fixture already seeded; do not duplicate');
   await Zotero.Server.LocalAPI.clearAuthorizations();AnnotaIntegration.revoke();
   const map=AnnotaPalette.map();for(const k of ['#ffd400','image:#ffd400'])map[k]={fields:'protocol | Reported protocol | textarea\ninterpretation | Evidence interpretation | textarea\nlimitation | Limitations | text',trigger:'manual',prompt:'',template:''};AnnotaPalette.setMap(map);
   const base=await IOUtils.readUTF8(PathUtils.join(PathUtils.parent(UI_UX_REPORT),'acceptance-private-location.txt'));
   const pdfs=[],records=[];
   for(const letter of ['A','B','C','D','E']){
    const parent=new Zotero.Item('journalArticle');parent.libraryID=Zotero.Libraries.userLibraryID;parent.setField('title','RA Acceptance '+letter+' - SYNTHETIC ONLY');await parent.saveTx();
    const pdf=await Zotero.Attachments.linkFromFile({file:PathUtils.join(base,'pdfs','acceptance-'+letter+'.pdf'),parentItemID:parent.id});pdfs.push(pdf);
    const text='Figure 1 - synthetic region';
    const a=await Zotero.Annotations.saveFromJSON(pdf,{key:Zotero.Utilities.generateObjectKey(),type:'highlight',color:'#ffd400',text,comment:'Preserve this native Comment',pageLabel:'1',sortIndex:'00000|000400|00000',position:{pageIndex:0,rects:[[70,314,195,329]]},tags:[]});
    if(letter==='B')await AnnotaCardFields.saveValues(a,{limitation:'MANUAL: retain this existing value.'});
    await Annota._syncPaperResearchNote({libraryID:pdf.libraryID,parentID:pdf.id,manualSync:true});
    const config=AnnotaInfrastructure.notes.pdfConfig(pdf,pdf.libraryID),note=await AnnotaData.annotation(pdf.libraryID,config.noteKey);
    if(note){note.setNote(note.getNote()+'<p>USER AUTHORED: keep this paragraph in place.</p>');await note.saveTx();}
    records.push({letter,publicationKey:parent.key,attachmentKey:pdf.key,existingAnnotationKey:a.key,noteKey:note?.key});
   }
   const main=Zotero.getMainWindow();main.Zotero_Tabs.select('zotero-pane');await main.ZoteroPane.selectItems(pdfs.slice(0,4).map(p=>p.id));
   const grant=await AnnotaIntegration.allowSelected({relationships:true,replaceExisting:false,clientName:'Zotero MCP'});
   report.checks.isolatedProfile=true;report.checks.selectedSyntheticPDFs=grant.attachments.length===4;report.checks.unauthorizedEExcluded=!grant.attachments.includes(pdfs[4].key);report.checks.noMainData=true;
   report.library=grant.library;report.records=records;report.expires=grant.expires;report.success=Object.values(report.checks).every(Boolean);
   await IOUtils.writeJSON(statePath,report,{flush:true});
  }catch(e){report.errors.push(String(e));}
  await IOUtils.writeJSON(UI_UX_REPORT,report,{flush:true});
 },3000);
};
