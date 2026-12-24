# Yak shaving

See the [specification](../../specs/yak-shaving.md) for setup, invocation and stop conditions.

## Reviewed example

The adjacent `baked/` directory contains the output of one compilation, with a later reviewed fix to path validation. It is outside the plugin and inactive. Its companion note describes the state at generation time. The mock suite runs that specific reviewed script with fake agents and no shell access through the harness. From the repository root run `node --test playbooks/yak-shaving/mock.test.mjs`. Review regenerated scripts before executing them, even in a test harness.

## Checking the handoff

In the local sandbox trial, the operation checked the reference Claude Code version and ran the bake tests. It exited 127 with Node.js missing. The repair agent verified two already staged binaries and linked them under the disposable project's `.tools/bin/`. The verifier repeated the same check and all ten bake tests passed. Neither the base CLI nor the system PATH needed replacement.

The next step, `/yakimo:bake bug-fix.md`, also required a valid Claude login. That was outside the repair scope. Keep authentication with the user and test the returned action separately, even after a successful recheck.

After the user renewed the sandbox login, the returned command generated both drafts in a fresh directory inside that same sandbox. The project-local Node.js installation passed the draft checker and nine control-flow tests with mock agents. The new draft remained outside the plugin.
