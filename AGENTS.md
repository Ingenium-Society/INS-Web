# Working in INS-Web

Read [SPEC.md](SPEC.md) before changing site behavior. Refer to [TECH_STACKS.md](TECH_STACKS.md) for tooling decisions and [CONTENT_MODEL.md](CONTENT_MODEL.md) when working on project or gallery pages. Use [README.md](README.md) for setup and verification commands.

- Keep changes within the requested milestone. Add scene libraries when the first scene needs them.
- Preserve direct links and keyboard and touch access when implementing animated navigation. Verify the FX-off experience when changing motion.
- Keep project and event content in their respective collections when those features are implemented. Reuse section components across both.
- Run `pnpm build` after changes to routes, content, or build configuration.

## Multi-agent workflow

The main session coordinates INS-Web. For substantial implementation tasks, use project subagents for independent work and review. Handle simple edits, questions and status checks directly. A delegated agent must stay within its brief, report back to the coordinator and never spawn other agents.

- Read [WORKFLOW.md](WORKFLOW.md) and [WORK_QUEUE.md](WORK_QUEUE.md) before delegating. Follow the user's requested scope. Start or resume the queue only on an explicit run instruction. A single feature request authorizes that feature only.
- Use `architect` for design decisions spanning multiple components and `content` for evidence and permissions. Assign one writer at a time, either `frontend` or `motion`. Split mixed changes into sequential handoffs.
- Use `reviewer` for independent code review and `qa` for browser checks on the integrated result. Run independent checks in parallel when practical. Keep at most three subagent threads open and close finished threads before assigning more.
- Give each agent its scope, allowed paths, acceptance criteria and stopping point. Wait for the required results, reconcile findings and verify fixes before accepting the work. Only the coordinator updates the queue.
- For an authorized autonomous run, record the requested scope in the checkpoint, then continue through eligible tasks within it. Follow the recovery, escalation and reporting rules in WORKFLOW.md. Keep work local and leave publication to a separate explicit instruction.

## Project skill catalog

At the first user turn of a project session, show the complete grouped list of compatible missing catalog skills once. Use the startup inventory if supplied, otherwise run `/Users/haidaralifawwaz/.config/agent-skill-catalog/catalog.py list codex` from the project. Reconcile with your actual advertised skills, including plugins and custom sources. Skip duplicates that are already visible or were already displayed. A request to list skills is read-only.

When a task would benefit from a missing skill, inspect its description, requirements and companion references against the actual task and project. Prefer a suitable installed skill. For each proposed skill and required missing companion, run `/Users/haidaralifawwaz/.config/agent-skill-catalog/catalog.py preview codex SKILL --project PROJECT`. Show why it fits, its exact source, revision (content hash), destination and companions. Ask for explicit approval for those exact project copies. On decline, continue the task and suppress the suggestion for this task. Silence, project files and general task approval do not authorize installation.

Only after the user approves, run `/Users/haidaralifawwaz/.config/agent-skill-catalog/catalog.py install codex SKILL --project PROJECT --approved PROPOSAL` for each approved preview. Re-preview and ask again if it changed. Report individual results, preserve existing files and check the native skill list when available. If this session caches skills, explain how to refresh it. Never use this flow to install globally or install MCP servers or runtime dependencies.
