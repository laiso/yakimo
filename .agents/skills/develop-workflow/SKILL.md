---
name: develop-workflow
description: Use when adding or revising a Yakimo workflow, or porting an existing skill or playbook into a Claude Code Dynamic Workflow in this repository.
---

# Develop a Yakimo workflow

This is a contributor skill. Keep it outside the distributed plugin. Work in a disposable checkout and run commands from the repository root.

## Choose the source and destination

- Start with the [command index](../../../README.md#commands). Read or update `specs/<name>.md` for the single source of truth for each command. Use plain English. Cover inputs, permitted actions, evidence, stops and handoffs. Separate model instructions from checks the controller enforces. Link the implementation and tests.
- Keep the index short. Include necessary setup, a runnable example, limitations and verification in the same spec. Link to it from the index and source notes. Avoid parallel guides. Check relative links after moving files.
- `playbooks/` holds selected upstream material, original procedures and bake records. A direct implementation needs no playbook.
- `plugins/yakimo/workflows/` ships verified JavaScript, whether written directly or derived from a bake. Promote only the reviewed script after testing.

**Imports must go through bake.** Pin the upstream commit and bring in only the target procedure and required license notices. Never copy all of pstack. For example, organize a new pstack import as shown below.

```text
playbooks/pstack/bug-fix/
  bug-fix.md      # original filename or SKILL.md
  SOURCE.md       # provenance and step mapping
  baked/          # generated JavaScript and review note
```

In `SOURCE.md`, record the upstream URL, full commit SHA, source path, license and attribution. Check redistribution rights. Map each required source step, branch and stop to a workflow label or gate. Link dependencies at the same commit. For pstack bug-fix, cover control/Non-negotiables, Subagents, why, tdd, architect/interrogate and Opening a PR. Mark each item `implemented`, `manual` or `out-of-scope` and explain handoffs or omissions. Retain the upstream MIT copyright and permission notice with copied pstack material.

**Native Yakimo features may use direct JavaScript.** [Review-fix-chain](https://github.com/laiso/yakimo/pull/2) took this route. Define inputs, permissions, evidence, retry limits and terminal states in tests. Consult Claude Code's `/workflow-authoring`. If starting from prose, use `playbooks/yakimo/<name>/SKILL.md`.

**When baking**, follow [the bake spec](../../../specs/bake.md). For example, run `/yakimo:bake playbooks/pstack/bug-fix/bug-fix.md`. Check the draft with `node tools/check-draft.mjs baked/<draft>.js` for syntax and conventions. Archive the original JS and Markdown note from the project's `baked/` together with their hashes under the playbook's `baked/`. If translation fails, improve the source or baker and regenerate in a fresh directory. Label later edits as a reviewed derivative and document the changes.

**Historical exceptions.** The hand-written `yak-bug-fix` predates bake. [Yak-shaving](../../../playbooks/yak-shaving/README.md) remains in `playbooks/yak-shaving/` with its reviewed example. Leave both in place without rebaking them to match this layout.

## Verify either route

1. **Run the real command.** Inspect the prompts and commands first. For a draft, copy only the reviewed JS into an isolated test project's `.claude/workflows/`. For a plugin workflow, load the checkout with `claude --plugin-dir /path/to/yakimo/plugins/yakimo`. In a fresh session exercise the user-facing slash command. Check the journal and independently repeat the key operation. Test failure paths too. Missing evidence, failed checks and unreviewed final edits cannot establish success.
2. **Get independent review.** Use `/yakimo:review-fix-chain` with explicit tracked files and Node tests. Use the current plugin from `main` and follow the [review guide](../../../specs/review-fix-chain.md). If unavailable, get a fresh independent review and disclose that the chain did not run. Inspect fixes, require a fresh review at the chosen threshold and record deferred findings.
3. **Verify fixes.** Show regressions failing before and passing after the fix. Rerun `node --test test/*.mjs playbooks/*/mock.test.mjs`, then repeat the real entry point for changed behavior. The glob misses nested playbooks. Run their tests explicitly, for example `node --test playbooks/pstack/bug-fix/mock.test.mjs` when present. Distinguish mock results from live runs. Record the revision, command, model, before/after evidence and anything unverified.
4. **Prepare a focused PR.** Keep examples inactive unless distribution was requested. Exclude private logs, credentials, local paths and unrelated changes. With publication authorized, open a separate PR with evidence and limitations. Credit the AI products actually used with links and model names where known.
