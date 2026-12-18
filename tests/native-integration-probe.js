/* Native authorization + HTTP + actual stores/notes. Synthetic isolated profile only. */
var _integrationStartup=startup;
startup=async function(params){
    await _integrationStartup({...params,rootURI:UI_UX_ROOT});
    setTimeout(async()=>{
        const report={version:Zotero.version,checks:{},errors:[]},pause=ms=>new Promise(r=>setTimeout(r,ms));
        const until=async(fn,label)=>{for(let i=0;i<300;i++){if(await fn())return;await pause(100);}throw Error('Timeout '+label);};
        let originalPalette,originalGlobals,key,server,originalPrompt;
        const base='http://127.0.0.1:23149';
        const call=async(action,payload,extra={})=>{
            const response=await Zotero.HTTP.request('POST',base+'/api/researchannotator/v1',{
                headers:{'User-Agent':'ResearchAnnotator Integration Test','Content-Type':'application/json','Zotero-Server-ID':server,'Zotero-API-Key':key,...extra},
                body:JSON.stringify(payload?{action,...payload}:{action}),successCodes:false,responseType:'text',errorDelayMax:0,noRetryOnThrottle:true
            });
            let body;try{body=JSON.parse(response.responseText);}catch(_){body={};}
            return {status:response.status,body};
        };
        try{
            if(!Zotero.DataDirectory.dir.includes('researchannotator-native-workspace-')||Zotero.Prefs.get('httpServer.port')!==23149)throw Error('Not the isolated API fixture');
            await until(()=>Annota.integration&&!Annota.integration.unavailable,'integration module');
            report.checks.endpointRegistered=Zotero.Server.Endpoints[AnnotaIntegration.route]===AnnotaIntegration.Endpoint;
            let root;await until(async()=>{root=await Zotero.HTTP.request('GET',base+'/api/',{headers:{'User-Agent':'ResearchAnnotator Integration Test'},successCodes:false,timeout:2000});return root.status===200;},'isolated native API ready');report.rootStatus=root.status;report.localAPIEnabled=Zotero.Prefs.get('httpServer.localAPI.enabled');server=root.getResponseHeader('Zotero-Server-ID');
            if(!server)throw Error('Native server identity missing');
            originalPrompt=Zotero.Server.LocalAPI._promptForAuthorization;
            // Only the isolated fixture's consent UI is simulated. Real native key creation/validation is used.
            Zotero.Server.LocalAPI._promptForAuthorization=async()=>({allow:true,remember:true});
            const auth=await Zotero.HTTP.request('POST',base+'/api/local/authorize',{headers:{'User-Agent':'ResearchAnnotator Integration Test','Content-Type':'application/json','Zotero-Server-ID':server},body:JSON.stringify({appName:'ResearchAnnotator Integration Test'}),responseType:'json'});
            key=auth.response.key;Zotero.Server.LocalAPI._promptForAuthorization=originalPrompt;
            report.checks.noGrantDenied=(await call('describe')).status===403;
            originalPalette=JSON.parse(JSON.stringify(AnnotaPalette.ensure()));originalGlobals=Annota.getGlobalFields();Annota.saveGlobalFields([]);
            const map=AnnotaPalette.map();map['image:#ffd400']={fields:'manual | Protocol | text',trigger:'manual',prompt:'',template:''};map['#ffd400']={fields:'manual | Protocol | text',trigger:'manual',prompt:'',template:''};AnnotaPalette.setMap(map);
            const main=Zotero.getMainWindow(),fixtures=PathUtils.join(PathUtils.parent(UI_UX_REPORT),'tests','fixtures');
            const passage=await IOUtils.readJSON(PathUtils.join(fixtures,'integration-known-position.json'));
            const parents=[],pdfs=[],annotations=[],notes=[];
            for(let i=0;i<3;i++){
                const parent=new Zotero.Item('journalArticle');parent.libraryID=Zotero.Libraries.userLibraryID;parent.setField('title','Integration synthetic '+i+' '+Date.now());await parent.saveTx();parents.push(parent);
                const pdf=await Zotero.Attachments.linkFromFile({file:PathUtils.join(fixtures,'chat-known-integration.pdf'),parentItemID:parent.id});pdfs.push(pdf);
                const annotation=await Zotero.Annotations.saveFromJSON(pdf,{key:Zotero.Utilities.generateObjectKey(),type:'highlight',color:'#ffd400',text:passage.text,comment:'Native Comment stays independent',pageLabel:'1',sortIndex:'00000|000000|00000',position:JSON.parse(JSON.stringify(passage.position)),tags:[{name:'integration-synthetic'}]});annotations.push(annotation);
                await Annota._syncPaperResearchNote({libraryID:pdf.libraryID,parentID:pdf.id,manualSync:true});
                const config=AnnotaInfrastructure.notes.pdfConfig(pdf,pdf.libraryID),note=await AnnotaData.annotation(pdf.libraryID,config.noteKey);note.setNote(note.getNote()+'<p>Personal synthetic tail.</p>');await note.saveTx();notes.push(note);
                if(i)await AnnotaInfrastructure.notes.configure({...config,mode:i===1?'manual':'static'});
            }
            main.Zotero_Tabs.select('zotero-pane');await main.ZoteroPane.selectItems(pdfs.map(a=>a.id));
            Zotero.Utilities.Internal.openPreferences(Annota.prefPaneID);let prefs;
            await until(()=>{const windows=Services.wm.getEnumerator(null);while(windows.hasMoreElements()){const w=windows.getNext();if(w.document.querySelector('[aria-label="Authorized native client name"]')){prefs=w;return true;}}},'integration settings');
            const client=prefs.document.querySelector('[aria-label="Authorized native client name"]'),section=client.closest('details');section.open=true;client.value='ResearchAnnotator Integration Test';for(const check of section.querySelectorAll('input[type="checkbox"]'))check.checked=true;
            const confirm=prefs.confirm;prefs.confirm=()=>true;try{[...section.querySelectorAll('button')].find(b=>b.textContent==='Allow selected PDFs').click();await until(()=>AnnotaIntegration.grant()?.attachments.length===3,'settings grant');}finally{prefs.confirm=confirm;}
            report.checks.settingsGrantWorks=AnnotaIntegration.grant().clientName==='ResearchAnnotator Integration Test';
            const described=await call('describe');report.checks.grantedDescribe=described.status===200&&described.body.scope.attachments.length===3;
            report.checks.invalidKeyDenied=(await call('describe',null,{'Zotero-API-Key':'not-valid'})).status===401;
            report.checks.wrongInstanceDenied=(await call('describe',null,{'Zotero-Server-ID':'wrong-instance'})).status===412;
            report.checks.browserOriginDenied=(await call('describe',null,{Origin:'https://example.invalid'})).status!==200;
            const field=Annota.annotationFields('#ffd400').find(f=>f.name==='manual'),library=AnnotaData.libraryIdentity(Zotero.Libraries.get(pdfs[0].libraryID));
            const payload={version:1,requestID:'native_'+Date.now(),library,evidence:annotations.map((a,i)=>({id:'native'+i,attachmentKey:pdfs[i].key,annotationKey:a.key})),records:annotations.map((a,i)=>({attachmentKey:pdfs[i].key,annotationKey:a.key,fields:{[field.id]:{value:'Reported protocol '+i+' [[evidence:native'+i+'|p. 1]]',evidenceIDs:['native'+i]}}})),relationships:[]};
            const previous=notes.map(n=>n.getNote()),keys=notes.map(n=>n.key);
            const preview=await call('preview',{payload});report.checks.previewAccepted=preview.status===200&&!!preview.body.previewDigest;
            if(!preview.body.previewDigest)throw Error('Preview rejected '+JSON.stringify(preview.body));
            const result=await call('apply',{payload,previewDigest:preview.body.previewDigest});report.apply=result.body;
            report.checks.applied=result.status===200&&result.body.state==='completed';
            report.checks.fieldsSaved=annotations.every((a,i)=>AnnotaCardFields.get(a).values.manual.startsWith('Reported protocol '+i));
            report.checks.automaticNoteUpdated=notes[0].getNote().includes('Reported protocol 0');
            report.checks.manualNoteUnchanged=notes[1].getNote()===previous[1];report.checks.staticNoteUnchanged=notes[2].getNote()===previous[2];
            report.checks.authoredContentPreserved=notes.every(n=>n.getNote().includes('Personal synthetic tail.'));
            report.checks.noteIdentitiesPreserved=notes.every((n,i)=>n.key===keys[i]);
            report.checks.nativeCommentsPreserved=annotations.every(a=>a.annotationComment==='Native Comment stays independent');
            report.checks.inlineNativeCitation=notes[0].getNote().includes('annotation='+annotations[0].key)&&!notes[0].getNote().includes('[[evidence:');
            const nativeCount=pdfs.map(p=>p.getAnnotations().length),replay=await call('apply',{payload,previewDigest:preview.body.previewDigest});
            report.checks.replayWithoutDuplicates=replay.body.replayed&&pdfs.every((p,i)=>p.getAnnotations().length===nativeCount[i]);
            const figure=await Zotero.Annotations.saveFromJSON(pdfs[1],{key:Zotero.Utilities.generateObjectKey(),type:'image',color:'#ffd400',comment:'Synthetic Figure 1 region',pageLabel:'1',sortIndex:'00000|000100|00000',position:{pageIndex:0,rects:[[70,300,250,420]]},tags:[]});
            const areaField=Annota.annotationFields(Annota.keyForItem(figure)).find(f=>f.name==='manual');
            const fp={version:1,requestID:payload.requestID+'figure',library,evidence:[{id:'figure1',attachmentKey:pdfs[1].key,annotationKey:figure.key}],records:[{attachmentKey:pdfs[1].key,annotationKey:figure.key,fields:{[areaField.id]:{value:'Synthetic region [[evidence:figure1|Fig. 1]]',evidenceIDs:['figure1']}}}],relationships:[]};
            const fpreview=await call('preview',{payload:fp}),fresult=await call('apply',{payload:fp,previewDigest:fpreview.body.previewDigest});
            report.checks.figureFieldsAssociated=fresult.body.state==='completed'&&AnnotaCardFields.get(figure).values.manual.includes('Fig. 1');
            const multi={version:1,requestID:payload.requestID+'multi',library,evidence:[payload.evidence[0],fp.evidence[0]],records:[{attachmentKey:pdfs[0].key,annotationKey:annotations[0].key,fields:{[field.id]:{value:'Multiple sources [[evidence:native0|p. 1]] and [[evidence:figure1|Fig. 1]]',expected:payload.records[0].fields[field.id].value,replace:true,evidenceIDs:['native0','figure1']}}}],relationships:[]};const mp=await call('preview',{payload:multi}),mr=await call('apply',{payload:multi,previewDigest:mp.body.previewDigest});report.checks.multipleInlineEvidence=mr.body.state==='completed'&&notes[0].getNote().includes('annotation='+figure.key)&&notes[0].getNote().includes('annotation='+annotations[0].key);
            const originReader=await Zotero.Reader.open(pdfs[0].id);await until(()=>originReader._internalReader?._primaryView?._iframeWindow,'source popup reader');
            await until(()=>originReader._internalReader._primaryView._iframeWindow.PDFViewerApplication?.pdfViewer?._pages?.[0]?.viewport,'source PDF page ready');
            const internal=originReader._internalReader,primary=internal._primaryView,into=value=>Components.utils.cloneInto(value,Components.utils.getGlobalForObject(internal));internal.setSelectedAnnotations(into([annotations[0].key]));primary._openAnnotationPopup();let anchor;
            await until(()=>{for(const doc of [originReader._iframeWindow.document,primary._iframeWindow.document]){anchor=[...doc.querySelectorAll('.annota-evidence-preview a')].find(a=>a.textContent==='Fig. 1');if(anchor)return true;}},'actual annotation popup evidence links');
            report.checks.actualPopupEvidenceLinks=true;anchor.click();
            await until(()=>Annota.findReaderFor(pdfs[1].id)?._internalReader?._state?.selectedAnnotationIDs?.includes(figure.key),'native figure selection');
            const reader=Annota.findReaderFor(pdfs[1].id);report.checks.clickedFigureNavigates=Zotero.Reader.getByTabID(main.Zotero_Tabs.selectedID)?.itemID===pdfs[1].id&&reader._internalReader._state.selectedAnnotationIDs.includes(figure.key);
            const control={check(){},progress:async()=>{}};const scope={kind:'attachments',library,keys:[pdfs[1].key]},source=(await AnnotaResearchChat.allSources(scope))[0];await AnnotaResearchChat.indexSource(source,control,{coordinates:true});
            const exactPassage=AnnotaResearchChat.index.documents[AnnotaResearchChat.key(source.ref)].passages.find(p=>p.position&&p.pageIndex===1);
            if(!exactPassage)throw Error('Native indexed source locations unavailable');
            const autoMap=AnnotaPalette.map();autoMap['#ffd400']={fields:'manual | Protocol | text\nsummary | External creation AI safeguard | ai | Do not run during integration capture',trigger:'auto',prompt:'',template:''};AnnotaPalette.setMap(autoMap);const aiBefore=AnnotaInfrastructure.jobs.list().filter(j=>j.type==='structured-ai').length;
            const cp={version:1,requestID:payload.requestID+'create',library,evidence:[{id:'indexed2',attachmentKey:pdfs[1].key,passageID:exactPassage.id}],records:[{attachmentKey:pdfs[1].key,create:{evidenceID:'indexed2',colorID:AnnotaPalette.resolve('#ffd400').id},fields:{[field.id]:{value:'Distributed protocol evidence [[evidence:indexed2|p. 2]]',evidenceIDs:['indexed2']}}}],relationships:[]};
            const pc=await call('preview',{payload:cp}),rc=await call('apply',{payload:cp,previewDigest:pc.body.previewDigest});report.checks.verifiedNativeCreation=rc.body.state==='completed'&&rc.body.records[0].created;
            const countAfterCreate=pdfs[1].getAnnotations().length;cp.requestID+='repeat';const repeatPreview=await call('preview',{payload:cp});const repeatResult=await call('apply',{payload:cp,previewDigest:repeatPreview.body.previewDigest});report.checks.creationReusesExisting=repeatResult.body.state==='completed'&&pdfs[1].getAnnotations().length===countAfterCreate;await pause(800);report.checks.noImplicitPaidGeneration=AnnotaInfrastructure.jobs.list().filter(j=>j.type==='structured-ai').length===aiBefore;
                        // Genuine user edit remains authoritative under a new external request.
            await AnnotaCardFields.saveValues(annotations[0],{manual:'Manual correction'});
            const changed=JSON.parse(JSON.stringify(payload));changed.requestID+='conflict';const secondPreview=await call('preview',{payload:changed});
            const conflict=await call('apply',{payload:changed,previewDigest:secondPreview.body.previewDigest});
            report.checks.manualValuePreserved=AnnotaCardFields.get(annotations[0]).values.manual==='Manual correction'&&conflict.body.records[0].fields[0].state==='conflict';
            const imported=await AnnotaData.export('research');const entry=imported.research.records.find(r=>r.key===annotations[0].key);
            for(const c of [...Object.values(entry.record.colors||{}),...Object.values(entry.record.colorConfigs||{})]){c.values||={};c.values.manual='Manual import protocol';c.valuesByID||={};c.valuesByID[field.id]='Manual import protocol';}
            const importPlan=await AnnotaData.preview(imported,{conflict:'incoming'});const importResult=await AnnotaData.apply(importPlan);report.checks.manualImportRefreshesAutomaticNote=!!importResult.notes&&notes[0].getNote().includes('Manual import protocol');
                        const bad=JSON.parse(JSON.stringify(payload));bad.requestID+='bad';bad.evidence[0].pageIndex=17;
            report.checks.conflictingPageRejected=(await call('preview',{payload:bad})).status===400;
            delete bad.evidence[0].pageIndex;bad.library={type:'local',id:'wrong-library'};
            report.checks.wrongLibraryRejected=(await call('preview',{payload:bad})).status===400;
            const network=JSON.parse(JSON.stringify(payload));network.requestID+='network';network.records=[];network.relationships=[{source:{kind:'annotation',library,key:annotations[0].key},target:{kind:'annotation',library,key:annotations[1].key},type:'supports',kind:'direct-support',explanation:'Synthetic evidence comparison for software testing, not a scientific result.',conditions:'Identical synthetic source',uncertainty:'Requires review',evidenceIDs:['native0','native1']}];
            const np=await call('preview',{payload:network}),nr=await call('apply',{payload:network,previewDigest:np.body.previewDigest});
            report.checks.networkUsesExistingReview=nr.body.relationships?.[0]?.state==='review-required';
            const suggestion=nr.body.relationships?.[0]?.id;
            report.checks.networkSuggestionPresent=!!AnnotaNetwork.state().suggestions[suggestion];if(suggestion){const relationID=await AnnotaNetwork.reviewSuggestion(suggestion,'accept');report.checks.reviewedNetworkRelationship=!!AnnotaNetwork.state().relationships[relationID];}
            Zotero.Server.LocalAPI._promptForAuthorization=async()=>({allow:true,remember:false});const once=await Zotero.HTTP.request('POST',base+'/api/local/authorize',{headers:{'User-Agent':'ResearchAnnotator Integration Test','Content-Type':'application/json','Zotero-Server-ID':server},body:JSON.stringify({appName:'ResearchAnnotator Integration Test'}),responseType:'json'});Zotero.Server.LocalAPI._promptForAuthorization=originalPrompt;report.checks.singleUseAuthorization=(await call('describe',null,{'Zotero-API-Key':once.response.key})).status===200&&(await call('describe',null,{'Zotero-API-Key':once.response.key})).status===401;
            const status=await call('operation',{requestID:payload.requestID});report.checks.receiptAvailable=status.body.replayed===false&&status.body.requestID===payload.requestID;
            if(await IOUtils.exists(UI_UX_REPORT+'.run-adapter')){
                await IOUtils.writeJSON(UI_UX_REPORT+'.adapter-ready',{library,pdfKey:pdfs[2].key,annotationKey:annotations[2].key,fieldID:field.id,expected:AnnotaCardFields.get(annotations[2]).values.manual},{flush:true});
                await until(()=>IOUtils.exists(UI_UX_REPORT+'.adapter-done'),'direct MCP adapter');
                const adapter=await IOUtils.readJSON(UI_UX_REPORT+'.adapter-done');report.directMCP=adapter;report.checks.directMCPAdapter=adapter.success===true;
            }
                        AnnotaIntegration.revoke();report.checks.extensionRevocationEnforced=(await call('describe')).status===403;
            await AnnotaIntegration.allowSelected({relationships:true,clientName:'ResearchAnnotator Integration Test'});
            await Zotero.Server.LocalAPI.clearAuthorizations();report.checks.nativeRevocationEnforced=(await call('describe')).status===401;
            report.persistence={requestID:payload.requestID,library,pdfKeys:pdfs.map(p=>p.key),annotationKeys:annotations.map(a=>a.key),noteKeys:keys,suggestionID:suggestion};
            report.success=Object.values(report.checks).every(Boolean);
        }catch(error){report.errors.push({message:String(error),stack:error.stack});}
        finally{
            if(originalPrompt)Zotero.Server.LocalAPI._promptForAuthorization=originalPrompt;
            AnnotaIntegration?.revoke();if(originalPalette)AnnotaPalette.save(originalPalette);if(originalGlobals)Annota.saveGlobalFields(originalGlobals);
            await IOUtils.writeJSON(UI_UX_REPORT,report,{flush:true});Services.startup.quit(Ci.nsIAppStartup.eAttemptQuit);
        }
    },2600);
};
