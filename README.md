# Yakimo

You can ask a coding agent to reproduce a bug before editing. The agent still decides when to move on.

Yakimo adapts written playbooks from [pstack](https://github.com/cursor/plugins/tree/0e62c9820c8b4a4b755e5fd3d7942635298fdd4d/pstack) into [dynamic workflows](https://code.claude.com/docs/en/workflows) for Claude Code. A script assigns each phase to a separate subagent and checks its report before starting the next phase.

Yakimo v0.1.0 includes one workflow, `/yakimo:yak-bug-fix`, based on [pstack’s bug-fix playbook](https://github.com/cursor/plugins/blob/0e62c9820c8b4a4b755e5fd3d7942635298fdd4d/pstack/skills/poteto-mode/playbooks/bug-fix.md). Five subagents work in sequence to investigate the report, reproduce the bug, diagnose the cause, repair the code, and verify the fix. Repair starts only after a subagent reports a failing regression test.

## Use

The install command requires Claude Code v2.1.275 or later. On Pro, enable Dynamic workflows in `/config`. Start Claude Code in a clean, trusted checkout with test dependencies installed. Replace the billing example with your bug report.

```text
/plugin install yakimo --marketplace laiso/yakimo
/reload-plugins
/yakimo:yak-bug-fix Billing rounds 61 seconds down to one minute. Bill each started minute.
```

Use [`/yakimo:cognitive-writing`](COGNITIVE.md) to review a Markdown draft in reading order. It requires separately obtained Cognitive Writing tools.

Check `/workflows` for the result. A stopped run can leave partial edits. Review the diff and rerun the tests before merging. [Demo, checks and limitations](GUIDE.md)

With the [local plugin](BAKE.md), `/yakimo:bake` turns a playbook or `SKILL.md` into a draft workflow and review notes in `baked/`. You decide when to install it.

Use [`/yakimo:review-fix-chain`](REVIEW.md) for a bounded review of named files. Each reviewer fixes serious issues and runs the tests. A new reviewer then checks the current code.

## Early results

The pstack playbook asks the lead agent to delegate investigation and repair. Did that happen in practice?

We compared three earlier pstack runs with three Yakimo runs on the same [Expensify bug](https://github.com/Expensify/App/issues/46371) from [ts-bench](https://github.com/laiso/ts-bench) (SWE-Lancer task `46371_1127`).

| Approach | Subagents per run | Fixes passing independent checks |
| --- | --- | --- |
| pstack | 0, 0, 0 | 3/3 |
| Yakimo | 5, 5, 5 | 3/3 |

Only Yakimo split the work across subagents in these runs. All six patches passed the same UI replay and regression test. These results don’t establish that Yakimo produces better fixes.

Median runtime was 542 seconds for pstack and 690 for Yakimo. Median output rose from 23,166 to 55,542 tokens. [Experiment details](GUIDE.md#experiment-details)

In a separate check on [Requests #6027](https://github.com/psf/requests/issues/6027), Yakimo used five subagents and passed selected upstream tests in all three runs. We didn’t run pstack on this issue.

## Acknowledgments

Thanks to Lauren Tan for pstack. The name Yakimo is a nod to pstack’s `poteto-mode` and *yaki-imo*, Japanese for roasted sweet potato.

[MIT](LICENSE) · [pstack license](plugins/yakimo/PSTACK-LICENSE)
