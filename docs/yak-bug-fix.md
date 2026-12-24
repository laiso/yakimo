# Try the bug-fix workflow

## Try the demo

From this repository's root, copy the intentionally broken Python example into a fresh Git repository. This needs Python 3 and Git.

```sh
plugin="$PWD/plugins/yakimo"
work=$(mktemp -d)
cp -R demo/. "$work/"
cd "$work"
git init -q
git add .
git -c user.name=Demo -c user.email=demo@example.invalid commit -qm "Demo baseline"
python3 -m unittest
claude --plugin-dir "$plugin" -- "/yakimo:yak-bug-fix $(cat issue.txt)"
```

The initial test covers exact minutes and should pass. After the workflow finishes, inspect the new test and the production change. Exit Claude Code and run the following in the same shell.

```sh
git status --short
git diff
python3 -m unittest
python3 -c 'from billing import minutes; assert [minutes(n) for n in (0, 1, 60, 61)] == [0, 1, 1, 2]'
```

## What happens

1. **Investigate** checks the working tree and traces the reported behavior.
2. **Reproduce** adds a regression in one test file and runs it. The workflow expects an assertion failure with exit code 1.
3. **Diagnose** uses the observed failure to narrow down the cause.
4. **Repair** changes production code while keeping the regression intact.
5. **Verify** reviews the diff and reruns the original command. The workflow checks the reported test path, SHA-256 checksum, command, exit code and test counts.

Each phase uses a separate agent and consumes your Claude usage allowance. A blocked phase stops the sequence. Partial edits remain in the checkout. Review them before starting again. Check the workflow's completion in `/workflows` even if the CLI exits successfully.

The final status `local_pass_reported_only` describes agent-reported evidence. Matching test counts alone cannot tell you whether the specific failing test passed or was skipped. Review the diff, run tests independently and check the user-facing behavior. A unit test alone cannot confirm a UI fix. Command format checks do not sandbox repository code. Use normal permission checks and an isolated environment for unfamiliar code.

## Bake a local playbook

Run `/yakimo:bake docs/checks.md` to draft a workflow and a review note in `baked/`. Review and test the draft in isolation before copying it into `.claude/workflows/`. [Setup and review steps](bake.md)

## Test the workflow logic

From this repository's root with Node.js 20 or later, run `node --test test/*.mjs`. These offline tests cover the hand-written workflow, skill metadata and draft checker.

## Experiment details

**Expensify.** We compared three earlier runs of `/pstack:poteto-mode` (pstack 0.15.51) with three runs of `/yakimo:yak-bug-fix` on [one SWE-Lancer task](https://github.com/laiso/ts-bench/blob/dcf7d44fa47f05a2849090e5e16fe67e8af96eff/data/v2-top-reward-tasks.json#L691). The Unhold option disappeared after partial approval offline. Both groups used the same issue text and container image, Claude Code 2.1.355, and Opus 5.5 at xhigh effort. We checked each patch separately with a UI replay and the same regression test.

For pstack we used Claude Code’s subagent count. For Yakimo we counted distinct subagent IDs in the workflow logs. Runtime covers the CLI session, excluding setup and grading. Output tokens include all models in the session. The runs differed in timing, prompts, and cache state, so the comparison cannot isolate the cost of delegation.

**Requests.** For SWE-bench Verified task [`psf__requests-6028`](https://github.com/psf/requests/pull/6028), we checked each Yakimo patch against two upstream regression cases and three existing tests. These results cover individual issues only.
