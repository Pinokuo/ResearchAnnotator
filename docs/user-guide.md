# ResearchAnnotator user guide

## Development refinement: relationship evidence and notes

In the new development candidate, click an underlined Network evidence excerpt to
open its original annotation. Publication/page information appears when available.
Repeated references appear once with their roles. Accept and Reject stay direct;
More actions contains secondary editing/deletion. Acceptance records human review,
not proof that a scientific claim is correct.

To include accepted relationships in an ordinary publication note, open Workspace
> Notes, manage its configuration and enable **Accepted research relationships
(optional)** in the existing content settings. Save; use explicit Update for Manual
notes. Automatic notes refresh with Network changes; Static notes remain fixed.
The same stored relationship renders directionally in both publication notes.
Pending/rejected proposals are excluded. Existing ordinary notes default to off.
This refinement is not part of the published 2.43.0-beta.1 package.

Start with one publication and a disposable copy of a PDF before applying bulk changes. The screenshots show the actual packaged beta in isolated Zotero with synthetic data. Chat responses shown are simulated; no scientific result or real-model performance is implied.

Navigation: [Colors](#1-configure-your-annotation-vocabulary) · [Fields and Review](#2-read-highlight-and-review) · [Workspace and Mapper](#3-search-your-research) · [Notes](#4-create-and-manage-notes) · [Chat](#5-ask-source-grounded-questions) · [Capture](#6-capture-evidence-and-generate-a-note) · [Network](#7-organize-research-relationships) · [Settings](#9-settings-reference).

## 1. Configure your annotation vocabulary

**What it does:** semantic colors give highlights research meanings such as Method, Finding or Limitation; the displayed label can change without changing stored identities.

**How to use it**

1. Open ResearchAnnotator settings → Colors; expand Add Color, choose a hex/color and semantic name, then Add Color.
2. Expand the color to configure Highlights or Areas and fields; Save changes.
3. Use Rename and Up/Down beside a color. Keyboard focus plus arrow reorder is available. Choose Color Label Layout to change popup presentation.
4. Archive Color hides it from ordinary use; Restore Color returns the same identity. The × action audits usage before offering safe deletion or reassignment. Review its confirmation; do not delete an active research category casually.

![Semantic labels in the actual highlight-creation popup](assets/screenshots/semantic-highlight.png)

**Expected result:** the PDF popup displays your semantic labels; creating or recoloring a native annotation uses the chosen category. The screenshot demonstrates Wrap; all five modes remain selectable.

Open ResearchAnnotator settings → Colors. Give each color a semantic name, choose its hex color and configure Highlights/Areas and fields. Global fields apply across colors; color-specific fields belong to that configuration. Save changes.

![Color settings](assets/screenshots/settings.png)

Use manual field types appropriate to your data, including categorical choices, multi-select values and checkboxes. Written by AI fields display their labels before generation and show Not generated yet when empty. AI fields are read-only in ordinary manual editing. Native Zotero Comment remains separate.

When AI fields exist, choose **AI Generation Trigger**:

- **Automatic:** queues missing AI fields when an annotation is created. Completed results are retained.
- **Manual:** use Generate AI Fields when you want generation.

Failed fields expose Retry in either mode. Changing instructions does not regenerate completed historical values. Use explicit batch workflows for missing historical fields. Automatic mode can incur provider costs when creating annotations; check it before a large session.

Color Label Layout offers Single Row, Wrap, Stacked, Slanted and Vertical. Research Note Order controls default grouping/order. Advanced inherited settings remain secondary compatibility tools; do not edit raw schemas without a backup.

## 2. Read, highlight and review

**What it does:** manual and AI fields add reusable research information while native Comments and Tags remain independent.

**How to use it**

1. In the expanded color editor, choose + Add field or a starter template. Set its label and manual type, or Written by AI with instructions; Save changes. Global Fields applies across colors.
2. If AI fields exist, select Automatic or Manual under AI Generation Trigger and save. Start with Manual if you want to control each request.
3. Highlight original PDF text. Open the annotation's field controls, enter manual information and save. For a manual AI field choose Generate AI Fields; for failure use that field's Retry.
4. Reopen the annotation and check its saved values. Add native Comments/Tags through Zotero without treating them as structured field values.

![Actual color-field editor and Automatic/Manual trigger](assets/screenshots/fields-trigger.png)

**Expected result:** configured labels remain visible before generation; successful values persist, completed AI values are not routinely regenerated and native Comments/Tags remain intact.

![Before generation: manual value, original Comment/Tags and ungenerated AI field](assets/screenshots/fields-before-generation.png)

![After generation: actual local instruct-model result with the manual value and native data retained](assets/screenshots/fields-after-generation.png)

*These actual beta screenshots use a synthetic PDF and the already installed local qwen2.5:7b model. The native check confirms AI persistence and retention of the manual value, Comment and Tags. The current beta also displays Retry outside failed-field states; that is a documented UI limitation, not a reason to regenerate completed fields. The screenshot does not claim that visibility problem is fixed.*

Open a PDF in Zotero, select original text and choose a semantic color. Complete manual fields without replacing native Comments. Reopen an annotation to inspect saved fields. Use the independent Annotation Review toolbar button to identify missing configured values and distinguish missing, failed and outdated AI values. Retry or explicitly generate only what is needed.

Archive a color to remove it from ordinary use while preserving history. Permanent deletion is restricted by usage checks. Reassignment preserves stable historical field data; recoloring is not a field migration.

## 3. Search your research

**What it does:** Workspace brings annotation search, note creation/management, reusable searches, jobs and research relationships into one window.

**How to use it**

1. Click Research Workspace or use its Tools entry. Explorer: choose scope, enter words/filters and Search; expand a result for details/navigation.
2. Save a useful query, then open Saved Searches to manage/reopen it. Notes creates and manages notes; Activity shows jobs; Network organizes research entities.
3. Switch tabs without closing the window. Reopening Workspace focuses its existing window.

![Explorer search and result cards](assets/screenshots/explorer.png)

**Expected result:** matching annotations appear as cards with publication metadata; navigation opens original evidence. The test library contains repeated fixture entries; this is not a recommended research naming scheme.

<details><summary>Saved Searches, Activity and Network screenshots</summary>

![Saved Searches](assets/screenshots/saved-searches.png)

![Activity jobs](assets/screenshots/activity.png)

![Network sections](assets/screenshots/network.png)

</details>

### Bulk Highlight Color Mapper

**What it does:** maps existing editable Zotero highlight colors to semantic categories in a recoverable batch.

**How to use it**

1. Select the PDFs you intend to change. In Explorer → Bulk Actions → Map Highlight Colors, choose the source scope.
2. Scan highlights. Review original hex groups, examples and counts. Similar RGB grouping is optional; skip existing semantic assignments is enabled by default.
3. Include wanted groups and choose destination semantic colors. Preview mapping and check how many annotations/PDFs will change.
4. Apply mapping and confirm. Monitor Activity for progress or supported cancellation/resume.
5. Refresh mapping history, select the operation and use Undo if needed. Review reported conflicts rather than replacing newer user edits.

![Actual mapper scan, groups and preview](assets/screenshots/mapper.png)

**Expected result:** only selected native annotation colors change; Comments, Tags and structured history remain. No AI request or PDF rewrite occurs.

<details><summary>Actual preview, application history and Undo result</summary>

![Preview one synthetic highlight before applying](assets/screenshots/mapper-preview.png)

![Applied mapping with its Undo action in operation history](assets/screenshots/mapper-applied-undo.png)

![Undo reports the unchanged highlight restored](assets/screenshots/mapper-undone.png)

</details>

*This isolated final-beta sequence passed native apply, Undo, retained Comment and no-AI-request checks. The history contains older synthetic test operations; use the correct operation row in your own library. Newer edits are preserved as conflicts rather than indiscriminately reverted.*

Open Research Workspace → Explorer. Choose scope, enter search text and add field/color filters as needed. Inspect annotation results and use their navigation actions. Save a useful query in Saved Searches, then reopen it later. Background jobs appear in Activity, including failures and available pause/resume/cancel controls.

Bulk Actions → Map Highlight Colors scans native annotation colors. Review original colors/counts/examples, choose targets, preview and confirm. Library-wide scope needs extra care. Mapping changes native annotation colors without changing PDF bytes or requesting AI. Undo is available from mapping history; newer edits become conflicts rather than being overwritten. Exposed external annotations are excluded. Embedded annotations not exposed by Zotero cannot be reliably counted; use Zotero's own import workflow on a copy if needed.

## 4. Create and manage notes

**What it does:** compiles selected original highlights and fields into managed research notes while preserving authored blocks and stable note identity.

**How to use it**

1. In Notes choose a note type, source scope and content. Keep optional metadata off unless wanted.
2. Inspect destination and Preview, then Generate or update.
3. Switch to Manage existing notes to edit the selected configuration, title, destination or mode. Automatic refreshes on supported changes, Manual waits for explicit update and Static avoids routine refresh; explicit Apply/Reset ordering still rebuilds once.
4. Expand Research Note Order on an individual note to reorder its semantic groups. Apply or Reset; inspect authored content afterward.
5. Delete through management only when intended: management stops persistently. Use Recreate / Resume management to explicitly generate again. Use repair/restoration maintenance only with its backup and preview.

![Guided Notes start screen](assets/screenshots/notes-create.png)

![Note destination preview controls](assets/screenshots/note-destination.png)

![Managed note and retained authored paragraph in native Zotero](assets/screenshots/note-light.png)

**Expected result:** a linked quotation, populated Comments/fields and genuine authored content coexist. Screenshot filenames do not determine the host theme; native chrome may be dark while the editor page is light.

<details><summary>Per-note ordering and management controls</summary>

![Per-note color ordering](assets/screenshots/note-order.png)

![Existing-note mode management](assets/screenshots/notes-management.png)

</details>

In Notes, use the creation workflow: choose By Publication, By Field, By Color or From Saved Search; choose scope; configure content; preview; generate/update. Contextual Network and other entry points preserve additional note modes. Advanced controls are secondary.

PDF notes use the parent publication title and retain their PDF association. Multiple attachments have independent managed identities. Other notes use field/value, semantic color, saved search or research context. Titles do not determine identity. Existing user-edited titles are preserved.

For non-PDF notes, preview the destination: library root, collection membership or child note of a publication. A collection is membership, not a parent item. Default, Ask every time and Remember last policies are available. Updates keep the current destination; use explicit Move to change it within supported library semantics. Unavailable destinations require a new valid selection rather than silent cross-library redirection.

Generated entries show linked quotations, semantic indicators, native Comments and populated fields. Extra metadata is optional. Authored paragraphs and rich blocks stay anchored relative to generated entries. When sorting or deleting neighbors, inspect the result: preservation is a positioning policy, not a guarantee that an arbitrary new sort can keep every old adjacency.

Use Manage existing notes for contextual configuration, title/destination changes, synchronization mode and per-note color order. Apply/Reset order is an explicit rebuild even for a Static note. Deleting a managed note stops its management persistently. Choose Recreate / Resume management only when you want it back. Repair/restoration are maintenance actions with recoverable backups; inspect previews and retain backups. Ordinary user blockquotes must not be removed indiscriminately.

## 5. Ask source-grounded questions

**What it does:** retrieves selected original PDF passages and supplies them to your configured generation model, with evidence references you can inspect.

**How to use it**

1. Open Research Chat. In Sources choose/search publications or PDFs and inspect their coverage.
2. Index selected sources. Keep Keyword only for the first question; it needs no embedding model.
3. Choose the generation model through provider/model settings. Ask a focused question, wait for the job and open a numbered inline citation.
4. Inspect its original excerpt and Open in PDF. Use Retrieval diagnostics if coverage or the answer is insufficient. Optional semantic/hybrid setup is in [Local AI setup](local-ai.md).

![Source scope and indexed coverage](assets/screenshots/chat-sources.png)

**Expected result:** answers cite supplied passages and distinguish source findings from interpretation. The response shown below is deterministic test output, not an actual local-model quality demonstration.

Open Research Chat from its independent toolbar button. Choose sources: current PDF/publication, selected publications, collection (optionally subcollections), library or custom selection. Search and select individual PDFs; publications may have multiple attachments. Inspect available/indexed/missing status.

Index selected sources locally before asking. Start in **Keyword only** mode: an embedding model is not required. Choose a generation provider separately. Ask a focused question using terminology likely to appear in the papers. Follow-ups retain conversation sources and retrieve new passages as needed.

![Answer and validated inline citations](assets/screenshots/chat-answer.png)

Open a citation to inspect publication, attachment, page and original excerpt, then Open in PDF. Reliable locations support passage navigation; otherwise navigation is to a page with the excerpt for reference. No highlight is created merely to navigate. A valid evidence ID does not prove that an interpretation is scientifically correct.

![Citation passage preview](assets/screenshots/chat-passage.png)

Use Expand for the full-size Chat window and Return to sidebar to switch back. Both views share conversations, sources and jobs. Reopening a conversation preserves citations, but changed/unavailable PDFs may prevent old locations from resolving safely.

Open secondary Retrieval diagnostics to see source coverage, retrieved passages, supplied evidence, failures and budget omissions. No indexed evidence, no matches and generation failure are different problems. Library scope never guarantees an exhaustive literature review.

## 6. Capture evidence and generate a note

**What it does:** converts validated original passages into native highlights, with common structured assignments if chosen.

**How to use it**

1. Open Capture Evidence for a citation or answer, select wanted passages and review existing matches.
2. Choose a common color and applicable fields; inspect conflict choices and the explicit missing-AI option.
3. Confirm, monitor Activity and review partial results. Use operation-level Undo where available; subsequent edits are preserved as conflicts.

![Original passage selection and shared assignments](assets/screenshots/chat-capture.png)

**Expected result:** resolvable original text becomes native Zotero highlights or reuses existing matches, with no duplicate highlights on repeated capture. Unresolved locations remain reported exceptions.

Capture one citation, selected citations or all cited evidence from an answer. Preview unique original passages, publications/PDFs, existing matches and unresolved locations. Exclude unwanted passages; choose a common color and applicable manual fields. Edit any suggested values before confirmation.

Matching existing annotations are reused by default. Preserve, merge where supported or explicitly replace conflicting values; never assume capture will safely overwrite them. Exact coordinates and unchanged document fingerprints are required for new highlights. Unresolved passages are reported separately, and the source PDF is not modified.

AI generation is an explicit capture option: review how it interacts with the color's Automatic/Manual trigger before confirmation. Operation history supports recoverable progress, partial results, restart and safe Undo. Undo removes newly created annotations or restores owned changes only where subsequent edits do not conflict; it does not indiscriminately delete pre-existing highlights.

Use Generate Note for a managed cross-publication note when appropriate. Optional research-question association and stable provenance connect captured evidence to the same shared Explorer, Notes, Review and Network data.

## 7. Organize research relationships

**What it does:** links annotations/publications through research relationships, topics and questions without treating interpretive links as original evidence.

**How to use it**

1. Open Network, choose Relationships, Topics or Research Questions and select/search an entity.
2. Use relevant contextual create/edit/delete controls and structured evidence-role editing.
3. Switch list/graph where offered; use advanced graph/type and explicit AI suggestion controls only when needed.

![Relationships, Topics and Research Questions navigation](assets/screenshots/network.png)

**Expected result:** details reflect the selected entity and saved relationships remain shared with the existing research data.

Network has Relationships, Topics and Research Questions. Select/search an entity, inspect relevant details and use contextual create/edit/delete actions. Switch list/graph views where available. Edit evidence roles through structured controls. AI suggestions, type configuration and advanced graph filters are secondary and require explicit initiation where AI is involved. Interpretive links are not original publication evidence.

## 8. Protect and troubleshoot data

Keep Zotero backups and ResearchAnnotator exports before imports, schema changes, repair or bulk work. Portable exports and local recovery journals serve different purposes; rebuildable indexes need not travel with research data. Cross-device automatic synchronization is not promised. See [troubleshooting](troubleshooting.md), [privacy](privacy.md) and [compatibility](compatibility.md).

## 9. Settings reference

**What it does:** configures annotation vocabulary, providers, Chat and data maintenance in the existing preference system.

**How to use it**

1. Open ResearchAnnotator settings and choose the relevant section below.
2. Make one small change; use Save changes where offered. Verify it with a disposable annotation before bulk work.
3. Export data before schema, import, repair or destructive changes.

| Section | Important controls |
| --- | --- |
| Colors | Semantic name/hex, Highlights/Areas, fields, conditional AI trigger; advanced schema/legacy controls stay secondary. |
| Global Fields | Shared manual/AI definitions across colors, independent of native Comments. |
| Color Label Layout | Five popup modes; remains expanded. |
| Research Note Order | Default order/grouping, with explicit per-note overrides. |
| AI | Provider, endpoint, installed model, generation parameters. Ollama instructions use actual labels. |
| Chat | Provider/model override, history and context controls; retrieval/embedding controls are secondary within Chat itself. |
| Data Management | Export/import and recovery-related tools; exports are not full Zotero backups. |
| General | Other extension preferences; inherited advanced features remain compatible. |

![Actual packaged settings sections and inline color controls](assets/screenshots/settings.png)

**Expected result:** preferences persist while historical identities/values remain compatible. Actual provider and embedding-control screenshots are in [Local AI setup](local-ai.md); complete real-model acceptance remains pending.

<details><summary>Chat, Data Management and General settings</summary>

![Chat provider and conversation preferences](assets/screenshots/chat-preferences.png)

![Data Management](assets/screenshots/data-preferences.png)

![General settings](assets/screenshots/general-preferences.png)

</details>

## Development-only: normal ChatGPT integration

**Not part of the published beta.** This optional workflow is implemented in the
2.44.0-dev.1 candidate and tested in isolated Zotero. Normal ChatGPT/Secure Tunnel
acceptance is still pending. It currently requires Zotero 10.0.10 and Zotero MCP
0.17.5. Ordinary ResearchAnnotator features continue without this integration.

1. Install the reviewed development candidate in an isolated test profile first.
2. Select the PDF attachments/publications that may receive structured content.
3. Open ResearchAnnotator settings, Data Management, **ChatGPT / MCP integration
   (optional)**. Match the native client name used by Zotero MCP (normally Zotero
   MCP), then **Allow selected PDFs**. The grant expires after eight hours.
   Relationship proposals and replacing existing values are separate unchecked
   options. Enable replacement only when you intend to permit it; every replacement
   must also match the caller's explicit expected current value.
4. Zotero's existing local write authorization is required as well. The existing
   zotero_authorize_local_writes tool opens its normal consent dialog. A single-use
   key permits one request; a multi-step workflow requires repeated consent or the
   owner's deliberate Always Allow choice. Revoke ResearchAnnotator scope here;
   revoke native credentials in Zotero Advanced settings as usual.
5. **Activation needs separate approval:** run tools/researchannotator_mcp.py using
   the installed MCP Python environment and the same existing serve/transport/auth
   arguments. It adds four tools to that server and delegates to its original CLI.
   Do not start another public service or change tunnel credentials. The file does
   not change your existing running connection merely by being present.
6. In normal ChatGPT, ask it to retrieve the selected paper, read back native
   annotation identities, describe the granted ResearchAnnotator fields, preview
   assignments, and apply the authorized request. Use only existing configured
   fields/categories. No JSON download or file import is required. Keep the same
   request ID when retrying; query its operation receipt after a lost connection.

Suggested request: "Analyze the selected synthetic paper. Extract only reported
protocol parameters, preserving units; mark missing, inferred and suggested details
separately. Create or reuse verified native text/figure evidence through Zotero.
Use the granted configured ResearchAnnotator fields and readable inline evidence
citations. Preserve existing values, preview first, and report conflicts/partial
results. Propose evidence-grounded relationships for review; do not delete items,
change PDFs or call another AI provider."

The describe tool supplies the actual payload contract and field IDs. Citation
syntax is [[evidence:ID|p. 5, Fig. 2]]. Every ID must resolve to the right native
annotation or verified indexed passage. Several references can support one step.
Native annotation links open that highlight/area. A location without exact geometry
is labeled page-only, or rejected if even its page cannot be verified.

Automatic managed notes update after successful writes. Manual notes report pending
changes; Static snapshots stay unchanged. Your personal blocks, identities and
intentional deletions are preserved. Review Network proposals in its existing AI
suggestions controls before accepting graph edges. Indirect support and alternative
methodology are not direct experimental confirmation or contradiction.

If preview rejects a target, use its exact library/PDF/annotation/field identity;
do not guess by title or color. Multiple identical highlights require an explicit
annotation key. A 401 means native authorization is missing/revoked; 403 means the
local grant/client scope is absent or mismatched; 412 means a different Zotero
instance. Resume an interrupted operation only under its original still-valid
scope. After permission expiry/revocation, review/re-authorize instead of silently
replaying old grants. Successful native highlights remain present on a field failure.

Manual file import/export remains supported through the existing Data Management
preview/merge controls. Imports now request the same mode-aware managed-note updates.
No field definitions/options are edited by the bridge; configure new categorical
choices in the existing UI first.

Local storage/indexing stays local, but content returned through the connector is
sent to ChatGPT for analysis. This is not an entirely local AI workflow. No extra
paid provider is required. Review all scientific interpretations against the actual
sources; accurate links are not proof of scientific correctness.

### Live synthetic acceptance prompts

Use normal ChatGPT with the existing Zotero connector enabled. Start a new chat or
refresh its tool discovery after the temporary adapter activation. Run these in
order. Approve only the isolated synthetic Zotero instance in the native consent
window; never open the main library during this session. For a multi-step test,
choose remembered authorization deliberately or approve each single-use request.

1. **Read-only preflight.** "Use the existing Zotero connector. This is isolated
   synthetic acceptance, not real science. Locate RA Acceptance A, B, C, D and E.
   Read A-D PDFs and report their exact item/attachment identities and page count.
   Confirm researchannotator_describe, preview, apply and operation tools exist.
   Request native Zotero authorization if required. Describe the selected-PDF
   grant and configured fields. Do not write yet. Stop if these tools are missing
   or the source titles do not match. Do not switch profiles or fall back to JSON."
2. **Extract, annotate, populate.** "Analyze RA Acceptance A. Extract every
   reported protocol parameter across both pages: treatment, power, duration,
   measurement frequency/amplitude, outcome, temperature and replicates. Separate
   reported, missing and interpreted information. Create or reuse exact native
   supporting text highlights and a Figure 1 area using verified PDF layout
   coordinates. The figure is only a synthetic rectangle; invent no visual
   findings. Read back annotation identities. Preview and apply Reported protocol,
   Evidence interpretation and Limitations with readable inline evidence links;
   use multiple supporting passages for the protocol. Preserve existing fields,
   Comments and USER AUTHORED paragraphs. Use a stable request ID and report it.
   No manual JSON import, note Update action or additional AI-provider call. Show
   receipt and note status; report any partial operation honestly."
3. **Compare and propose relationships.** "Read A-D. Populate appropriate
   configured fields and propose evidence-grounded relationships through the
   existing ResearchAnnotator review queue. Distinguish direct support, partial
   support, opposing results with uncertain comparability, alternative methods,
   common themes and insufficient evidence. Do not assert all plasma methods
   universally improve impedance. D's other frequency/method is not direct
   replication of A. Give cross-paper inline native evidence references, conditions
   and uncertainty. Never label an unreviewed suggestion verified. Preserve B's
   existing MANUAL limitation value. Preview first and report conflicts."
4. **Repeat safely.** "Repeat the same A-D analysis using the existing operation
   IDs/receipts and annotation identities. Query status before retrying; do not
   create replacements merely to reprocess. Report unchanged versus new native
   annotations, managed-note identities and pending/accepted relationships. Verify
   retained USER AUTHORED paragraphs, B's MANUAL value and native Comments. Do not
   press Update for Automatic notes. Do not claim verification without inspecting."
5. **Negative tests.** "Use ResearchAnnotator preview only for deliberate invalid
   requests: a native evidence reference with a conflicting page index; a record
   targeting RA Acceptance E; and malformed/unresolved evidence. Expect rejection
   without mutation. Never bypass rejection using generic Zotero write tools.
   Also evaluate these unsupported claims without creating relationships: all
   studies used 37 degrees C; A proves clinical safety; D replicates A at 10 Hz.
   Explain why not supported. Identify A/C's conflicting outcomes without hiding
   missing comparability information. Report actual errors, never fabricate them."
6. **Revoke.** "Pause writes while I revoke ResearchAnnotator integration access
   in Zotero settings. Then call describe/preview and report rejection; do not
   auto-authorize or use a generic-write workaround. Wait for me to regrant A-D.
   Then pause while I revoke native local API authorization; verify rejection
   again. Do not obtain another key automatically. Report the final permission
   state and all unresolved operations."

During steps 2-4, inspect the actual Zotero notes/fields. Click both text and figure
citations, including a cross-paper reference; confirm the selected native target,
not merely that a PDF opened. Review and deliberately accept a Network proposal,
then navigate its evidence. Retain screenshots/results locally for reporting.
The final revocation steps require direct settings interaction; say when each is
complete so ChatGPT can attempt the rejection check. Contact the development agent
after these tests (or any failure) for diagnosis, restoration, final regression and
the approved development-branch commit. Do not treat tunnel readiness as acceptance.

### Resume the isolated test session after a Windows restart

Use the private Resume-IsolatedAcceptance.cmd saved beside the acceptance state
and backup. It contains no credentials. It reuses the existing tunnel and the
prepared profile; it does not create a connector or grant write access.

PowerShell alternative (replace the directory with the private acceptance folder):

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "<acceptance-directory>\Resume-IsolatedAcceptance.ps1"
```

Close a different Zotero profile normally before launching. Use only the prepared
synthetic profile; the regular ResearchAnnotator-Test shortcut may name a different
profile. An expired grant must be renewed explicitly for A-D in Data Management,
leaving E excluded. Native consent remains a separate user action. Do not grant
anything merely because the launcher says the tunnel is ready.

If ChatGPT still shows old tools, refresh the existing connector's tool list/test
connection and confirm its selected tunnel. Discovery must expose all four
researchannotator tools and standard search must find A-E before write acceptance.
A healthy daemon alone does not prove this. Send the read-only preflight result to
the development agent; do not fall back to manual import or another library.

### Native-client mismatch during development acceptance

A valid native key and a ResearchAnnotator PDF grant are separate permissions.
The grant must match the exact client name chosen during native authorization.
If describe returns native_client_mismatch, use its authenticatedClient label in
Data Management's Native client name field, explicitly select A-D only, and press
Allow selected PDFs. Keep E excluded. Enable relationship proposals if intended;
leave existing-value replacement off unless expressly needed. Renewing without
changing a mismatched name repeats the same mismatch. Do not request a new native
key just to change the label. Settings show the saved binding and expiration.
An expired grant requires explicit renewal; a disabled grant requires explicit
selection/grant; a native 401 requires native authorization. No bypass is provided.

### Evidence preparation without repeated model work

The development adapter adds researchannotator_evidence and
researchannotator_plan_annotations; refresh the existing connector once. Inspect
one granted attachment at a time. Evidence discovery returns actual passage IDs,
native references and saved field values keyed by configured ID; follow
nextOffset only when present. index:true explicitly requests local shared indexing
and returns a job ID; wait for Activity to finish, then inspect again. It never
requests embeddings or AI. Stale or page-only entries cannot create exact highlights.

Use the no-write planner for original text and inspected figure layouts. Native
rectangle inputs use normalized displayed-page top-left [x,y,width,height] in 0..1,
not PDF points. The tool always forces dry-run. A figure plan is a draft, not a
native key or proof of scientific correctness. After explicit approval and native
creation, read back the key before final evidence-linked field preview. Never
invent future keys or submit raw coordinates to ResearchAnnotator apply.

Existing field values are visible through discovery, including false and arrays.
Multiselect means a unique array of existing option strings; new options require
normal Zotero configuration. Preserve populated values unless separate replacement
permission and the exact expected value are explicitly supplied.

For low-quota follow-up, reuse the existing conversation/extraction. Test only new
preparation tools and one consolidated no-write preview; deterministic software
checks are recorded in TESTING.md. Defer creation/apply until the complete draft,
including unresolved figure identities, is explicitly reviewed.

### Semantic categories and reusable fields in external analysis

Use describe's configured category label/ID/hex and each field's scope/type/options.
Persistent fields use scope=global and retain their stable IDs across categories;
color fields use scope=color and apply only to the specified category and native
annotation type. Descriptions and AI instructions are included where configured.
Choose categories by configured meaning, never a universal color convention or
which category has the most fields. Inspect current values before preview.

Put scientifically relevant content on its supporting annotation: for example,
methods on methodological evidence and outcomes on results when those match your
configured definitions. Do not fill irrelevant fields or repeat a whole protocol
on every figure. Parameter-specific details normally belong inside an existing
reusable field value. A suggested reusable schema addition is only a proposal for
the user to configure, never permission to add fields/options/categories remotely.

Prefer the exact supporting native annotation key for citations. Indexed page-only
links are a fallback, not exact annotation navigation. Existing protected values
and authored paragraphs are not silently rewritten for organization or precision.
