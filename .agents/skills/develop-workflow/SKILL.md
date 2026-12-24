---
name: develop-workflow
description: Use when adding or revising a Yakimo workflow, or porting an existing skill or playbook into a Claude Code Dynamic Workflow in this repository.
---

# Develop a Yakimo workflow

This is a contributor skill. Keep it outside the distributed plugin. Work in a disposable checkout and run commands from the repository root.

## Choose a starting point

- **Imports must go through bake.** When porting an existing natural-language skill or playbook such as pstack, record the upstream URL, revision, source path and license. Check redistribution rights and retain attribution. Follow [BAKE.md](../../../BAKE.md) and run `/yakimo:bake playbooks/<name>/SKILL.md` with the actual local source path.
- **Native Yakimo features may use direct JavaScript.** [Review-fix-chain](https://github.com/laiso/yakimo/pull/2) took this route. Define inputs, permissions, evidence, retry limits and terminal states in tests. Use Claude Code's `/workflow-authoring` for the runtime contract. Put a distributable workflow in `plugins/yakimo/workflows/`. If you prefer to describe decisions in prose first, write `playbooks/<name>/SKILL.md` and bake it as [yak-shaving](../../../playbooks/yak-shaving/README.md) did.

For baked work, preserve the original `baked/*.js` and Markdown note together with their hashes. Record how each required source step, branch and stop maps to a workflow label or gate. Document unsupported behavior and manual handoffs. Run `node tools/check-draft.mjs baked/<draft>.js` for syntax and conventions. Improve the source or baker and regenerate in a fresh directory if the translation failed. Label any later edited copy a reviewed derivative and describe the changes.

## Verify either route

1. **Run the real command.** Inspect the prompts and commands first. For a draft, copy only the reviewed JS into an isolated test project's `.claude/workflows/`. For a plugin workflow, load the checkout with `claude --plugin-dir /path/to/yakimo/plugins/yakimo`. In a fresh session exercise the user-facing slash command. Check the journal and independently repeat the key operation. Test failure paths too. Missing evidence, failed checks and unreviewed final edits cannot establish success.
2. **Get independent review.** Use `/yakimo:review-fix-chain` with explicit tracked files and Node tests. If the loaded plugin lacks it, use a separate reviewed checkout of [PR #2](https://github.com/laiso/yakimo/pull/2) as the plugin and follow its `REVIEW.md`. Keep that dependency out of your diff. If unavailable, get a fresh independent review and disclose that the chain did not run. Inspect fixes, require a fresh review at the chosen threshold and record deferred findings.
3. **Verify fixes.** Show regressions failing before and passing after the fix. Rerun `node --test test/*.mjs playbooks/*/mock.test.mjs`, additional focused tests and the real entry point for changed behavior. Distinguish mock results from live runs. Record the revision, command, model, before/after evidence and anything unverified.
4. **Prepare a focused PR.** Keep examples inactive unless distribution was requested. Exclude private logs, credentials, local paths and unrelated changes. With publication authorized, open a separate PR with evidence and limitations. Credit the AI products actually used with links and model names where known.
