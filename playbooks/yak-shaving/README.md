# Yak shaving

Use one small detour to unblock a task. A read-only agent reproduces a known failure, another diagnoses it, a separate agent makes a narrowly authorized repair, and a fresh verifier repeats the exact operation. The caller resumes the task.

From a disposable checkout with the local Yakimo plugin loaded, run:

```text
/yakimo:bake playbooks/yak-shaving/SKILL.md
```

Review both drafts under `baked/`. Follow the [isolated testing guide](../../BAKE.md) before adopting any JavaScript. After explicit installation in a test project, a typical invocation is:

```text
/baked-yak-shaving {"goal":"Run the CSV export demo","operation":"sh check-runtime.sh","blocker":"missing local runtime","scope":"Only create .tools/bin/runtime in this disposable checkout from the verified offline payload in assets. No network or global changes.","resume":"Run the CSV export demo"}
```

Replace all five fields with your task and a trusted, repeatable check. Keep the failure signature specific. Provide only the access needed for one reversible remedy. The skill asks the model to enforce scope and inspect command safety. It cannot guarantee either. Inspect the actual changes and repeat key checks yourself.

A successful handoff means the check passed. It leaves the original task pending. On a blocked result inspect partial edits and the rollback instructions before doing anything else.

## Reviewed example

The adjacent `baked/` directory contains the unmodified output of one compilation. It is outside the plugin and inactive. Its companion note describes the state at generation time. The mock suite runs that specific reviewed script with fake agents and no shell access through the harness. From the repository root run `node --test playbooks/yak-shaving/mock.test.mjs`. Review regenerated scripts before executing them, even in a test harness.
