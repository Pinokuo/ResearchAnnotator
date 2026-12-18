/* Separate synthetic schema fixture, no access to A-E or the main profile. */
var _schemaStartup=startup;
startup=async function(params){await _schemaStartup({...params,rootURI:UI_UX_ROOT});setTimeout(async()=>{
 const report={checks:{},errors:[]};try{
 if(!Zotero.DataDirectory.dir.includes('researchannotator-native-workspace-schema'))throw Error('Wrong schema fixture');
 Annota.saveGlobalFields([{id:'g_protocol_fixture',label:'Reusable protocol',type:'textarea',description:'Reported parameters as values; no parameter-specific fields'},{id:'g_theme_fixture',label:'Shared theme',type:'multiselect',options:['Interface','Durability'],description:'Cross-category theme'}]);
 let palette=AnnotaPalette.ensure(),first=palette.colors[0].hex,second=palette.colors[1].hex;
 const map=AnnotaPalette.map();map[first]={fields:'method | Method detail | text',trigger:'manual',prompt:'',template:''};map[second]={fields:'outcome | Measured outcome | text',trigger:'manual',prompt:'',template:''};map['image:'+first]={fields:'visual | Visual observation | text',trigger:'manual',prompt:'',template:''};AnnotaPalette.setMap(map);
 palette=JSON.parse(JSON.stringify(AnnotaPalette.ensure()));palette.colors[0].label='Preparation evidence';palette.colors[1].label='Measured findings';AnnotaPalette.save(palette);
 const parent=new Zotero.Item('journalArticle');parent.libraryID=Zotero.Libraries.userLibraryID;parent.setField('title','Additional schema fixture - software test only');await parent.saveTx();
 const pdf=await Zotero.Attachments.linkFromFile({file:PathUtils.join(PathUtils.parent(UI_UX_REPORT),'tests','fixtures','chat-known-integration.pdf'),parentItemID:parent.id});
 const a=await Zotero.Annotations.saveFromJSON(pdf,{key:Zotero.Utilities.generateObjectKey(),type:'highlight',color:first,text:'Synthetic protocol: plasma for 5 minutes at 30 W.',comment:'Keep native Comment',pageLabel:'1',sortIndex:'00000|000000|00000',position:{pageIndex:0,rects:[[72,690,360,710]]},tags:[]});
 await AnnotaCardFields.saveValues(a,{g_protocol_fixture:'MANUAL: retain reusable protocol value',g_theme_fixture:['Interface']});
 const main=Zotero.getMainWindow();await main.ZoteroPane.selectItems([pdf.id]);const grant=await AnnotaIntegration.allowSelected({clientName:'Schema fixture client'});
 const desc=await AnnotaIntegration.dispatch({action:'describe'}),method=desc.definitions.find(c=>c.hex===first),result=desc.definitions.find(c=>c.hex===second);
 report.checks.semanticRenamesExposed=method.label==='Preparation evidence'&&result.label==='Measured findings';
 report.checks.persistentFieldsAcrossCategories=[method,result].every(c=>c.fields.some(f=>f.id==='g_theme_fixture'&&f.scope==='global'&&f.persistent));
 report.checks.configuredOptionsAndDescription=method.fields.some(f=>f.id==='g_theme_fixture'&&f.options.join(',')==='Interface,Durability'&&f.description==='Cross-category theme');
 report.checks.highlightImageApplicability=method.fields.some(f=>f.label==='Visual observation'&&f.annotationType==='image')&&!method.fields.some(f=>f.label==='Method detail'&&f.annotationType==='image');
 a.annotationColor=second;await a.saveTx();report.checks.persistentValuesSurviveCategoryChange=AnnotaCardFields.get(a).values.g_protocol_fixture==='MANUAL: retain reusable protocol value'&&AnnotaCardFields.get(a).values.g_theme_fixture[0]==='Interface';
 const discovery=await AnnotaIntegration.dispatch({action:'evidence',attachmentKey:pdf.key});const native=discovery.entries.find(e=>e.annotationKey===a.key);
 report.checks.applicableValuesAndSemanticCategory=native.category.id===result.id&&native.fields.some(f=>f.id==='g_theme_fixture'&&f.value[0]==='Interface')&&!native.fields.some(f=>f.label==='Method detail');
 const schemaBefore=JSON.stringify([Annota.globalFieldConfig(),AnnotaPalette.ensure()]);let rejected=0;for(const action of ['createField','setOptions','renameCategory','assignPersistentField'])try{await AnnotaIntegration.dispatch({action});}catch(_){rejected++;}
 report.checks.schemaChangesUnavailable=rejected===4&&schemaBefore===JSON.stringify([Annota.globalFieldConfig(),AnnotaPalette.ensure()]);
 report.checks.nativeCommentPreserved=a.annotationComment==='Keep native Comment';AnnotaIntegration.revoke();report.success=Object.values(report.checks).every(Boolean);
 }catch(e){report.errors.push(String(e));}await IOUtils.writeJSON(UI_UX_REPORT,report,{flush:true});Services.startup.quit(Ci.nsIAppStartup.eAttemptQuit);
 },2600);};
