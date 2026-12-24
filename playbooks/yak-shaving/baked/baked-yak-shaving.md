# baked-yak-shaving

Draft workflow compiled from `source/SKILL.md` ("Yak shaving"). It has not been run. Review it and test it in an isolated project before copying it into `.claude/workflows/`.

It takes one small authorized detour: confirm a stated local failure, diagnose it, repair it, rerun the identical check, then hand the suspended task back. It makes at most four agent calls, in sequence.

## Runtime input

`args` is a string holding one JSON object, or a JSON-quoted copy of that string. All five fields are required and nonempty.

```json
{
  "goal": "Finish the CSV export feature",
  "operation": "node scripts/check-setup.js",
  "blocker": "Cannot find module './generated/config.json'",
  "scope": "Disposable copy at /tmp/export-sandbox. May create files under /tmp/export-sandbox/scripts/generated only. Trusted resource: /tmp/export-sandbox/templates.",
  "resume": "Run the export test suite"
}
```

Start the workflow from the project root, because that is where `operation` runs.

## Source mapping

| Source section | Script location or agent label |
| --- | --- |
| Contract: fields and formats | Input block before the first phase, no agent |
| Contract: safety limits | `RULES`, included in every agent prompt with the full contract |
| One detour, step 1 | `Reproduce` |
| One detour, step 2 | `Diagnose` |
| One detour, step 3 | `Repair` |
| One detour, step 4 | `Recheck` |
| Return | `stop()` for blocked results, `handoff` for the two successful ones |

## Results

| Status | When | Contents |
| --- | --- | --- |
| `blocked` | Any stop | `stage`, `reason`, `recovery`, `goal`, `evidence` |
| `already_clear` | The first run exits zero | `goal`, `resume`, `pending`, `evidence` (`before` only; there is no later run) |
| `recovered` | The recheck passes every gate | `goal`, `resume`, `pending`, `rollback`, `evidence` |

`evidence` always has `before`, `plan`, `repair` and `after`. Stages that did not run are `null`.

## Branches and failure tests

Use these cases for the isolated test. Each should give the listed result.

| Case | Expected result |
| --- | --- |
| Missing, empty, non-string or unknown field, or invalid JSON | `blocked` at `input`, no agents started |
| JSON-quoted copy of valid input | Same as the plain copy |
| Unsafe operation or vague scope | `blocked` at `reproduce` |
| Check already passes | `already_clear` after one agent |
| Check exits zero with no output | `blocked` at `reproduce` (the source requires output) |
| Check fails without the stated signature | `blocked` at `reproduce` |
| Cause unclear, out of scope, or a second blocker | `blocked` at `diagnose`, nothing edited |
| Plan includes a check file or a relative path | `blocked` at `diagnose`, nothing edited |
| Repair partial, blocked, without evidence, or touching an unplanned path | `blocked` at `repair`, with rollback instructions |
| Check still fails, or passes with the signature in its output | `blocked` at `recheck`, with rollback instructions |
| Check passes with no output | `blocked` at `recheck` |
| A check file's digest changed | `blocked` at `recheck` |
| Any agent skipped, cancelled or failed | `blocked` at that stage |

## What JavaScript enforces and what agents judge

JavaScript compares the values that agents report:

- the command string is identical to `operation`, and the run count is one
- exit code, nonempty output, and presence or absence of the signature
- the directory is the same in both runs
- changed paths are all in the plan, and planned paths do not overlap the check files
- check file digests match before and after the repair
- order of stages, the four-call ceiling, and no retries

Agents judge, and JavaScript cannot confirm:

- whether the operation is safe and repeatable, and whether the scope is explicit
- the cause, and whether a version difference is only incidental
- whether a path or step falls within the free-text `scope`
- whether the changes on disk match the report
- whether read-only roles stayed read-only and limits such as no network access were followed

The script has no shell or filesystem access, so even the hard comparisons rest on what agents report. Use the permission mode or a sandbox where real enforcement matters.

## Limitations and substitutions

- The whole string must be the JSON object. JSON embedded in surrounding prose is rejected, and so are unknown fields, so that an extra constraint is never silently ignored. An already parsed object is also accepted, in case the runtime parses `args`.
- Output longer than about 6000 characters is returned as a verbatim excerpt. The agent still searches the full output for the signature.
- Digest checks are an addition to the source. They cover at most 10 check files. A plan may name at most 20 paths.
- Planned paths and check file paths must be absolute POSIX paths without `//`, `.` or `..` segments, because they are compared as strings. Native Windows paths are blocked.
- A directory may be planned as one entry only if it is created or deleted whole. The files inside it are then not compared individually.
- "Same environment" means a fresh agent in the same session with no variables added. The environment is not compared.
- A check that succeeds silently can never be reported as `recovered`. Choose an operation that prints something.
- The runtime may retry an agent internally after API or schema errors. Such a retry could run the check again, and the script cannot see it.

The source has no external references, so there are no unresolved dependencies.

## Permissions and manual handoffs

Agents need to read files and run local shell commands. `Repair` also needs to write inside `scope`. No role needs network access, credentials or elevated privileges.

These steps remain with the caller:

- performing `resume`; the workflow never runs it or claims the original goal is done
- after a stop at `repair` or `recheck`, inspecting any remaining edits and rolling them back if unwanted; nothing is rolled back automatically
- any commit, publication or deployment
