"""Read-only stdio/native preparation checks. No apply, grant, model or embedding calls."""
import asyncio,json,os,sys,urllib.request
from pathlib import Path
from mcp import ClientSession,StdioServerParameters
from mcp.client.stdio import stdio_client

def get(url):
    req=urllib.request.Request('http://127.0.0.1:23119/api/users/0/items/'+url,headers={'User-Agent':'ResearchAnnotator Preparation Test'})
    with urllib.request.urlopen(req) as response:return json.load(response)

async def main():
    base=Path(sys.argv[1]);state=json.loads((base/'state.json').read_text(encoding='utf-8-sig'))
    if 'researchannotator-native-workspace-' not in state['profile']:raise RuntimeError('Not isolated')
    checks={};before=get('BJN82RIQ/children');note=get('HTGSKV4F')
    params=StdioServerParameters(command=sys.executable,args=['-B',str(base/'run-adapter.py'),'serve','--transport','stdio'],env={**os.environ,'PYTHONDONTWRITEBYTECODE':'1'})
    with open(base/'evidence-preparation-mcp.log','w',encoding='utf-8') as err:
      async with stdio_client(params,errlog=err) as (r,w):
       async with ClientSession(r,w) as session:
        await session.initialize();tools=(await session.list_tools()).tools;names=[t.name for t in tools]
        checks['discoveryToolRegistered']='researchannotator_evidence' in names
        async def call(name,args):
            result=await session.call_tool(name,args)
            if result.is_error:raise RuntimeError('Tool failed: '+name)
            text=''.join(getattr(c,'text','') for c in result.content)
            return json.loads(text)
        a=await call('researchannotator_evidence',{'attachment_key':'BJN82RIQ'})
        if 'error' in a:raise RuntimeError(a['error'])
        checks['passagesDiscoverable']=any(e['kind']=='passage' for e in a['entries'])
        checks['valuesInspectable']=any(e['kind']=='native' and 'fields' in e for e in a['entries'])
        desc=await call('researchannotator_describe',{})
        checks['multiselectContractExplicit']='arrays' in desc['contract']['fieldValues']
        import pymupdf
        with pymupdf.open(base/'pdfs/acceptance-A.pdf') as doc:
            rects=[d['rect'] for d in doc[0].get_drawings() if abs(d['rect'].width-180)<.01 and abs(d['rect'].height-120)<.01]
            if len(rects)!=1:raise RuntimeError('Synthetic figure location ambiguous')
            rect=rects[0];spec={'page':1,'rect':[rect.x0/doc[0].rect.width,rect.y0/doc[0].rect.height,rect.width/doc[0].rect.width,rect.height/doc[0].rect.height],'comment':'Synthetic Figure 1 no-write plan'}
        result=await call('researchannotator_plan_annotations',{'attachment_key':'BJN82RIQ','specs':[spec]})
        checks['nativeFigureDryRun']=result.get('dryRun') is True and bool(result.get('plans')) and all(x.get('ok') for x in result['plans'])
        again=await call('researchannotator_evidence',{'attachment_key':'BJN82RIQ'})
        checks['fieldsAndEvidenceUnchanged']=a==again
    checks['nativeAnnotationsUnchanged']=before==get('BJN82RIQ/children')
    checks['managedNoteUnchanged']=note==get('HTGSKV4F')
    report={'transport':'automated stdio + native HTTP, NOT normal ChatGPT','checks':checks,'success':all(checks.values())}
    (base/'evidence-preparation-checks.json').write_text(json.dumps(report,indent=2))
    print(json.dumps(report))
    if not report['success']:raise SystemExit(1)

if __name__=='__main__':asyncio.run(main())
