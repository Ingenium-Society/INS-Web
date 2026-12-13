# INS-Web delivery queue

Use [WORKFLOW.md](WORKFLOW.md) for the run procedure. These rows describe planned work. Only an explicit run instruction authorizes implementation.

## Checkpoint

| Field | Current value |
| --- | --- |
| Run | 20261212-2329 · P6a done. Resumed after interruption at 04:17 UTC and stopped locally at 2026-12-13 04:30 UTC. No active claim or deployment. |
| Owner and start time | Codex coordinator · 2026-12-12 23:29 UTC |
| Authorized scope | Phase 6 gallery engineering plus owner steps 1–10 including homepage snap, About, cube continuity, folder and carousel. Local only. No Phase 7. |
| Last implemented milestone | Phase 6 engineering and all ten owner steps. Seven public pages with automatic previews and routes when approved entries arrive. |
| Next eligible task | No more work authorized. P5c and P6b await cleared material. P7 requires separate authorization and suitable assets. P8a dependencies are met but outside this run. |
| Baseline and recovery | .local-runs/20261212-2329/baseline.tgz includes current sources, assets, docs, config, lock and dist. No commits. |
| Evidence | See `.local-runs/20261212-2329/verification.md`, `changes.log`, numbered snapshots and `final.tgz`. Public preview http://127.0.0.1:4327/ and temporary synthetic preview http://127.0.0.1:4329/ at handoff. |
| Decisions due now | None. The owner chose empty Projects and Gallery with illustrated previews. Keep P5c and P6b waiting until verified entries and approved media are supplied. |

## Tasks in priority order

States are **ready**, **active**, **review**, **done**, **waiting** and **blocked**. Waiting means a dependency or input is outstanding. Blocked means an attempted task needs a recorded resolution. Recompute eligibility after each handoff. A new input can make a waiting row ready. Skip unavailable work and preserve its status.

| ID | State | Needs | Deliverable and acceptance |
| --- | --- | --- | --- |
| Q1 | done | Local run authorized | Establish a fresh five-page baseline. Make build and internal-link checks repeatable from the project. Record any existing failures. |
| Q2 | done | Q1 | Make critical browser checks repeatable from the project. Remove reliance on temporary scripts and another project's packages. Document commands and test the current homepage and four division journeys. If test tooling is unavailable, continue with manual checks and keep the automation gap visible. |
| P5a | done | Q1 | Define the validated JSON project collection and shared ordered section renderer. A private collaboration fixture renders in order. Duplicate slugs and unknown division IDs fail checks. |
| P5b | done | P5a | Build `/projects/`, `/projects/[slug]/`, home navigation and division listings. Test the zero-entry state and one shared story linked from two divisions. Preserve current URLs and the free cube. |
| P5c | waiting | P5b and verified project material | Add source-backed project entries and cleared media. Verify credits, covers, alt text, links and one canonical page per project. |
| P6a | done | P5b | Add the separate events collection, connect the empty `/gallery/` page and homepage preview, and add `/gallery/[slug]/`. Reuse section components. Verify a private album with photos, captions, video and multiple project references. Reject a broken reference. |
| P6b | waiting | P6a and verified event material | Add cleared albums. Check dates, media rights, captions and references to published project slugs. Omit optional links until their targets exist. |
| P7a | waiting | Q1 and one suitable model with usage rights | Pilot the first on-demand division scene. Add Three.js only here. Compare against the existing SVG fallback on a phone-sized viewport. Verify load gating, loss of WebGL, interrupted loads, FX-off cleanup and no viewer requests on unrelated pages. |
| P7b | waiting | P7a and remaining models | Roll out one division at a time. Record a separate result per division. Keep existing illustrations for unavailable models. |
| P8a | ready | P5b and P6a | Audit the integrated site locally. Test the full visitor journeys, content integrity, accessibility, media loading, browser coverage and performance. Repair regressions. Repeat affected checks after any later content or scene change. |
| P8b | waiting | P8a, Q2, P5c, P6b and P7b or explicit owner deferrals for outstanding items | Prepare a local release candidate with evidence, known gaps, a rollback plan and a preview. Rerun affected checks on that candidate. Record any approved deferrals. Leave deployment pending a separate explicit instruction. |

**Scheduling example.** If project photos are missing after P5b, leave P5c waiting and proceed to P6a using private fixtures. If GLB files are also missing, run P8a on the current site. Describe this as an engineering audit. Release readiness still depends on P8b.

## Inputs to collect in one batch

| Input | Minimum usable evidence | Work that can proceed without it |
| --- | --- | --- |
| Projects | Title, summary, participating divisions, source for claims and credits, story material, cover and media permissions | P5a, P5b, P6a |
| Events | Name, date, cover, ordered media, captions, permission to show identifiable students and any related project IDs | P6a and local verification |
| Division models | Model file, division, usage rights and intended motion or inspection behavior | Keep the existing diagrams and audit the rest of the site |

## Handoff log

Append one short entry per completed attempt. Keep the checkpoint above current so another session can resume without reading the chat. Store only references to private evidence.

| Run and task | Outcome and paths changed | Check results and evidence location | Blocker or next action |
| --- | --- | --- | --- |
| Design review | Inspected the Phase 4 baseline | Existing static links passed. Earlier browser scripts use machine-specific paths. | Q1 after authorization |
| Codex setup | Configured six roles in `.codex/agents/`, updated `.codex/config.toml`, AGENTS.md, WORKFLOW.md and this queue. | Codex loaded the project settings and Astro MCP configuration. An isolated CLI check exposed all six roles and the coordinator instructions. | Q1 is ready for the first live delegation run. |
| 1518 · Q1 · 15:18–15:24 UTC | Added scripts/check-links.mjs, README commands and direct ultrahtml dev dependency in package + lock. | pnpm check:site, 5 pages, 55 links, 40 assets. Broken-copy checks failed as expected. Firefox JS-off and reduced motion, all 29 fragments passed. Independent QA + review passed. | Q2. Skip fonts.ready promise with Firefox JS disabled. |
| 1518 · Q2 first pass | Browser suite and docs added. Site unchanged. | q2.log passed locally. Reviewer reproduced occasional timeout sampling the active entrance after load. | Stabilize transient animation checks. QA continues on same static output. |
| 1518 · Q2 · 15:24–15:31 UTC | New scripts/check-browser.mjs, pinned Playwright dev dependency and lock, README, .gitignore. Clock controls intro. | q2-repair.log two passes. Independent review + Firefox 159 QA passed JS off, FX gating and 5 emulated sizes incl. landscape. WebKit 27.2 video frames frame-first.png and frame-end.png confirm 3D despite flattened screenshot API output. No physical phones. | Q2.tgz. P5a follows architect plan. Owner deferred real content. |
| 1518 · P5a · 15:31–15:34 UTC | Added src/content.config.ts, src/content/projects/.gitkeep, src/data/sections.ts, src/components/StorySections.astro, scripts/check-projects.mjs and command in package.json. Updated README + CONTENT_MODEL. | p5a-site, p5a-projects and p5a-types logs, p5a-qa/report.json. All 10 invalid builds rejected. 5 public pages identical to Q2. Private ordered sections and video with captions verified independently in Firefox with JS on/off. Review passed. | P5a.tgz. Keep link checks after media changes. Next P5b. |
| 1518 · P5b first pass | Added project routes, navigation and division listings. | 6 real pages passed. WebKit 27.2 confirmed 3 private stories incl. all-division story, long text and MP4/VTT. At 320px FX wrapped alone on a second line. | Tighten header below 384px and repeat checks. |
| 1518 · P5b · 15:34–15:42 UTC | Added src/pages/projects/{index,[slug]}.astro, ProjectDivisions.astro and ProjectList.astro. Updated Header, home and division pages, three checks, README and TECH_STACKS. | Independent review and QA passed. See p5b-site-compact.log (6 pages, 72 links, 46 assets), p5b-projects-compact.log (7 pages, 88 links, 10 bad cases rejected), p5b-browser-final.log, p5b-webkit.log, phase5-types.log, p5b-qa/ and many.log. Firefox canceled some favicon loads during rapid navigation. All 10 paced requests and byte comparison passed. Emulated sizes only. | P5b.tgz. No fixtures shipped. P5c waiting by owner decision. Content preflight found no cleared stories with credits and covers. Local preview http://127.0.0.1:4327/projects/ at handoff. No Phase 6 implementation. |
| 1555 · Homepage feature | Sticky section navigation, About below Home, illustrated Projects and Gallery previews, empty gallery page. Updated checks, SPEC, README and TECH_STACKS. Approved shadcn skill installed locally and MCP verified. | smooth-site.log, smooth-browser.log, motion-projects.log, final-types.log, firefox/report.json, final-wk.log and both final-motion logs. Seven pages, 89 links, 47 asset references. Fixed static active state and Firefox smooth scrolling. Independent review passed. Emulated devices only. | Public collections remain empty. Phase 6 event collection and albums still pending. |
| 2329 · 01 | Recovered prior evidence, reviewed both React Bits demos and TS/CSS sources, MIT + Commons Clause (David Haz). Original Astro implementations planned. | baseline.log, 7 pages 89 links 47 assets. Demo screenshots, refs.log, LICENSE.md in run folder. | Plan contracts. |
| 2329 · 02 | Architect and content review. Header-adjusted native proximity snap, immutable cube location, validated ISO event dates, project resolution at build, visual preview slots, shared swipe and album dialog. | Verified no cleared content. Keep hypothetical water monitor in About. Use existing tokens and typography. Astro and shadcn MCP contracts inspected. | 03 homepage sections and About. |
| 2329 · 03 | Home snap, measured sticky nav, new About. Fixed subpixel scroll canceling entrance. Header, layout, global CSS, hero, Showcase updated. | 03-site3.log, 03-browser2.log, snap screenshots, 03-snap.log, initial-audit.log, check-types.log. Mobile padding tightened after tests. | 04 division cube continuity. |
| 2329 · 04 | Shared cube, fixed location and moving pin leader, brand and direct links, compact sizing. Division route, Header and BaseLayout, cube.ts and DivisionCube. | 04-browser.log, 04-final.log, 04-retouch.log. Resolved first-load Chromium fragment offset. Firefox FX and geometry, chrome wheel and PageUp/Down both directions. | 05 event collection and validation. |
| 2329 · 05 | Added events collection, events.ts, gallery slug route, private-site helper, check-gallery command and shared project fixtures. | 05-site, 05-types, 05-gallery logs. Zero, one, two and five albums, multiple references and captioned media. Nine invalid cases failed as expected. Independent 16-page private build passed. | 06 folder. |
| 2329 · 06 | ProjectFolder.astro and home use illustrated inserts and up to three selectable stories, static fallback and direct links. | 06-site.log, 06-browser.log empty and populated checks, inspected closed and open screenshots, 05-video.log verified private VTT playback. | 07 circular carousel. |
| 2329 · 06b | Refined gold tab and real sheet number legibility. | 06-final.log, 06-projects.log 8-page synthetic build and all ten invalid project cases passed. | 07 circular carousel. |
| 2329 · 07 | GalleryCarousel, GalleryFrame, swipe.ts and home. Rebalanced spacing at 1366×768 and protected implicit pointer capture. | 07-final-site, 07-final-browser, 07-types, 07-touch2, 07-touch-real and ring2 logs. Confirmed touch drag, native vertical, keyboard, click, folder and free cube. | 08 editorial gallery and albums. |
| 2329 · 08 | Replaced generic preview with gallery index, responsive StorySections, album page and native dialog using shared swipe. Simplified ShowcaseDrawing. | 08-site and 08-extra pass. albums.log covers keyboard navigation, long caption, controls and focus restoration across nine Chromium viewports. 07-counts includes one, two and seven album cases with normal, reduced and no JS. | 09 integrated refinement and access. |
| 2329 · 09 | Short-screen navigation fallback, FX transition cancellation, visible cube gating, history modifiers, album restoration and inactive frame accessibility. WebKit caption navigation and shorter previews. | 09-site, 09-large, 09-interrupt and 09-captions. QA evidence in qa08. 09-captions-final and 09-offs pass after repairs. | 10 regression checks, integrated verification and documentation. |
| 2329 · 10 | Extended Firefox coverage, isolated gallery and preview tests, README, SPEC, TECH_STACKS and CONTENT_MODEL. Automated test timeout restored to Playwright default after a slow repeat run. | 10-build, 10-site, 10-browser, 10-projects, 10-gallery-verified, 10-final-types all pass. Seven public pages, 105 links, 62 assets. Fifteen private pages with five albums. 10 project and 9 event rejection cases. Independent review and QA passed. Chromium and Firefox matrix, targeted WebKit, screenshots, performance sample, accessibility scan and fixture check in verification.md and integrity.log. | Phase 6 engineering complete. Keep real entries pending. Emulation only. Stop before Phase 7. |
