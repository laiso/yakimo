# Bake a playbook

Start Claude Code from a disposable, trusted project with this checkout's plugin loaded. Use an absolute path for the plugin directory.

```sh
claude --plugin-dir /path/to/yakimo/plugins/yakimo
```

In Claude Code, give the command one local procedure.

```text
/yakimo:bake docs/release-checks.md
```

Expect a draft in `baked/baked-release-checks.js` and a matching Markdown review. The title determines the slug. Bake asks Claude to translate decisions into JavaScript, use agents for work and return unresolved steps to you. It does not install the result. Keep the source and drafts out of public commits unless you have redistribution rights.

1. Read both files. Match every branch, stop and evidence requirement to the source. Inspect prompts for unsafe operations. The skill is a model instruction, not an access control. Use trusted inputs, normal permissions and an isolated copy without secrets.
2. From this checkout run `node tools/check-draft.mjs /path/to/baked/baked-release-checks.js`. This heuristic checks syntax and simple conventions without executing code. It can reject valid variants or miss unsafe behavior.
3. After review, test in a separate sandbox. Copy just the JS into that sandbox's `.claude/workflows/`, start a fresh session and invoke `/baked-release-checks <task>`. Exercise blocked paths too. Inspect the workflow journal and independently repeat key checks. An agent's report can be wrong.
4. Only after testing, explicitly copy the approved JS into your target project's `.claude/workflows/` without overwriting another workflow. Leave the hand-written plugin intact.

External skills, model rosters, permission grants and interactive prompts do not transfer automatically. Review any approximations, especially for concurrent edits, history changes and publication. Regeneration may produce a different script. Keep the reviewed bytes and the source revision together.

[Workflow runtime](https://code.claude.com/docs/en/workflows) · [Skills](https://code.claude.com/docs/en/skills)
