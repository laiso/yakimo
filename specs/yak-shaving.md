# yak-shaving example

Keep this reviewed draft outside the distributed plugin. Accept a JSON object with exactly five nonempty strings, `goal`, `operation`, `blocker`, `scope` and `resume`.

In a disposable checkout with the local plugin loaded, run the following command.

```text
/yakimo:bake playbooks/yak-shaving/SKILL.md
```

Review both drafts under `baked/`. Follow the [isolated testing guide](bake.md) before adopting any JavaScript. After explicit installation in a test project, try this example.

```text
/baked-yak-shaving {"goal":"Run the CSV export demo","operation":"sh check-runtime.sh","blocker":"missing local runtime","scope":"Only create .tools/bin/runtime in this disposable checkout from the verified offline payload in assets. No network or global changes.","resume":"Run the CSV export demo"}
```

Replace all five fields with your task and a trusted, repeatable check. Keep the failure signature specific. Provide only the access needed for one reversible remedy. Inspect the changes and repeat key checks independently because the model judges command safety and scope.

**Agent instructions.** Inspect the operation for safety. Reproduce the blocker without edits, diagnose one reversible remedy and authorize a separate repair agent only within scope. A fresh verifier repeats the original check. Leave the main task to the caller.

**JavaScript checks.** Reject invalid input or incomplete evidence. Return `already_clear` on initial success. A failure must contain the specified signature before diagnosis. Allow one repair. Require a successful recheck with the same operation and matching check file digests before returning `recovered`. A blocked run may leave edits. Inspect the evidence and rollback instructions. Neither successful handoff establishes completion of the main task.

[Sandbox evidence](../playbooks/yak-shaving/README.md#checking-the-handoff) · [Source](../playbooks/yak-shaving/SKILL.md) · [Reviewed draft](../playbooks/yak-shaving/baked/baked-yak-shaving.js) · [Tests](../playbooks/yak-shaving/mock.test.mjs)
