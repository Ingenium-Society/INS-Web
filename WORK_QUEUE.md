# INS-Web delivery queue

Use [WORKFLOW.md](WORKFLOW.md) for the run procedure. These rows describe planned work. Only an explicit run instruction authorizes implementation.

## Checkpoint

| Field | Current value |
| --- | --- |
| Run | 20261213-1446 · Claude coordinator. Step 0 complete: Claude Code role mirror, git baseline cb08acf, four skills registered. P8a integrated audit claimed and delegated to reviewer + qa. |
| Owner and start time | Claude coordinator · 2026-12-13 14:46 UTC |
| Authorized scope | Step 0 infrastructure (role mirror, initial git baseline, skill registration) plus the P8a integrated audit. Local only. No Phase 7. P5c, P6b and P7 wait per owner. |
| Last implemented milestone | Phase 6 engineering and all ten owner steps. Step 0 adds the Claude Code coordination layer; no site behavior changed. |
| Next eligible task | P8a is active (Claude coordinator). P5c and P6b await cleared material per owner. P7 was subsequently authorized and completed separately. Include these changes in the next P8a review. P8b waits on P8a plus content or owner deferrals. |
| Baseline and recovery | Git commit cb08acf on main is the initial baseline (143 files). .local-runs/20261212-2329/baseline.tgz remains the prior archive. |
| Evidence | This run: `.local-runs/20261213-1446/`. Prior: `.local-runs/20261212-2329/verification.md`, `changes.log`, numbered snapshots and `final.tgz`. Baseline re-verified 2026-12-13: pnpm check:site green (7 pages, 105 links, 62 assets, exit 0). |
| Decisions due now | None. Owner deferred content timing (wait first). The four previewed skill copies were approved for .claude/skills/. |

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
| P7a | done | Q1 and one suitable model with usage rights | Pilot the first on-demand division scene. Add Three.js only here. Compare against the existing SVG fallback on a phone-sized viewport. Verify load gating, loss of WebGL, interrupted loads, FX-off cleanup and no viewer requests on unrelated pages. |
| P7b | done | P7a and remaining models | Roll out one division at a time. Record a separate result per division. Keep existing illustrations for unavailable models. |
| P7c | review | P7b | Replace single-mechanism sliders with autonomous engineering showcases, unrestricted inspection, multi-model transitions and motion gating. Feature branch implemented; runtime verification outstanding. |
| P8a | active | P5b and P6a | Audit the integrated site locally. Test the full visitor journeys, content integrity, accessibility, media loading, browser coverage and performance. Repair regressions. Repeat affected checks after any later content or scene change. |
| P8b | waiting | P8a, Q2, P5c, P6b, P7b and P7c or explicit owner deferrals for outstanding items | Prepare a local release candidate with evidence, known gaps, a rollback plan and a preview. Rerun affected checks on that candidate. Record any approved deferrals. Leave deployment pending a separate explicit instruction. |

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
| 20261213-1446 · Step 0 + P8a claim | Claude coordinator resumed the queue. Added .claude/agents/ role mirror synced with .codex/agents (six roles). Initial git commit cb08acf (143 files) supersedes tarball-only baseline protection. Four design skills installed to .claude/skills with owner approval (frontend-design, shadcn, ui-ux-pro-max, web-design-guidelines). Baseline re-verified before edits. | pnpm check:site green: 7 pages, 105 links, 62 assets, exit 0. Catalog install verified by discovery for all four. | P8a claimed and delegated to reviewer + qa in parallel (evidence in .local-runs/20261213-1446/). frontend remains the single writer for any repairs. Owner deferred content timing (wait first). |
| 20261213-1446 · P8a reviewer | Independent static audit of the integrated build: 33 criteria across content integrity, navigation/routing, static-HTML a11y, motion/FX logic, validation contracts and scope hygiene. | PASS on 32; 1 unverified-by-design (runtime rejection logs — covered by qa's isolated check:projects run). Evidence: .local-runs/20261213-1446/reviewer-findings.md. Contrast AAA throughout; timeline chunk dynamically imported and FX-gated with no preload references; zero fixture leaks; zero site drift from cb08acf. | 3 non-blocking observations logged in reviewer-findings.md (transient aria-describedby dangling reference; FX-off hides gallery side frames so "tap side frame" applies FX-on only; leader math hardcodes stage geometry). Awaiting qa browser pass before reconciliation. |

## P7 local feature checkpoint

20261213-1521-p7 · Codex · 2026-12-13 15:21 UTC. Owner authorized P7a and P7b only, separately from the prior P8a audit. Create original illustrative models for the four existing controls. Baseline and evidence in `.local-runs/20261213-1521-p7/`. Local checks completed 15:29 UTC. No publication or changes to P8 ownership.

| Task | Result | Evidence |
| --- | --- | --- |
| P7a | Aerospace glider and heading dial, 67,152 bytes. Three.js lazy viewer, abort and loss handling, native slider and SVG fallback. | 320px comparison in aerospace-mechanical.png and fallback.png. Offscreen, stalled viewer, aborted model, missing WebGL, context loss, FX and route isolation passed in scenes3.log. |
| P7b | Mechatronics servo, 39,644 bytes. | Arm travel, horizontal drag and keyboard rotation passed. |
| P7b | Software & AI network, 35,216 bytes. | Layer separation, horizontal drag and keyboard rotation passed. |
| P7b | BioTech terrain, 25,984 bytes. | Water level, horizontal drag and keyboard rotation passed. |

See verification.md in the evidence directory for the independent review, emulated Chromium QA, final Firefox run, types and build checks. Physical phones remain unverified. Existing P8a evidence predates these scenes. Recheck affected criteria when resuming the separate audit.

## Motion and laptop feature

Codex local feature run · 14 December 2026 Jakarta · Page transitions, scroll reveals, division cube idle spin and Software & AI laptop with code progress. Baseline and evidence in `.local-runs/motion-laptop/`. P8a remains separate.

Completed locally. Native page transitions with a stable header, fallback entry animation, staggered scroll reveals, idle rotation at six degrees per second and a Software & AI laptop with a 0–100% editor in WebGL and SVG. Existing FX choice and reduced motion gate the new effects. The previous network-layer illustration is retired.

Evidence in `.local-runs/motion-laptop/` includes site-final.log (7 pages, 106 links, 66 asset references), browser.log (Firefox, 11 sizes), types.log (37 files clean), scenes.log (Chromium WebGL and SVG), navigation-final.log (scroll, cross-page effects and Back), screens-final.log (idle restart), and 3D/SVG screenshots at both slider limits. Independent review and QA identified delayed startup of cross-page effects, pointer focus blocking idle restart, SVG update and focus outline issues, fixed and rechecked. Phone sizes were simulated. P8a should include these changes in its next review. No deployment.

## Cube highlights and scroll fade

Codex · 14 December 2026 Jakarta · Local feature only. Active face lighting, four animated drawings, smooth indicator and prevention of the clear frame before a scroll fade. Baseline and checks in `.local-runs/cube-glow/`.

Active face glow and looping SVGs now follow the front face during idle rotation and inspection. The indicator slides between labels, including across mobile rows. Incoming sections start hidden and blurred below the fold, and outgoing sections fade near the header in browsers with view timelines. Native links and direct entries remain available. No deployment.

Verification in `.local-runs/cube-glow/` includes final-build.log (7 pages, 106 internal links, 66 asset references), types.log (37 files clean), verify.log (Chromium and Firefox first-frame sampling, chapter exit, direct entry and idle handoff), hover.log (control pause/resume) and qa/qa.log (all four animations, marker alignment, drag, FX off, reduced motion and static pages). Desktop and simulated phone widths only.


## P7c autonomous division showcases

Feature branch: feature/p7c-autonomous-division-showcases, based on 80bc182. Owner authorized branch implementation and deferred PR creation. Reuse the four original GLBs with procedural Three.js assemblies and effects, quaternion-based inspection, automatic sequences, visible/tab motion gating and static fallbacks. P7c is in review: browser/build checks cannot be run in this connected environment. Before opening or merging a PR, verify pnpm check:site, pnpm check:browser, pnpm check:scenes, pnpm check:projects and pnpm check:gallery in the project checkout, inspect the visual demonstrations and test touch devices. Reconcile P8a after verification. No production deployment.


## Project archive empty-state refinement

Owner authorized a separate feature branch, feature/project-archive-empty-state, based on 040f023. Preserve the existing folder animation and populated project story behavior. Empty folder inserts now represent Design, Build and Testing and are decorative rather than division links. The Projects index has an intentional archive empty state with one secondary link to the homepage division cube. Updated static and browser regression checks and documentation. No real project entries or release milestone statuses changed. Runtime verification remains outstanding: run check:site, check:projects, check:browser and check:gallery locally. PR creation and publication await owner instruction.
