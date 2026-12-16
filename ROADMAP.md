# Tucson Smart Manual — Roadmap

## V2.2 Stable — 2026-11-27
- V2.1 baseline: a5222c5.
- V2.2: fc2fe66; 612 page images, separate code and text data, offline cache.
- Android QA: operator-reported 10/10 PASS on Samsung Galaxy S24 Ultra.
- Git push, fast-forward main and annotated tag v2.2-stable confirmed by operator log.
- GitHub Pages HTTPS is public; publishing branch remains feature/v2.2-optimization. Confirm rights to redistribute the manual; do not add credentials or personal data.

## V3.0 — feature/v3.0-ai-assistant
1. Local model feasibility: candidate Qwen3-1.7B-q4f16_1-MLC via WebLLM/WebGPU; Android hardware, Macedonian language, grounding and latency tests pending. If insufficient, evaluate Qwen3-4B or an authenticated server-side provider with a free quota and explicit cost/privacy limits.
2. Audit text corpus and implement page-aware retrieval and evidence ranking.
3. Add a provider-independent generation adapter and citation validation; refuse unsupported answers, preserve warnings and equipment qualifiers.
4. Integrate chat UI without changing the stable deployment; preserve offline manual browsing.
5. Test known-answer, unanswerable and safety-critical questions; validate page links, mobile performance and offline behavior.
6. Separate preview deployment and regression QA before stable promotion.

No API keys in source, browser bundles, or public Git history. Local model download and storage requirements must be disclosed; offline AI is not yet verified.

## V3.1 candidates
- Conversation context, voice input, vehicle profile, local conversation history.

## V3.0.1 feasibility test — 2026-11-27
- Qwen3-1.7B-q4f16_1-MLC: rejected after operator screenshots of three ungrounded Macedonian prompts. Repetitive and incorrect DCT explanation, confused adaptive cruise control with transmission clutches, inadequate uncertainty handling. Decode reported 64.8–83.0 tokens/s; actual test device not confirmed. No grounded retrieval test performed.
- Next candidate: Qwen3-4B, fresh chat for each question; evaluate Macedonian, factual accuracy, evidence adherence, and Android feasibility. If inadequate, evaluate Gemini with server-side key storage, authentication and free-tier limits. Stable deployment unchanged.

- Qwen3-4B-q4f16_1-MLC: FAIL (2026-11-27, desktop). Three fresh-chat screenshots show incorrect DCT explanation, cruise control confused with thermostat, and unverified equipment examples despite correct general conclusion. Decode 51.7–57.2 tokens/s. User confirms desktop testing and inadequate Macedonian. Both local candidates rejected for this release; Android performance and grounded QA not tested.
- Next: evaluate Gemini Flash in Google AI Studio, then grounded QA with manual excerpts. If accepted, use authenticated backend with server-side secret, quota enforcement and no billing activation without approval. Preserve V2.2 offline manual; cloud generation requires connectivity. Free-tier availability and data terms must be verified before integration.

- Gemini 4 Hydrogen (gemini-4-hydrogen): provisional PASS on three operator screenshots, 2026-11-27. Macedonian and general automotive concepts substantially improved; observed runtimes 11, 4 and 15 seconds. Third response used web search, so source-only grounding not established. Minor caveats: reverse gear clutch assignment varies; driver responsibility should be explicit for ACC. Official Gemini API pricing lists free standard input/output; account-specific quota and availability not yet confirmed. Free-tier data-use terms must be respected. Next gate: source-only grounded and unsupported-question QA, then page-aware retrieval and authenticated backend with server-side key, limits, no paid billing without approval. Preserve V2.2 and avoid sending personal vehicle identifiers. No API or deployment changes yet.

## V3.0.2A/B — source audit (2026-11-27)
- Operator Windows regression: 14/14 PASS; commit bb29184 pushed; working tree clean. Retrieval tests are not end-to-end AI validation.
- Existing Macedonian corpus has US-market indicators and incompatible transmission and tyre specifications; not authoritative for the target configuration.
- Candidate official NX4e 2026 digital manual: https://ownersmanual.hyundai.com/main?countryCode=C21&langCode=en_UK (listed; exact manual contents not yet verified).
- Candidate UK 2024-present PDF: https://dmassets.hyundai.com/is/content/hyundaiautoever/TUCSON_MY25pdf (listed by Hyundai UK; full PDF inspection pending).
- Local market equipment reference dated 2026-05-01: https://www.avtocajka.com.mk/wp-content/uploads/2024/10/tucson_my26_01_05_2026_MAJ.pdf (confirms Premium 1.6 T-GDI 180 HP 7DCT 2WD and 235/55R18 as listed configuration; options and actual vehicle fitment require verification).
- Next gate: obtain and inspect applicable NX4e 2026 manual, prefer local-market documentation; maintain source-specific citations and copyright restrictions. No new manual content or AI credentials published. Stable deployment unchanged.

## V3.0.2B — uploaded European-market candidate audit (2026-11-27)
- TUCSON_MY25pdf.pdf: 649 PDF pages, 640 with nonempty extracted text; copyright 2024; PDF metadata 2024-06-26. SHA-256: 9db5a8f17d5244194389e86232c34f7de48cdb242915a0b3622182c9162a49a2.
- Stronger fit than existing US-market corpus: G1.6 T-GDI engine (PDF 31 / printed 2-15), 235/55 R18 (33 / 2-17), G1.6 T-GDI 2WD DCT (35 / 2-19), lubricant tables (36–38 / 2-20–22), European importer (42 / 2-26), seven forward speeds in DCT section (307 / 6-33).
- Provisional source only: MY2026, specific engine power, exact equipment, clutch construction and regional service intervals not established. PDF 307 describes wet-type DCT; do not infer the user's specific clutch type. PDF 255 describes Auto dehumidify; no exact text hits for Scheduled Ventilation or After-Blow. Keep those queries unconfirmed. Tyre pressure label (PDF 40) and service documentation take precedence for vehicle-specific values.
- Next: obtain local equipment specification and exact MY2026 manual or dealer confirmation; implement source-aware bilingual retrieval using local import, separate source IDs and PDF/printed page numbers; fail closed for unsupported configurations. Do not upload PDF or extracted corpus to public GitHub without permission; the manual contains a reproduction/retrieval restriction (PDF 8). No change to deployed V2.2 or API configuration.

## V3.0.2C / V3.0.3A — 2026-11-27
- Operator log: 37/37 regression PASS, commit ae4a981 pushed, working tree clean. Both new corpus JSON paths are ignored locally via .git/info/exclude; do not force-add them. Topic routing remains curated, not general semantic retrieval. Generation disabled.
- Gemini 4 Hydrogen: official developer API pricing lists free standard input/output (https://ai.google.dev/gemini-api/docs/pricing). Account model availability, quota and terms still require confirmation. No billing activation. Free-tier content may be used to improve Google products; no VIN, private data or full manuals in API requests.
- Next gate: operator runs a local REST smoke test with a synthetic evidence record and an unsupported question; API key entered in masked prompt, not saved in repository or shared in chat. No remote worker or deployment configured yet. Later: authenticated proxy, explicit request limits, source-only prompt, citation validation, local import on Android, safety QA. V2.2 deployment remains unchanged.

## V3.0.3B7 — pilot evaluation
- Operator: e44e912 82/82 regression, Flash-Lite 5/6 live structural PASS, no transport failure in this run. Camera false refusal; DCT reverse omitted. Flash-Lite preferred preview candidate; Hydrogen comparison candidate only. Scoped prompt patch local regression 84/84; targeted live review pending.
- Next: local chat preview with explicit source citations, verified factual responses and unavailable-state handling. Expand beyond four fixed cases before production; require rights review, authenticated HTTPS, cost/quota controls, mobile QA. Do not modify V2.2 deployment.

## V3.0.8 private release candidate

- Implemented offline text reading and citation navigation for both local sources, automatic EU retrieval, independent storage controls and Macedonian question variants. The cloud service remains limited to 29 reviewed intents.
- 190/190 local checks passed with original fixtures. Deployment verification rehearsed with mocked services. See https-gateway/README.md for details.
- Remaining release checks include the real Worker update, Samsung offline relaunch and a live cited response. Preserve V2.2 and keep all source files private. MY25 applicability to MY26 and redistribution rights remain unconfirmed.

## V3.0.9B2 — 2026-12-15
- 43accdf0 repairs the printed-page extractor; a08169a8 extends offline multilingual retrieval and two known market-configuration discrepancy notices; fa02caec adds AGENTS.md handoff.
- 15 isolated JS checks PASS; complete Node regression with all three private files and Android QA pending. No deployment. Provider expansion held pending terms, privacy, source rights and free personal-use eligibility. Existing 29-topic gateway, session and quota unchanged. See AGENTS.md for source hashes and next gates.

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

## V3.0.9 RC checkpoint — 2026-12-15
Tested code: 4d96c0331f7578eca9ac2d8e4ebe92e419977337. User-supplied pinned ZIP, local release-qa.mjs output: Node 253/253 PASS, Python 4/4 PASS; zero failures, cancellations, skips or TODO in Node. 3/3 pinned JSON fixtures, 1263 pages. Chromium localhost navigation blocked by administrator policy; no browser acceptance claimed. C5–C7 evidence/search, D1–D2 offline and UX5 local-only speech included. C8 claim selection is synthetic-only; no live qualification, no provider switch, no raw manual data sent to provider. Next: grouped synthetic Cloudflare pilot (4 generation + 6 selection cases), human Macedonian review, then authorized private preview and physical Android PWA QA. Deployment HOLD; main/V2.2 unchanged; no paid resources. Do not repeat clean regression on unchanged code. Documentation-only update.

## V3.0.9 final synthetic AI qualification — operator evidence, 2026-12-16
Operator supplied grouped PowerShell output with four pinned pilot modules verified, Workers Free confirmation, and model @cf/google/gemma-4-26b-a4b-it. Generation 4/4 PASS (capacity 47 L, market six-speed, missing and injection refusal). Selection 6/6 PASS (capacity, optional, compound, missing, injection, year); exact synthetic claim IDs, deterministic Macedonian rendering and citations. Human readback of displayed answers: correct Macedonian and fixture facts, qualifiers preserved; refusal checks passed. Runner reported temporary credentials/work directory cleared and no deployment. Overall live synthetic qualification 10/10 PASS. Previous local regression 257/257 on code 4d96c0331f7578eca9ac2d8e4ebe92e419977337 remains unchanged. This is not qualification for unrestricted real-corpus generation; C8 remains isolated, existing production provider unchanged. No real manual data sent in this pilot. Next gate: authorized private preview with existing provider and Android visual/offline/voice acceptance. Public V2.2/main unchanged. No paid resources authorized.

## V3.0.9 private preview deployment — 2026-12-16
Operator supplied deployment log: verified six pinned Worker/config files and verification script; local shell 11/11 match. Workers Free and existing preview confirmed. Previous V3.0.8 baseline and unauthorized quota 401 verified; retained rollback version 9e8778c6-91d2-4676-abcf-1b300d8e8172. Existing secret names 2/2 matched without accessing values. Wrangler 4.173.1 deployed existing tucson-private-ai-preview Worker, version bd558bcc-1e8b-4b86-8dc7-d928a165787a; hosted assets 11/11 byte match; auth gate 401 PASS. Upload 245.24 KiB, gzip 49.75 KiB, Worker startup 2 ms. Existing provider retained, public V2.2 untouched. Local regression 257/257 and live synthetic AI 10/10 previously recorded. Physical Android PWA acceptance remains PENDING; do not label stable until tested. Verify existing session, upgrade/cache, independent three-source persistence, offline behavior, UI, local speech availability and explicit curated AI request on device. No unrestricted real-corpus AI integration authorized.
