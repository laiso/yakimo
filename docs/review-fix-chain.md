# Review, fix, and check again

Use `/yakimo:review-fix-chain` on a disposable Git checkout with Node.js 20+ and a trusted test suite. Start Claude Code with `claude --plugin-dir /path/to/yakimo/plugins/yakimo` and pass one JSON object on one line.

```text
/yakimo:review-fix-chain {"files":["billing.js","billing.test.js"],"tests":["billing.test.js"]}
```

Include every file the reviewer may inspect or edit, including regression tests. Use up to 30 tracked regular files with simple relative paths, no symlinks or globs. Choose self-contained tests, since the reviewer runs `node --test` on the listed JS files. The workflow accepts no shell command.

Each round starts **one new subagent**. It reads the current files, classifies findings, fixes serious issues itself, then runs the tests. A fresh reviewer gets the same request and sees the updated checkout. The controller keeps previous reports in memory. It never includes them in the next request. Reviews run in sequence so two agents never edit the same file at once.

The default `"threshold":1` covers catastrophic P0 and serious P1 findings. Set it to 2 to include limited-impact problems, or 3 to include minor ones. Lower-priority findings stay in the report. Set `"maxRounds"` from 1 to 5 (default 5), including the independent review after a repair.

## Read the result

Open `/workflows` and check `status` and the per-round `history`. Workflow completion alone tells you only that the script returned.

| Status | Meaning |
|---|---|
| `converged` | The latest reviewer reported no qualifying issues, no changes and passing tests. |
| `repeated` | A qualifying file, symbol and defect key recurred. The controller checks reports after each turn, so a second edit may already exist. |
| `limit` | The last reviewer made edits. No independent review of those edits remains in the budget. |
| `blocked` | Review, repair or test evidence was incomplete or inconsistent. Inspect any partial edits. |
| `invalid` | The input contract failed before any reviewer ran. |

The controller checks structured reports. Agents judge severity and identify root causes. Different wording can hide a repeat, and similar keys can collide. Fresh context isolates conversations, but the agents share the checkout and may infer earlier work. File scope is an instruction and a report check, not a filesystem sandbox. A test can run arbitrary code. Review the diff, including new files, and rerun the tests independently. No automatic commits or rollback.

The earlier [red-pen-loop](https://gist.github.com/laiso/236be6cee65c887f7c86b8d01f175911) used Codex to review and Claude to repair. This workflow uses the configured Claude Code agent for both jobs and changes reviewers between rounds.
