"""Adapter contract tests. No network, installed MCP, credentials or paid requests."""
import importlib.util
import io
import json
import sys
import types
import unittest
import urllib.error
from pathlib import Path
from unittest.mock import patch

SPEC = importlib.util.spec_from_file_location("researchannotator_adapter", Path(__file__).parents[1] / "tools/researchannotator_mcp.py")
ADAPTER = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(ADAPTER)


class AdapterTests(unittest.TestCase):
    def setUp(self):
        self.client = types.SimpleNamespace(get_local_write_credentials=lambda: ("synthetic-key", "synthetic-server", "fixture"))
        self.modules = patch.dict(sys.modules, {"zotero_mcp": types.SimpleNamespace(client=self.client)})
        self.modules.start()
        self.addCleanup(self.modules.stop)

    def opener(self, response=b'{"state":"completed"}'):
        class Response(io.BytesIO):
            pass
        return types.SimpleNamespace(open=lambda request, timeout: Response(response))

    def test_specific_grant_denials_preserve_safe_diagnostics_only(self):
        for code in ('integration_disabled', 'integration_expired', 'native_client_mismatch'):
            detail = json.dumps({'code': code, 'authenticatedClient': 'Acceptance client', 'expectedClient': 'Zotero MCP', 'key': 'must-not-return'}).encode()
            error = urllib.error.HTTPError(ADAPTER.ENDPOINT, 403, 'Forbidden', {}, io.BytesIO(detail))
            def opened(*args, **kwargs):
                raise error
            with patch.object(ADAPTER.urllib.request, 'build_opener', return_value=types.SimpleNamespace(open=opened)):
                result = ADAPTER.call('describe')
                self.assertEqual(result['code'], code)
                self.assertEqual(result['status'], 403)
                self.assertNotIn('key', result)
                self.assertEqual(result['authenticatedClient'], 'Acceptance client')

    def test_annotation_planner_is_scoped_and_always_dry_run(self):
        registered = {}
        class Registry:
            def tool(self, name):
                def deco(fn):
                    registered[name] = fn
                    return fn
                return deco
        calls = []
        native = types.SimpleNamespace(create_annotations=lambda *args, **kw: calls.append(kw) or [{'ok': True}])
        with patch.dict(sys.modules, {'zotero_mcp._context': types.SimpleNamespace(Context=object), 'zotero_mcp.tools.annotations': native}):
            ADAPTER.register(Registry())
            fn = registered['researchannotator_plan_annotations']
            with patch.object(ADAPTER, 'call', return_value={'error': 'outside scope'}):
                self.assertIn('error', json.loads(fn('OUTSIDE1', [{'page': 1, 'text': 'source'}], ctx=object())))
                self.assertEqual(calls, [])
            with patch.object(ADAPTER, 'call', return_value={'entries': []}):
                result = json.loads(fn('PDFTEST1', [{'page': 1, 'text': 'source'}], ctx=object()))
                self.assertTrue(result['dryRun'])
                self.assertTrue(calls[0]['dry_run'])
                self.assertEqual(calls[0]['existing'], 'skip')

    def test_safe_validation_codes_survive_adapter_without_raw_error_details(self):
        for code in ('scope_rejected','conflicting_location','unresolved_evidence','invalid_relationship_endpoints','invalid_schema'):
            detail = json.dumps({'code':code,'path':'evidence[0]','error':'private path secret key','payload':'sensitive'}).encode()
            error = urllib.error.HTTPError(ADAPTER.ENDPOINT,400,'Bad Request',{},io.BytesIO(detail))
            def opened(*args,**kwargs):raise error
            with patch.object(ADAPTER.urllib.request,'build_opener',return_value=types.SimpleNamespace(open=opened)):
                result=ADAPTER.call('preview',payload={})
                self.assertEqual(result['code'],code)
                self.assertEqual(result['path'],'evidence[0]')
                self.assertNotIn('private path',json.dumps(result))
                self.assertNotIn('payload',result)

    def test_no_authorization_does_not_make_a_request(self):
        self.client.get_local_write_credentials = lambda: (None, None, None)
        with patch.object(ADAPTER.urllib.request, "build_opener") as build:
            self.assertIn("authorization", ADAPTER.call("describe")["error"])
            build.assert_not_called()

    def test_headers_and_fixed_local_target(self):
        seen = []
        def opened(request, timeout):
            seen.append(request)
            return io.BytesIO(b'{"state":"completed"}')
        with patch.object(ADAPTER.urllib.request, "build_opener", return_value=types.SimpleNamespace(open=opened)) as build:
            self.assertEqual(ADAPTER.call("apply", payload={"requestID":"fixture"}, preview_digest="digest")["state"], "completed")
            self.assertEqual(len(seen), 1)
            self.assertEqual(seen[0].full_url, "http://127.0.0.1:23119/api/researchannotator/v1")
            self.assertEqual(seen[0].get_header("Zotero-api-key"), "synthetic-key")
            self.assertEqual(seen[0].get_header("Zotero-server-id"), "synthetic-server")
            self.assertEqual(json.loads(seen[0].data)["previewDigest"], "digest")
            self.assertEqual(build.call_args.args[0].proxies, {})
            self.assertIsNone(build.call_args.args[1].redirect_request(None, None, None, None, None, None))

    def test_oversized_request_never_sent(self):
        with patch.object(ADAPTER.urllib.request, "build_opener") as build:
            self.assertIn("limit", ADAPTER.call("preview", payload={"x":"x" * 270000})["error"])
            build.assert_not_called()

    def test_response_size_limit(self):
        with patch.object(ADAPTER.urllib.request, "build_opener", return_value=self.opener(b"x" * 270000)):
            self.assertIn("limit", ADAPTER.call("describe")["error"])

    def test_http_statuses_do_not_echo_private_response_text(self):
        for code in (400,401,403,404,412,413,428,500):
            with self.subTest(code=code):
                def opened(*args, **kwargs):
                    raise urllib.error.HTTPError(ADAPTER.ENDPOINT, code, "PRIVATE RESEARCH", {}, None)
                with patch.object(ADAPTER.urllib.request, "build_opener", return_value=types.SimpleNamespace(open=opened)):
                    result = ADAPTER.call("describe")
                    self.assertEqual(result["status"], code)
                    self.assertNotIn("PRIVATE", result["error"])

    def test_connection_failure_is_not_retried(self):
        count = []
        def opened(*args, **kwargs):
            count.append(1)
            raise OSError("private path and credentials")
        with patch.object(ADAPTER.urllib.request, "build_opener", return_value=types.SimpleNamespace(open=opened)):
            result = ADAPTER.call("apply", payload={"requestID":"fixture"})
            self.assertIn("operation status", result["error"])
            self.assertNotIn("credentials", result["error"])
            self.assertEqual(len(count), 1)

    def test_invalid_json_is_safe(self):
        with patch.object(ADAPTER.urllib.request, "build_opener", return_value=self.opener(b"not json")):
            self.assertIn("invalid", ADAPTER.call("describe")["error"])


if __name__ == "__main__":
    unittest.main()
