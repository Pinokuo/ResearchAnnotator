"""Non-mutating Test 3 diagnostics. Reuses prepared native evidence; never applies."""
import copy,json,sys,hashlib,urllib.request
from pathlib import Path
base=Path(sys.argv[1]);state=json.loads((base/'state.json').read_text(encoding='utf-8-sig'))
if 'researchannotator-native-workspace-' not in state['profile']:raise RuntimeError('Not isolated')
from zotero_mcp import client
client.ZOTERO_MCP_CONFIG_PATH=base/'isolated-mcp-config.json'
sys.path.insert(0,str(Path(__file__).parents[1]/'tools'))
import researchannotator_mcp as adapter
payload=json.loads((base/'test3-valid-diagnostic-payload.json').read_text())
checks={};result=adapter.call('preview',payload=payload)
checks['validRelationshipOnlyPreview']=bool(result.get('previewDigest')) and result.get('relationships')==3 and result.get('records')==[]
checks['allNativeEvidenceExact']=len(result.get('evidence',[]))==5 and all(e['exact'] for e in result['evidence'])
(base/'test3-corrected-preview-result.json').write_text(json.dumps(result,indent=2))
for case,expected in [('excludedE','scope_rejected'),('conflictingPage','conflicting_location'),('unresolvedEvidence','unresolved_evidence'),('invalidTarget','invalid_target'),('malformedSchema','invalid_schema'),('publicationSupport','invalid_relationship_endpoints'),('inventedKind','invalid_relationship_kind')]:
 p=copy.deepcopy(payload);p['requestID']='diagnostic-network-'+case
 if case=='excludedE':p['evidence'][0]['attachmentKey']='M749IPXZ'
 if case=='conflictingPage':p['evidence'][0]['pageIndex']=999
 if case=='unresolvedEvidence':p['evidence'][0].pop('annotationKey');p['evidence'][0]['passageID']='missing-evidence-identity'
 if case=='invalidTarget':p['records']=[{'attachmentKey':'BJN82RIQ','annotationKey':'MISSING1','fields':{}}]
 if case=='malformedSchema':p['unexpected']='not allowed'
 if case=='publicationSupport':p['relationships'][0]['source']={'kind':'publication','library':p['library'],'key':'WZPW8XN3'}
 if case=='inventedKind':p['relationships'][0]['kind']='qualified-direct-support'
 r=adapter.call('preview',payload=p);checks[case]=r.get('status')==400 and r.get('code')==expected and 'previewDigest' not in r
baseline=json.loads((base/'test3-before-diagnostic-update.json').read_text())
checks['storesConfigAndCredentialsUnchanged']=all(hashlib.sha256(Path(p).read_bytes()).hexdigest()==sha for p,sha in baseline['files'].items())
for key,old in baseline['children'].items():
 req=urllib.request.Request('http://127.0.0.1:23119/api/users/0/items/'+key+'/children',headers={'User-Agent':'ResearchAnnotator Test3 Preservation'})
 with urllib.request.urlopen(req) as r:checks['preserved-'+key]=json.load(r)==old
report={'transport':'automated existing adapter/native HTTP, not normal ChatGPT','checks':checks,'success':all(checks.values())}
(base/'test3-native-diagnostic-checks.json').write_text(json.dumps(report,indent=2));print(json.dumps(report))
if not report['success']:raise SystemExit(1)
