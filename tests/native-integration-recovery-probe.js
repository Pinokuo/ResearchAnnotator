/* Real persisted-store/fault/restart tests in the synthetic isolated profile. */
var _integrationRecoveryStartup=startup;
startup=async function(params){
    await _integrationRecoveryStartup({...params,rootURI:UI_UX_ROOT});
    setTimeout(async()=>{
        const report={version:Zotero.version,checks:{},errors:[]},resume=UI_UX_REPORT.includes('RECOVERY_RESUME');
        const stateFile=PathUtils.join(Zotero.DataDirectory.dir,'integration-recovery-fixture.json');
        try{
            if(!Zotero.DataDirectory.dir.includes('researchannotator-native-workspace-'))throw Error('Not isolated');
            if(!resume){
                const prior=await IOUtils.readJSON(UI_UX_REPORT.replace('RECOVERY_PREP','FINAL')),p=prior.persistence;
                const library=AnnotaData.resolveLibrary(p.library),annotations=await Promise.all(p.annotationKeys.map(key=>AnnotaData.annotation(library.libraryID,key)));
                report.checks.nativeAnnotationsPersisted=annotations.every(a=>a?.isAnnotation?.()&&!a.deleted);
                report.checks.operationReceiptPersisted=AnnotaIntegration.operations()[p.requestID]?.state==='completed';
                const note=await AnnotaData.annotation(library.libraryID,p.noteKeys[0]);report.checks.noteIdentityAndUserContentPersisted=note?.getNote().includes('Personal synthetic tail.')&&note.getNote().includes('Manual import protocol');
                report.checks.evidenceMetadataPersisted=Object.keys(AnnotaEvidence.saved(annotations[1])).length>0;
                const suggestion=AnnotaNetwork.state().suggestions[p.suggestionID],relationship=AnnotaNetwork.state().relationships[suggestion?.relationshipID];
                report.checks.reviewedRelationshipPersisted=suggestion?.status==='accepted'&&relationship?.provenance?.kind==='ai-assisted';
                const main=Zotero.getMainWindow(),reader=await AnnotaNetwork.navigate(main,relationship.target);
                report.checks.relationshipNavigation=reader.itemID===annotations[1].parentID;
                report.checks.revokedPermissionsStayRevoked=!AnnotaIntegration.grant()&&await Zotero.Server.LocalAPI.getAuthorizationCount()===0;
                const palette=JSON.parse(JSON.stringify(AnnotaPalette.ensure())),pdf=await AnnotaData.annotation(library.libraryID,p.pdfKeys[1]);
                const map=AnnotaPalette.map();map['#ffd400']={fields:'recovery | Recovery field | text',trigger:'manual',prompt:'',template:''};AnnotaPalette.setMap(map);
                main.Zotero_Tabs.select('zotero-pane');await main.ZoteroPane.selectItem(pdf.id);await AnnotaIntegration.allowSelected({clientName:'ResearchAnnotator Integration Test'});
                const field=Annota.annotationFields('#ffd400').find(f=>f.name==='recovery'),ref=AnnotaResearchChat.ref(pdf),passage=AnnotaResearchChat.index.documents[AnnotaResearchChat.key(ref)].passages.find(p=>p.pageIndex===0&&p.position);
                const payload={version:1,requestID:'recovery_'+Date.now(),library:p.library,evidence:[{id:'recovery_evidence',attachmentKey:pdf.key,passageID:passage.id}],records:[{attachmentKey:pdf.key,create:{evidenceID:'recovery_evidence',colorID:AnnotaPalette.resolve('#ffd400').id},fields:{[field.id]:{value:'Recovered structured content',evidenceIDs:['recovery_evidence']}}}],relationships:[]};
                const preview=await AnnotaIntegration.prepare(payload),save=AnnotaCardFields.saveValues;
                let partial;AnnotaCardFields.saveValues=async function(item,patch,...args){if(Object.hasOwn(patch,'recovery'))throw Error('Synthetic interrupted field save');return save.call(this,item,patch,...args);};
                try{partial=await AnnotaIntegration.apply(payload,preview.previewDigest);}finally{AnnotaCardFields.saveValues=save;}
                report.checks.partialFailureReported=partial.state==='partial'&&partial.records[0].created&&partial.failures.length===1;
                const annotationKey=partial.records[0].annotationKey;
                report.checks.successfulNativeCreationRetained=!!await AnnotaData.annotation(library.libraryID,annotationKey);
                await IOUtils.writeJSON(stateFile,{palette,payload,previewDigest:preview.previewDigest,annotationKey,pdfKey:pdf.key,count:pdf.getAnnotations().length},{flush:true});
                report.checks.checkpointDurable=AnnotaIntegration.operations()[payload.requestID].records[0].state==='failed';
            }else{
                const saved=await IOUtils.readJSON(stateFile),library=AnnotaData.resolveLibrary(saved.payload.library),pdf=await AnnotaData.annotation(library.libraryID,saved.pdfKey);
                report.checks.interruptedReceiptPersisted=AnnotaIntegration.operations()[saved.payload.requestID]?.state==='partial';
                report.checks.nativeIdentityPersisted=!!await AnnotaData.annotation(library.libraryID,saved.annotationKey);
                const result=await AnnotaIntegration.apply(saved.payload,saved.previewDigest),item=await AnnotaData.annotation(library.libraryID,saved.annotationKey);
                report.checks.resumedSuccessfully=result.state==='completed';
                report.checks.noDuplicateAfterRestart=pdf.getAnnotations().length===saved.count&&result.records[0].annotationKey===saved.annotationKey;
                report.checks.structuredValueRecovered=AnnotaCardFields.get(item).values.recovery==='Recovered structured content';
                const again=await AnnotaIntegration.apply(saved.payload,saved.previewDigest);report.checks.resumedReplayIdempotent=again.replayed===true;
                AnnotaIntegration.revoke();AnnotaPalette.save(saved.palette);
            }
            report.success=Object.values(report.checks).every(Boolean);
        }catch(error){report.errors.push({message:String(error),stack:error.stack});}
        await IOUtils.writeJSON(UI_UX_REPORT,report,{flush:true});Services.startup.quit(Ci.nsIAppStartup.eAttemptQuit);
    },2600);
};
