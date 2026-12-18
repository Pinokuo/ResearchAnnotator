const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),vm=require('vm');
const source=fs.readFileSync(path.join(__dirname,'../src/bootstrap.js'),'utf8');
const start=source.indexOf('async httpJSON('),end=source.indexOf('\n\t},',start);
function service(error,provider='ollama'){
    const context={Zotero:{HTTP:{request:async()=>{throw error;}}},AnnotaData:{redact:s=>s.replaceAll('synthetic-secret','[credential omitted]')}};
    vm.createContext(context);const api=vm.runInContext('({'+source.slice(start,end+3)+'})',context);api.provider=()=>provider;return api;
}
test('provider timeout retains a distinct actionable error without echoing source or credentials',async()=>{const api=service({name:'TimeoutException',message:'timed out synthetic-secret private research'});await assert.rejects(api.httpJSON('http://localhost',{},{}),e=>e.code==='timeout'&&e.status===0&&/timed out/.test(e.message)&&!e.message.includes('private')&&!e.message.includes('secret'));});
test('connection failure is not reduced to HTTP question mark',async()=>{const api=service({name:'UnexpectedStatusException',message:'private file path'});await assert.rejects(api.httpJSON('http://localhost',{},{}),e=>e.code==='connection-failed'&&/running/.test(e.message)&&!e.message.includes('HTTP ?'));});
test('missing-model response has model-specific guidance',async()=>{const api=service({xmlhttp:{status:404,responseText:'{"error":"model test:7b not found"}'}});await assert.rejects(api.httpJSON('http://localhost',{},{}),/pick an installed model/);});
test('generic HTTP 404 points to endpoint verification rather than asserting a missing model',async()=>{const api=service({xmlhttp:{status:404,responseText:'404 page not found'}});await assert.rejects(api.httpJSON('http://localhost',{},{}),e=>/provider URL\/path/.test(e.message)&&!/pick an installed/.test(e.message));});
test('provider error messages redact configured credentials',async()=>{const api=service({xmlhttp:{status:401,responseText:'{"error":"synthetic-secret is invalid"}'}},'openai');await assert.rejects(api.httpJSON('http://localhost',{},{}),e=>e.status===401&&!e.message.includes('synthetic-secret'));});
