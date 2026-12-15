# AGENTS.md — Tucson Smart Manual AI
Updated 2026-12-15. Development handoff, not a release certificate.

## Scope
Work exclusively on feature/v3.0-ai-assistant in Aleksandar1105/Tucson-Smart-Manual (public). Never modify main, V2.2 stable, its tag or public Pages deployment.
Last operator-reported stable private preview: V3.0.8, 9e9f1db37cae78f3f9a2cad05677b6109983c2e6, 190/190 regression, deployed, 11/11 assets. Current prior development checkpoint c358c213b468af88265d784bfb466624c8727b44; read current HEAD before changes.
Private preview: https://tucson-private-ai-preview.todoroski-aleksandar.workers.dev/mobile/
Vehicle: MY2026 NX4 Premium 1.6 T-GDI 180 HP 7DCT 2WD 235/55 R18. Android Samsung S24 Ultra; Windows 11 Pro. No paid services or always-on computer.

## Private source registry
| ID | Pages | PDF SHA256 | JSON SHA256 |
|---|---:|---|---|
| MK-MY26 | 2 | b6816941a084d9ffde5b93e6d5fb0bca3ceebb549634cc4c9ddfd04b818097e6 | 54e1c0a737552dcdae6c497780bc783be3c85a4c84e91c49f78397bbecff7846 |
| EU-MY25 | 649 | 9db5a8f17d5244194389e86232c34f7de48cdb242915a0b3622182c9162a49a2 | 717b608ce575bb3bd7f66de8a8891ad5fe36f8b828c164020444e9b0192a2a79 |
| MK-US25 | 612 | 74014d52371f8a1e4e04886f0d3ddf78d2f52ea3e7992824290c0aefb0832230 | 66623b8656cd4e057afecdab541cb935eb23fac819c53043753d1dfbb0887d6b |

MK-MY26 configuration first, EU-MY25 provisional operational guidance second, MK-US25 terminology only (US market). Never confirm equipment or specifications from US manual. Use original PDF for warnings, tables and images. Total 1263 physical pages. MK-US25 has 611 nonempty pages, 588 printed labels; prior visual review of 167,600,601. Page 601 blank.
Never commit private PDFs or full extracted JSON, tokens, keys, VIN or personal data. Original private files must be supplied separately when switching accounts. Hashes do not grant copyright permission. Historical public V2.2 corpus rights issue remains unresolved.

## Architecture and constraints
Read ROADMAP.md, https-gateway/README.md and status files before work. Mobile assets embedded in https-gateway/mobile-assets.mjs. IndexedDB tucson-private-manual-v1 / sources, preserve old keys and schema; hash-check on import and restore. Static service worker allowlist only. Preserve 30-day HttpOnly session, Durable Object 3/min and 20/day quotas, existing retries, 29 reviewed local facts and model configuration. Distinguish original text, reviewed answers and generated claims. Do not send raw arbitrary questions, excerpts or private documents to Gemini. No new paid billing.
V3.0.9A/B: third source imported locally; three-source lexical retrieval and priority labels. 43accdf0 repairs Python extractor; a08169a8 adds query aliases and two known source difference rules (transmission and tyre sizes), not general conflict detection. 15 isolated JS assertions passed; prior corrected Python extractor reported 4/4 and byte-identical extraction. Full Node regression, physical device and live deployment unverified.
Provider expansion HOLD: check current official Gemini API terms, personal-use eligibility, free-tier privacy and manual permissions before sending new evidence. Do not change model solely on speculation. No compliance or live availability claim. Local models previously failed Macedonian quality checks. Open-ended grounded AI not implemented.

## Next gates
1. Exact HEAD regression with all three private JSON fixtures (ignored .tucson-local/); no skipped fixture tests counted as pass. Node 22+ (previous baseline Node 24), Python PyMuPDF. Run node --test tests/*.test.mjs https-gateway/tests/*.test.mjs and python -m unittest discover -s https-gateway/tools -p test_extract_mk_us25.py. Windows may need explicit test paths.
2. Improve real-corpus recall, scope/ambiguity, language ranking, additional verified conflict rules, offline restoration and session continuity; verify no corpus network traffic.
3. Evaluate compliant no-cost grounded generation; require Macedonian accuracy, citations, insufficient-evidence behavior and vehicle-specific applicability. Do not declare V3.0.9C complete prematurely.
4. Only after rights/terms and QA gates, private preview deployment via node https-gateway/deploy-preview.mjs --enable-private-preview on authenticated Free account workstation. This tests and compares shell assets; actual Samsung and live AI QA remain separate.
5. Update AGENTS.md, ROADMAP.md, https-gateway/README.md and relevant status files with exact commit, tests, skips, blockers and deployment evidence. Do not repeat passed tests without a reason, do not claim unperformed work.

## V3.0.9C2 — first live synthetic pilot
Operator confirmed Workers Free and verified pinned pilot blobs. Gemma 4 live result: 2/4, capacity and market invalid_json, missing and injection PASS; credentials cleared. No raw answer available, so content accuracy unknown. C2 requests JSON object mode (model parameter documented; live compatibility still unverified), disables thinking, accepts only strict JSON/object or whole fenced JSON, emits bounded synthetic-only failure diagnostics. Failed-only rerun option for the two failed cases; full regression required before release. Existing Gemini/Worker unchanged. B3 added 12 scoped retrieval routes (15/15 prior fixture checks); C1 included them in standard test discovery. No private corpus cloud upload, no new deployment. C2 isolated assertions 9/9 PASS; not full Node regression.

## V3.0.9C3 — synthetic pilot result and Macedonian validator correction
Operator live C2: capacity PASS (47 litres, S1); market returned correct Macedonian answer "За пазар А е наменет шестстепен менувач." with S2, but digit-only validator returned number_check. Both outputs were valid JSON. C3 accepts number words and gear-count compounds in the fixed synthetic market test, rejects competing numbers, wrong citations and basic ambiguity/negation. 17/17 isolated assertions PASS including replay of the exact C2 market answer and prior refusal fixtures; no additional live calls. This is not general semantic verification. Across C1/C2 all four synthetic scenarios have semantically correct observed outcomes; a single full live run on final parameters remains pending (C1 refusal cases used older request settings). Production integration, source rights/privacy, full regression and deployment remain HOLD. Gemini and V2.2 unchanged.

## V3.0.9B4 — local exact phrase mode
Commit 520e1bc7220f9f10cc0cd2b3115a4f86b52c9ffa adds exact whole-token phrase search, 1–8 normalized words, Cyrillic/Latin transliteration, original page excerpts, source coverage and explicit suppression of provider intent in literal mode. Existing source priorities and curated search remain. Cache v309-4. Eight isolated synthetic assertions passed; new standard Node tests include pinned real-corpus checks, not yet executed in this turn. No cloud corpus transmission, no provider changes, no deployment. Full regression with all private fixtures remains required. Do not interpret literal hits as verified fitment or automatic translation.

## UI/UX modernization — mandatory user directive (2026-12-15)
See UI-UX-ROADMAP.md. Modern, simpler Macedonian mobile assistant, quick categories, context-aware AI action, separated settings/documents, light/dark, accessible references; later local history/bookmarks and consent-based voice. UX1–UX3 acceptance required before release. C4 checkpoint 27e5f9d9e9e16b2cf28c3adb1735915da43ef81e added ten local-only topics (39 local, 29 Gemini); 208 merged aliases passed in prior isolate, full corpus/regression and device QA pending. Preserve source hashes, private data, sessions, quotas, no paid resources, main/V2.2 untouched. C5 open-ended generation remains HOLD for rights/privacy and evaluation.

## V3.0.9 UX1–UX4 checkpoint
UX1 b4756e3f3bf039ab1da90a926aeb26d684ab5337: simplified shell, adaptive themes, 95 static checks. UX2 abc883b921efff035b712d7c6f55b6a0a2636dae: separate views, six categories covering 39 topics, contextual AI, 200 static checks. UX3 fdc3f4c9a86957fabab8cbd92d1adcb6054f58d7: provenance cards and reader, 191 static and 21 simulated interactions. UX4 e33abbd6887f554611b36b1e396854cd23bda493: separate private IndexedDB library, opt-in recent reviewed topic IDs with dates, favorites, filtering and deletion; 142 prior isolate checks and 12 additional mocked storage checks PASS. No raw query history, AI transcript, token storage or voice feature. Cache v309-9. All commits on development branch; full Node/Python regression, original-source validation, browser/Android visual QA, final AI qualification and deployment remain pending. Next prioritize strict release QA and C5 evidence boundary; no paid services, no raw corpus upload, no public V2.2 changes.
