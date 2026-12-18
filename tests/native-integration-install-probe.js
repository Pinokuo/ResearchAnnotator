/* Actual AddonManager upgrade in an isolated profile, never packaged. */
var _integrationInstallStartup=startup;
startup=async function(params){
    await _integrationInstallStartup({...params,rootURI:UI_UX_ROOT});
    setTimeout(async()=>{
        const report={checks:{},errors:[]};
        try{
            if(!Zotero.DataDirectory.dir.includes('researchannotator-native-workspace-'))throw Error('Not isolated');
            const {AddonManager}=ChromeUtils.importESModule('resource://gre/modules/AddonManager.sys.mjs');
            const before=await AddonManager.getAddonByID('researchannotator@pino');report.beforeVersion=before?.version;
            const file=Services.io.newURI(UI_UX_ROOT.slice(4,-2)).QueryInterface(Ci.nsIFileURL).file;
            const install=await AddonManager.getInstallForFile(file);report.candidateVersion=install.addon?.version;
            if(!report.candidateVersion?.includes('-dev.'))throw Error('Not a development candidate');
            await install.install();
            const after=await AddonManager.getAddonByID('researchannotator@pino');
            report.afterVersion=after?.version;report.checks.installedAndActive=after?.isActive&&after.version===report.candidateVersion;
            report.success=Object.values(report.checks).every(Boolean);
        }catch(error){report.errors.push(String(error));}
        await IOUtils.writeJSON(UI_UX_REPORT,report,{flush:true});Services.startup.quit(Ci.nsIAppStartup.eAttemptQuit);
    },2400);
};
