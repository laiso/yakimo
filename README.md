# Yakimo

A Claude Code plugin that takes a bug report and works toward a tested fix.

## Why

A playbook can say “reproduce the bug before editing.” The agent still decides when to move on. Yakimo puts that decision in a [dynamic workflow](https://code.claude.com/docs/en/workflows) so a missing reproduction stops the run.

## How

Five agents work in sequence. They **investigate** the report, **reproduce** it with a failing test, **diagnose** the cause, **repair** the code, then **verify** the change by rerunning the same test. A skipped step or failed check leaves the run incomplete.

## Use

In Claude Code, install the plugin and run it in a clean checkout with test dependencies installed.

```text
/plugin install yakimo --marketplace laiso/yakimo
/reload-plugins
/yakimo:yak-bug-fix Billing rounds 61 seconds down to one minute. Bill each started minute.
```

Review the diff and rerun the test before merging. [Demo, checks and limitations](GUIDE.md)

## Early results

Yakimo completed all five phases with **5 agents per run** on two bugs.

| Bug | Runs passing independent checks |
| --- | --- |
| Requests proxy authentication | 3/3 |
| Expensify offline expense approval | 3/3 |

These checks covered selected upstream tests for Requests and a UI replay plus a fixed regression test for Expensify, so six runs on two bugs cannot predict results on other issues.

## Acknowledgments

Thanks to Lauren Tan for [Pstack](https://github.com/cursor/plugins/tree/0e62c9820c8b4a4b755e5fd3d7942635298fdd4d/pstack) and its bug-fix playbook, which inspired this workflow.

[MIT](LICENSE) · [Pstack license](plugins/yakimo/PSTACK-LICENSE)
