# review-fix-chain

Use `/yakimo:review-fix-chain` on a disposable Git checkout with Node.js 20+ and a trusted test suite. Start Claude Code with `claude --plugin-dir /path/to/yakimo/plugins/yakimo` and pass one JSON object on one line.

```text
/yakimo:review-fix-chain {"files":["billing.js","billing.test.js"],"tests":["billing.test.js"]}
```

Accept one JSON object with `files` and `tests` lists of 1–30 unique paths each. List self-contained `.js`, `.cjs` or `.mjs` tests within `files`. Use simple relative paths without symlinks or globs. The controller constructs `node --test` from these paths. Reject unknown fields or malformed paths as `invalid`. Allow `threshold` 1–3 (default 1, covers P0 and P1, with higher numbers including less severe findings) and `maxRounds` 1–5 (default 5).

**Agent instructions.** Inspect every named tracked regular file. Classify findings, fix only qualifying defects yourself and run the specified Node tests. Stay within scope. Severity and root cause require judgment. File lists do not sandbox test execution.

**JavaScript checks.** Run sequential fresh reviewers without passing prior reports. Keep history in the controller. Block on agent errors, incomplete inspection, blockers, malformed findings, inconsistent fixes or out-of-scope edits. Require the exact test command, exit 0, at least one pass, no failures or skips and matching count lines.

- Return `converged` only after a valid round with no qualifying findings and no edits.
- Return `repeated` on recurrence of a qualifying file, normalized symbol and defect key. The repeat may already have been edited.
- Return `limit` when the final repair lacks a fresh review. Preserve history and inspect edits on any stop, including `blocked`.

Inspect `status` and `history` in `/workflows`. Reviewers share the checkout and can infer earlier edits. Different keys can hide repeats and similar keys can collide. Inspect the diff and new files and rerun tests independently. There is no automatic commit or rollback.

The earlier [red-pen-loop](https://gist.github.com/laiso/236be6cee65c887f7c86b8d01f175911) used Codex to review and Claude to repair. This workflow uses the configured Claude Code agent for both jobs and changes reviewers between rounds.

[Controller](../plugins/yakimo/workflows/review-fix-chain.js) · [Tests](../test/review-fix-chain.mjs)
