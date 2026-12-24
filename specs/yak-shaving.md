# yak-shaving example

Keep this reviewed draft outside the distributed plugin. Accept a JSON object with exactly five nonempty strings, `goal`, `operation`, `blocker`, `scope` and `resume`.

**Agent instructions.** Inspect the operation for safety. Reproduce the blocker without edits, diagnose one reversible remedy and authorize a separate repair agent only within scope. A fresh verifier repeats the original check. Leave the main task to the caller.

**JavaScript checks.** Reject invalid input or incomplete evidence. Return `already_clear` on initial success. A failure must contain the specified signature before diagnosis. Allow one repair. Require a successful recheck with the same operation and matching check file digests before returning `recovered`. A blocked run may leave edits. Inspect the evidence and rollback instructions. Neither successful handoff establishes completion of the main task.

[Source](../playbooks/yak-shaving/SKILL.md) · [Reviewed draft](../playbooks/yak-shaving/baked/baked-yak-shaving.js) · [Tests](../playbooks/yak-shaving/mock.test.mjs)
