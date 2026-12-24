# review-fix-chain

Accept one JSON object with unique relative `files` and `tests` lists of 1–30 paths each. Tests must be listed JS files. Reject unknown fields or malformed paths as `invalid`. Allow `threshold` 1–3 (default 1, includes P0 and P1) and `maxRounds` 1–5 (default 5).

**Agent instructions.** Inspect every named tracked regular file. Classify findings, fix only qualifying defects yourself and run the specified Node tests. Stay within scope. Severity and root cause require judgment. File lists do not sandbox test execution.

**JavaScript checks.** Run sequential fresh reviewers without passing prior reports. Keep history in the controller. Block on agent errors, incomplete inspection, blockers, malformed findings, inconsistent fixes or out-of-scope edits. Require the exact test command, exit 0, at least one pass, no failures or skips and matching count lines.

- Return `converged` only after a valid round with no qualifying findings and no edits.
- Return `repeated` on recurrence of a qualifying file, normalized symbol and defect key. The repeat may already have been edited.
- Return `limit` when the final repair lacks a fresh review. Preserve history and inspect edits on any stop, including `blocked`.

[Controller](../plugins/yakimo/workflows/review-fix-chain.js) · [Tests](../test/review-fix-chain.mjs)
