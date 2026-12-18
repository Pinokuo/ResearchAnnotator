"""Direct FastMCP/native HTTP test. Only the agent-owned isolated fixture is allowed.

Pass the native report filename; no secret is printed or copied into the project.
This is not a normal ChatGPT/Secure Tunnel acceptance test.
"""
import asyncio
import importlib.util
import json
import os
from pathlib import Path
import sys
import time
import urllib.request


def main():
    root = Path(__file__).resolve().parents[1]
    report = root / sys.argv[1]
    location = json.loads((root / "native-workspace-test-location.json").read_text(encoding="utf-8-sig"))
    profile = Path(location["profile"]).resolve()
    if profile.name != "profile" or not profile.parent.name.startswith("researchannotator-native-workspace-"):
        raise SystemExit("Not an isolated profile")
    ready = Path(str(report) + ".adapter-ready")
    for _ in range(180):
        if ready.exists():
            break
        if report.exists():
            raise SystemExit("Native probe finished before adapter stage")
        time.sleep(1)
    else:
        raise SystemExit("Native adapter handshake unavailable")
    target = json.loads(ready.read_text())
    keys = json.loads((profile / "localAPIKeys.json").read_text())["keys"]
    key = next(entry["key"] for entry in reversed(keys) if entry["appName"] == "ResearchAnnotator Integration Test")
    with urllib.request.urlopen("http://127.0.0.1:23149/api/", timeout=5) as response:
        server_id = response.headers["Zotero-Server-ID"]
    os.environ["ZOTERO_LOCAL_API_KEY"] = key
    os.environ["ZOTERO_LOCAL_SERVER_ID"] = server_id
    os.environ["ZOTERO_LOCAL"] = "true"
    spec = importlib.util.spec_from_file_location("integration_adapter", root / "tools/researchannotator_mcp.py")
    adapter = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(adapter)
    adapter.ENDPOINT = "http://127.0.0.1:23149/api/researchannotator/v1"
    from zotero_mcp.server import mcp
    adapter.register(mcp)

    async def invoke(name, arguments):
        result = await mcp.call_tool(name, arguments)
        content = result.content if hasattr(result, "content") else result[0] if isinstance(result, tuple) else result
        return json.loads(next(block.text for block in content if hasattr(block, "text")))

    async def exercise():
        described = await invoke("researchannotator_describe", {})
        assert target["pdfKey"] in described["scope"]["attachments"]
        payload = {"version":1,"requestID":"direct_mcp_"+str(time.time_ns()),"library":target["library"],
                   "evidence":[{"id":"adapter_source","attachmentKey":target["pdfKey"],"annotationKey":target["annotationKey"]}],
                   "records":[{"attachmentKey":target["pdfKey"],"annotationKey":target["annotationKey"],"fields":{
                       target["fieldID"]:{"value":"Direct MCP verified transfer [[evidence:adapter_source|p. 1]]",
                                          "replace":True,"expected":target["expected"],"evidenceIDs":["adapter_source"]}}}],"relationships":[]}
        preview = await invoke("researchannotator_preview", {"payload":payload})
        result = await invoke("researchannotator_apply", {"payload":payload,"preview_digest":preview["previewDigest"]})
        assert result["state"] == "completed", result
        replay = await invoke("researchannotator_apply", {"payload":payload,"preview_digest":preview["previewDigest"]})
        assert replay["replayed"] is True
        receipt = await invoke("researchannotator_operation", {"request_id":payload["requestID"]})
        assert receipt["state"] == "completed"
        return {"success":True,"checks":5,"transport":"direct FastMCP + isolated native HTTP; not ChatGPT/tunnel"}

    result = {"success":False,"error":"Direct adapter execution failed"}
    try:
        result = asyncio.run(exercise())
    finally:
        Path(str(report)+".adapter-done").write_text(json.dumps(result))
    print(json.dumps(result))


if __name__ == "__main__":
    main()
