# Claude Code Operating Guide — Axiom

**Prepared:** 2026-11-13  
**Scope:** Local Claude Code CLI, VS Code integration and Desktop app, all launched against this workspace root.

## Workspace launch

1. Open the extracted workspace root (the folder containing `CLAUDE.md`, `.claude/`, `DOCS_ROOT/`, and `CODE_REPO/`).
2. Start Claude Code from that root, so the workspace-level instructions/settings and both documentation/code paths are visible.
3. Run `/status` to confirm the project settings source. Run `/doctor` to inspect configuration issues.
4. Verify the installed version and current docs before changing hook/agent frontmatter; the configured command-hook `onFailure: block` behavior requires Claude Code v2.1.295 or later. If your installed version is older, upgrade before relying on fail-closed hook behavior.
5. Start with M0-P1 only. M0-P5 verifies the actual local CLI, hooks, Skills and Subagents after the owner has installed Claude Code.

## Configuration map

- `../CLAUDE.md`: concise workspace map and boundaries.
- `../.claude/rules/`: path-scoped rules (loaded only when matching code paths are relevant).
- `../.claude/skills/`: four reusable procedures; only the Skill name/description is surfaced at startup and the full procedure loads when invoked.
- `../.claude/agents/`: code-reviewer, qa-auditor, security-reviewer; all read-only, with Read/Grep/Glob only (no shell access).
- `../.claude/settings.json`: protected paths, ask permissions and destructive-command hook.

## Important scope limitations

- This package was statically checked for JSON syntax and tested for hook behavior with Node.js 22. The Claude Code CLI is not installed in the preparation container; `/status`, `/doctor`, subagent discovery and hook loading must be verified on the owner's Windows environment during M0-P5.
- `DOCS_ROOT/` is protected from normal agent edits. If a new ADR or decision-register amendment is owner-approved, the owner must explicitly authorize a documentation-finalization task or apply/review the change separately.
- The shared project settings file is read when Claude Code starts from the workspace root. Do not start only from `CODE_REPO/` unless you deliberately copy/reconfigure this shared setup.

## Official references checked on 2026-11-13

- Claude Code settings and precedence: https://code.claude.com/docs/en/settings
- Claude Code hooks reference: https://code.claude.com/docs/en/hooks
- Claude Code skills, rules and subagents overview: https://claude.com/blog/steering-claude-code-skills-hooks-rules-subagents-and-more
- OpenAI Harness Engineering and progressive disclosure: https://openai.com/index/harness-engineering/
