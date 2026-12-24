# Yakimo

You can ask a coding agent to reproduce a bug before editing. The agent still decides when to move on.

Yakimo turns written playbooks such as those in [pstack](https://github.com/cursor/plugins/tree/0e62c9820c8b4a4b755e5fd3d7942635298fdd4d/pstack) into [dynamic workflows](https://code.claude.com/docs/en/workflows) for Claude Code. JavaScript assigns each phase to a subagent and checks its report before moving on.

## Commands

| Command | Use |
| --- | --- |
| [`/yakimo:yak-bug-fix <issue>`](specs/yak-bug-fix.md) | Investigate, reproduce, diagnose, repair and verify. Repair requires a reported failing regression. |
| [`/yakimo:review-fix-chain <json>`](specs/review-fix-chain.md) | Have each reviewer fix serious findings and run tests, then start a fresh review. |
| [`/yakimo:cognitive-writing <draft.md>`](specs/cognitive-writing.md) | Review a draft in order with separately obtained Cognitive Writing tools. |
| [`/yakimo:bake <file>`](specs/bake.md) | Turn a playbook or `SKILL.md` into drafts under `baked/` for explicit adoption. |

For the checkout version, start Claude Code in your project with `claude --plugin-dir /path/to/yakimo/plugins/yakimo`. The [yak-shaving example](specs/yak-shaving.md) stays outside the plugin.

## Use

The install command requires Claude Code v2.1.275 or later. On Pro, enable Dynamic workflows in `/config`. Start Claude Code in a clean, trusted checkout with test dependencies installed. Replace the billing example with your bug report.

```text
/plugin install yakimo --marketplace laiso/yakimo
/reload-plugins
/yakimo:yak-bug-fix Billing rounds 61 seconds down to one minute. Bill each started minute.
```

Check `/workflows` for the result. A stopped run can leave partial edits. Review the diff and rerun the tests before merging.

## Early results

On one Expensify bug, Yakimo used five subagents per run and pstack used none. Both passed independent checks in 3/3 runs. Yakimo also passed 3/3 on a Requests bug. [Methods, costs and limits](specs/yak-bug-fix.md#experiment-details)

## Acknowledgments

Thanks to Lauren Tan for pstack. The name Yakimo is a nod to pstack’s `poteto-mode` and *yaki-imo*, Japanese for roasted sweet potato.

[MIT](LICENSE) · [pstack license](plugins/yakimo/PSTACK-LICENSE)
