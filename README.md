# Yakimo

You can ask a coding agent to reproduce a bug before editing. The agent still decides when to move on.

Yakimo turns written playbooks such as those in [pstack](https://github.com/cursor/plugins/tree/0e62c9820c8b4a4b755e5fd3d7942635298fdd4d/pstack) into [dynamic workflows](https://code.claude.com/docs/en/workflows) for Claude Code. JavaScript assigns each phase to a subagent and checks its report before moving on.

## Commands

| Command | Use | Agent specification |
| --- | --- | --- |
| [`/yakimo:yak-bug-fix <issue>`](docs/yak-bug-fix.md) | Investigate, reproduce, diagnose, repair and verify. Repair requires a reported failing regression. | [Bug fix](specs/yak-bug-fix.md) |
| [`/yakimo:review-fix-chain <json>`](docs/review-fix-chain.md) | Have each reviewer fix serious findings and run tests, then start a fresh review. | [Review loop](specs/review-fix-chain.md) |
| [`/yakimo:cognitive-writing <draft.md>`](docs/cognitive-writing.md) | Review a draft in order with separately obtained Cognitive Writing tools. | [Cognitive Writing](specs/cognitive-writing.md) |
| [`/yakimo:bake <file>`](docs/bake.md) | Turn a playbook or `SKILL.md` into drafts under `baked/` for explicit adoption. | [Bake skill](specs/bake.md) |

For the checkout version, start Claude Code in your project with `claude --plugin-dir /path/to/yakimo/plugins/yakimo`. The [yak-shaving example](playbooks/yak-shaving/README.md) stays outside the plugin ([spec](specs/yak-shaving.md)).

## Use

The install command requires Claude Code v2.1.275 or later. On Pro, enable Dynamic workflows in `/config`. Start Claude Code in a clean, trusted checkout with test dependencies installed. Replace the billing example with your bug report.

```text
/plugin install yakimo --marketplace laiso/yakimo
/reload-plugins
/yakimo:yak-bug-fix Billing rounds 61 seconds down to one minute. Bill each started minute.
```

Check `/workflows` for the result. A stopped run can leave partial edits. Review the diff and rerun the tests before merging.

## Early results

The [pstack bug-fix playbook](https://github.com/cursor/plugins/blob/0e62c9820c8b4a4b755e5fd3d7942635298fdd4d/pstack/skills/poteto-mode/playbooks/bug-fix.md) asks the lead agent to delegate investigation and repair.

We compared three earlier pstack runs with three Yakimo runs on the same [Expensify bug](https://github.com/Expensify/App/issues/46371) from [ts-bench](https://github.com/laiso/ts-bench) (SWE-Lancer task `46371_1127`).

| Approach | Subagents per run | Fixes passing independent checks |
| --- | --- | --- |
| pstack | 0, 0, 0 | 3/3 |
| Yakimo | 5, 5, 5 | 3/3 |

Only Yakimo split the work across subagents in these runs. All six patches passed the same UI replay and regression test. These results don’t establish that Yakimo produces better fixes.

Median runtime was 542 seconds for pstack and 690 for Yakimo. Median output rose from 23,166 to 55,542 tokens. [Experiment details](docs/yak-bug-fix.md#experiment-details)

In a separate check on [Requests #6027](https://github.com/psf/requests/issues/6027), Yakimo used five subagents and passed selected upstream tests in all three runs. We didn’t run pstack on this issue.

## Acknowledgments

Thanks to Lauren Tan for pstack. The name Yakimo is a nod to pstack’s `poteto-mode` and *yaki-imo*, Japanese for roasted sweet potato.

[MIT](LICENSE) · [pstack license](plugins/yakimo/PSTACK-LICENSE)
