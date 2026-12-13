# Autonomous delivery for INS-Web

One coordinator owns the outcome. One builder changes the site. A reviewer independently checks what a visitor would see. The owner sets the scope once, receives a short report and resolves decisions the team cannot make from the project files.

## Start or resume

Use this instruction in a project session when ready to authorize implementation.

> Run INS-Web autonomously through local release readiness for Phases 5–8. Follow AGENTS.md, WORKFLOW.md and WORK_QUEUE.md. Use subagents for independent work and review. Complete successive ready tasks, verify each result and save progress. Continue past missing inputs wherever possible. Bundle decisions for me. Keep everything local and stop before publication.

For a smaller run, replace “through local release readiness for Phases 5–8” with “through the end of Phase 5”. To pause, say “Pause INS-Web and save a checkpoint.” To resume, repeat the original instruction. A status request only reads the queue.

This is a runbook for an active session. It starts no background process. An interrupted session resumes from the last recorded evidence when invoked again. If a scheduled runner is added later, give it the same scope and one task per invocation. It should exit quietly if another run is active, nothing is ready or the authorized goal is complete.

## Who does what

The main session coordinates up to three concurrent subagents configured in [the project settings](.codex/config.toml). Choose the roles needed for each task. The agents inherit session permissions. Read-only responsibilities and the single-writer rule are instructions, so the coordinator must check the actual changes.

| Role | Responsibility | What it returns |
| --- | --- | --- |
| Coordinator | Read the brief and queue, verify the baseline, choose work, assign files, integrate, update the queue and report to the owner. | One verified result or a specific blocker, with the next task. |
| [architect](.codex/agents/architect.toml) | Resolve cross-cutting decisions before editing routes, schemas or shared interfaces. | A minimal plan, affected paths and acceptance criteria. |
| [frontend](.codex/agents/frontend.toml) | Build Astro pages, collections, responsive interfaces and repeatable tests. | Changed paths, checks and reproduction steps. |
| [motion](.codex/agents/motion.toml) | Implement gestures, animation and scene loading in a separate writing turn. | Changed paths, interaction checks and FX evidence. |
| [content](.codex/agents/content.toml) | Match supplied material to division IDs, trace claims and flag missing permissions. | Source map and missing fields for the builder. |
| [reviewer](.codex/agents/reviewer.toml) | Independently review the integrated changes against scope and acceptance criteria. | Prioritized findings, file references and reproduction steps. |
| [qa](.codex/agents/qa.toml) | Prepare cases during implementation and test the integrated build after handoff. | Pass, fail or unverified per criterion, coverage and evidence. |

Use the coordinator alone for small administrative changes. For substantive changes use a builder and a separate reviewer when available. If only one agent is available, perform the same steps sequentially and label the review as self-review. No worker recruits more agents.

**Delegation brief** — Give each worker the queue ID, goal, dependencies, files it may change, protected behavior, acceptance checks and stop condition. Share the spec and original evidence with the reviewer. Require the reviewer to reproduce results independently.

For Q1, assign `frontend` the build and link checks while `qa` independently inventories expected routes and fragments. Once the builder hands off, have `reviewer` examine the changes and `qa` exercise the same build. The coordinator records the evidence and gives any failures back to the builder.

## Run one task

1. **Recover.** Read [the queue](WORK_QUEUE.md), [project instructions](AGENTS.md), [spec](SPEC.md), [stack](TECH_STACKS.md), [setup](README.md) and [content model](CONTENT_MODEL.md). Check actual files and previous evidence. Respect the latest owner instruction, including the free-rotation cube below the emblem. Recheck stale or interrupted work before assigning anything.
2. **Claim.** Select the first unfinished row in scope whose dependencies passed and whose inputs are available. Record the run ID, task, owner and start time before edits. Only the coordinator writes the queue. Use one active coordinator in this shared folder. If a claim exists, verify that the old run has stopped before resuming it.
3. **Protect the baseline.** Inspect existing edits. This folder initially has no Git history. Save a dated local copy of affected source files outside the served tree, including config and lockfile if touched. Record its path and any newly created files. Keep one code writer. Do not initialize a remote, overwrite user changes or run concurrent builds in the same directory.
4. **Build and review.** Agree on the data shape or interface first. The builder works while the reviewer prepares independent cases. After handoff, freeze edits, run the checks below and give the reviewer the same output. Use separate temporary test folders for invalid data and synthetic media. Never mix fixtures with public content.
5. **Repair.** Give reproducible failures back to the builder. Rerun the failing check and adjacent regressions after each fix. After two unsuccessful repair rounds on the same failure, record the cause and isolate the task. Preserve the attempt separately. Restore only this run's changes if the baseline is broken and the affected files are unchanged by others. If ownership is unclear, pause writes to those files.
6. **Checkpoint.** Record evidence and the next concrete action. Mark a task done only when its required checks pass. Separate blocked content from working infrastructure. Continue with the next eligible task without asking for a phase-by-phase go-ahead inside the authorized scope.
7. **Stop.** End at the requested milestone, an explicit pause, local release readiness or exhaustion of independent work. Save the current state even when tests fail. Report the smallest decision or missing input that will unlock more work.

## Evidence required

| Change | Check against the integrated result |
| --- | --- |
| Any implementation | Use the pinned toolchain in README. Run `pnpm build` and inspect the static output. Verify links, fragment targets, missing assets and browser errors. Keep logs and screenshots outside `public/` and `dist/`. |
| Visible UI or navigation | Check 320px, 390px, tablet and desktop widths, landscape, keyboard focus, touch, direct entry, reload and Back. Inspect screenshots for clipping, contrast and readable labels. Verify core content and navigation without JavaScript. |
| Motion or media | Check first-visit reduced motion, explicit FX preference across pages, disabling FX mid-animation and interrupted loads. Inspect network requests for unwanted scene downloads. Preserve the emblem, free cube drag, reset, four division links and usable stills. |
| Collections | Exercise valid and invalid inputs, unique slugs, valid division IDs, related project references, ordered sections and a multi-division build with one canonical URL. Verify fixtures are absent from the final build. |
| Release candidate | Record browser and device coverage, measured performance and remaining exceptions. Distinguish simulated screens from physical phones. A missing test environment is an explicit verification gap. |

## Decisions and reporting

**Proceed independently** on reversible implementation choices in scope, responsive layouts, tests, small refactors, accessibility fixes, local previews and dependency choices already specified for the active milestone. Use installed skills first. Follow the exact skill approval rules in AGENTS.md.

**Keep moving when inputs are missing.** Use private test fixtures, honest empty states and the current SVG illustrations. Keep unconfirmed student identities, achievements and unapproved photos out of public output. Never promote the division example builds to real projects without evidence.

**Ask the owner** only for conflicting requirements that change the product, unverifiable facts or media permissions needed for publication, spending, credentials, destructive changes, sending material externally or deployment. Ask once for related decisions, explain the impact and give a recommended default. Silence leaves those actions pending. Continue unrelated authorized work.

**Report once per run**, plus urgent blockers that put existing work at risk. Keep routine detail in the queue. Use four lines covering what changed, what passed or remains unverified, what happens next, and decisions needed. Include a preview link when one is running. Never promise monitoring between sessions.
