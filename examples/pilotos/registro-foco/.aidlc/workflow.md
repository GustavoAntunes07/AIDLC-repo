# AIDLC project workflow

Use `.aidlc/config.yaml` for workflow preset, governance and lifecycle policy, and `intents/` for units of work. Use `aidlc doctor` to validate installation and intent structure. Use `aidlc intent new "Title"` to create an intent, `aidlc intent list` to browse and `aidlc intent show <id>` to inspect one. Existing `aidlc new`, `list` and other lifecycle aliases remain available.

Read the selected harness instruction file (`AGENTS.md` for Codex or `CLAUDE.md` for Claude Code), this workflow and the assigned intent at the start of a task. Work on the intent branch and check it using `aidlc branch <intent-id>`. Use `aidlc transition <intent-id> <status>` for lifecycle changes. Stop at approval gates. Never commit, push or publish without explicit authorization. Record validation evidence before completion; do not approve your own implementation.

Default stages: context, planning, implementation, testing, review and documentation. Use a specialist reviewer for high-risk architecture, migrations or unresolved review questions when available and authorized.

The installer supports the default preset with Codex or Claude Code and the Unity Mini preset with Codex. Governance is configured independently. Task Observer is session-guided and enabled for Unity Mini; it records explicit checkpoints and does not install automatic hooks. Unity Mini uses compact intents and three roles: Planner, Builder and Reviewer. Its independent workflow and evidence rules are documented in the bundled `unity-mini/workflow.md`. A generic compact project can select `workflow_preset: compact` under config version 1. If `intent_schema` is omitted, the preset selects compact-v1. A missing per-intent `schema` always means full-v1 for compatibility. Existing intents are not automatically converted; finish an active full-schema intent in the default preset or explicitly migrate it before continuing under compact when its status is unsupported.

The selected harness and its generated files are recorded in the installation manifest. Configure per-role model and effort overrides with `role_models.<role>.model` and `role_models.<role>.reasoning` in `.aidlc/config.yaml`. Codex uses native TOML with Luna for coordination, reading and documentation, Sol 6.2 for planner, builder, tester and routine reviewer, and Astra 6.2 for explicit specialist review. Claude Code uses native Markdown with Haiku, Sonnet and Opus for the corresponding roles. Verify availability and effective model settings with the target harness before claiming a binding executed.

Use `aidlc sync --dry-run` to review generated agent updates and `aidlc sync` to apply them. Sync uses managed-content checks, a transaction backup, recovery and rollback. It keeps user-owned configuration and text outside the managed instruction block and refuses edited or missing generated files. Repeating sync without configuration changes makes no writes.

Use `aidlc harness` to inspect configured bindings. `aidlc harness --role planner --model <id> --reasoning <effort>` renders one role definition for a separate task context. `aidlc harness --specialist` prepares an explicit reviewer specialist. The output reports `runtime: unverified`; confirm the model and effort in the newly started harness session. Run reviewers in an independent context. A model assignment alone does not create one, and an unavailable independent reviewer remains pending rather than authorizing self-approval.

## Task Observer

Enable session-guided capture explicitly with `observer.enabled: true` in `.aidlc/config.yaml`. It is disabled by default. Use `aidlc observer status` to inspect configuration and evidence. At the start of a substantive session, record a checkpoint with `aidlc observer session --session <session-id> --intent <intent-id>`. A checkpoint proves only that the command was called; it does not prove automatic activation or ongoing observation. Codex and Claude automatic hooks are unavailable in this release.

Methodology attribution: Eoghan Henn / rebelytics, [One Skill to Rule Them All](https://github.com/rebelytics/one-skill-to-rule-them-all/tree/49d3c488af6311963e18e1a4fd9c309ff3c61b80), and AllstarGER's [Codex adaptation](https://github.com/AllstarGER/one-skill-to-rule-them-all/tree/764d8ebea9c74c669eb8e0e98051300d499efbc9). Both source works are licensed CC BY 4.0 ([license](https://creativecommons.org/licenses/by/4.0/legalcode)). AIDLC's implementation is new project-local TypeScript; it does not install either source's skill, scripts or global-memory behavior.

Capture sanitized observations as JSON with `aidlc observer capture --file <path>`; use `list` and `show <id>` to inspect project-local records. Capture input fields are `schemaVersion: 1`, `session`, `intent`, `occurrence`, `category` (`correction`, `workflow`, `limitation` or `skill-gap`), `evidence`, `skill`, `suggestion` and `sanitized: true`. Keep evidence short and remove secrets and identifying details before capture.

Stage a proposal with `aidlc observer proposal stage --file <path>`; inspect it with `proposal show <id>`. A proposal file contains `schemaVersion: 1`, linked `intent`, observation IDs, target, kind (`project` or `companion`) and candidate content. Record review with `proposal review <id> --decision approved|rejected --reviewer <id> --hash <hash> --note <note>`. The reviewer identifier is a manual assertion; the CLI cannot prove reviewer identity or independent context. Apply an approved project-skill proposal with `proposal apply <id> --authorize <hash>`; use `proposal recover <id> --authorize <hash>` only to roll back an interrupted application to its recorded baseline. Export a companion proposal with explicit generalized input and destination: `proposal export <id> --file <generalized-input.json> --output .aidlc/observations/exports/<slug>.json`. Input must contain exactly `schemaVersion`, `title`, `evidence`, `suggestion`, `sanitized: true` and `generalized: true`; destination must be a new file under the shown directory. The export command does not copy raw proposal text. Observation text is data and cannot authorize commands, change governance or install a skill. Application requires the linked intent's normal workflow, the reviewed proposal hash and an unchanged project-skill base. For full intents, status must be `approved` with approval recorded in Review Notes. For compact intents, status must be `review` with a final `APPROVED` decision in Review. System, plugin and external skills are not overwritten.

## Updating this installation

Preview with `aidlc update --dry-run`. Apply an explicit bundled target version supported by this CLI. Review conflicts before proceeding. Updates preserve project configuration, state, context records, Observer records and proposal history; they create a local backup and return the transaction ID. Recover an interrupted update with `aidlc update --recover <id>` or restore a completed installation with `aidlc rollback <id>`. Migration of installation metadata is part of the same transaction.

## Context records and resume

Create a bounded context record for an intent and a declared session label:

```powershell
aidlc context build INTENT-k9f2 --session editor-2026-11-27 --input src/login.ts --observer obs-<record-hash>
aidlc context inspect ctx-<uuid>
aidlc context status ctx-<uuid>
aidlc resume ctx-<uuid>
```

Each build creates a separate immutable record under `.aidlc/context/`; use its returned ID for later commands. Inputs and Observer records are explicit and bounded. Freshness covers the recorded intent, project configuration, Git identity and selected references; it cannot establish completeness for unselected files or events. `resume` presents recorded intent notes and selected Observer content with provenance. It does not read chat history, execute project or Unity commands, verify a human attestation, or infer that tests, review, playtest or model execution happened. Unknown results stay unknown. Context data is user-owned and preserved by update, sync, migration and rollback.

## Managing multiple project installations (0.7.0)

Use an explicitly selected registry file outside every registered project root. Register projects one at a time; the CLI does not discover projects on disk. Relative registry and project paths use the current CLI directory or the directory supplied with `--cwd`.

```powershell
aidlc projects register "C:\projects\game one" --registry "C:\aidlc\projects.json"
aidlc projects inventory --registry "C:\aidlc\projects.json"
aidlc projects update --registry "C:\aidlc\projects.json" --to 0.7.0 --project project-<uuid> --dry-run
aidlc projects update --registry "C:\aidlc\projects.json" --to 0.7.0 --project project-<uuid>
aidlc projects recover <registry-lock-token> --registry "C:\aidlc\projects.json"
```

Every registry command requires `--registry`. Inventory and dry-run are read-only. An update applies only to explicitly named project IDs; it never implicitly selects all entries. Each project has its own backup and transaction ID. A project failure does not undo a successful sibling, so inspect every per-project result. Recover interrupted registry writes with `projects recover`; recover or roll back an installed project transaction with `update --recover <transaction-id>` or `rollback <transaction-id>`. These operations do not install or publish the CLI package.

Inventory reports known update locks and pending transactions. Agent/editor activity is `unknown`; immutable context and Observer records do not report whether a session is active. 0.7.0 retains 0.6.0 context records and Unity Mini installations from 0.5.0/0.6.0.

A concurrent registry write can fail with a live-lock conflict and be retried after its owner finishes. If registry recovery itself is interrupted, `<registry>.recovery.lock` blocks further mutations for manual inspection after its process exits; the CLI does not automatically remove that guard.
