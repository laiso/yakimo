# Yak shaving

Use one small detour to unblock a task. A read-only agent reproduces a known failure, another diagnoses it, a separate agent makes a narrowly authorized repair, and a fresh verifier repeats the exact operation. The caller resumes the task.

From a disposable checkout with the local Yakimo plugin loaded, run:

```text
/yakimo:bake playbooks/yak-shaving/SKILL.md
```

Review both drafts under `baked/`. Follow the [isolated testing guide](../../docs/bake.md) before adopting any JavaScript. After explicit installation in a test project, a typical invocation is:

```text
/baked-yak-shaving {"goal":"Run the CSV export demo","operation":"sh check-runtime.sh","blocker":"missing local runtime","scope":"Only create .tools/bin/runtime in this disposable checkout from the verified offline payload in assets. No network or global changes.","resume":"Run the CSV export demo"}
```

Replace all five fields with your task and a trusted, repeatable check. Keep the failure signature specific. Provide only the access needed for one reversible remedy. The skill asks the model to enforce scope and inspect command safety. It cannot guarantee either. Inspect the actual changes and repeat key checks yourself.

A successful handoff means the check passed. It leaves the original task pending. On a blocked result inspect partial edits and the rollback instructions before doing anything else.

## Reviewed example

The adjacent `baked/` directory contains the output of one compilation, with a later reviewed fix to path validation. It is outside the plugin and inactive. Its companion note describes the state at generation time. The mock suite runs that specific reviewed script with fake agents and no shell access through the harness. From the repository root run `node --test playbooks/yak-shaving/mock.test.mjs`. Review regenerated scripts before executing them, even in a test harness.

## Checking the handoff

In the local sandbox trial, the operation checked the reference Claude Code version and ran the bake tests. It exited 127 with Node.js missing. The repair agent verified two already staged binaries and linked them under the disposable project's `.tools/bin/`. The verifier repeated the same check and all ten bake tests passed. Neither the base CLI nor the system PATH needed replacement.

The next step, `/yakimo:bake bug-fix.md`, also required a valid Claude login. That was outside the repair scope. Keep authentication with the user and test the returned action separately, even after a successful recheck.

After the user renewed the sandbox login, the returned command generated both drafts in a fresh directory inside that same sandbox. The project-local Node.js installation passed the draft checker and nine control-flow tests with mock agents. The new draft remained outside the plugin.
