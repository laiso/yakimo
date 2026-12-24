# Cognitive Writing import

Cognitive Writing is a separately maintained procedure. Its source and license record are private. Obtain permission and a trusted local copy before setup. No upstream documents, Python sources, manuscripts or fetched criteria are included.

We ran `/yakimo:bake SKILL.md` on the Japanese procedure with Claude Code (Opus 5.6). The input, revision, checksums and generated pair are retained privately.

The [distributed workflow](../../../plugins/yakimo/workflows/cognitive-writing.js) is an edited derivative of the generated JS. It narrows the scope, replaces an absolute location and a live HTTP server with a project adapter, and gives the reader a fixed English prompt. The editor reports checked rows in one call. The original draft's separate audit is a manual check.

| Source | Workflow and boundaries |
| --- | --- |
| §1 Scope | Implemented by the path gate and `feed`. Local Markdown only. Prepare URL and PR snapshots manually, including any permitted figures. Hash raw bytes, record gist revision and content digest. |
| §2 and references/reader.md | Implemented by `reader`. One fresh role gets a ticket, language pair and protocol. Read the norm alone, then one block at a time. Record mode, open and closed questions and exact flags before advancing. Explicit stop needs a final flag. No companion style guide. |
| §3 Review | Implemented by `overall` and JS rendering. Validate the saved stream, preserve flag order and exact effects, summarize modes and tensions, allow at most three structural suggestions. No independent facilitator findings. |
| §4 Reread | Manual. Start a new session, retain both run directories and compare hashes, versions, flags and recommendations. |
| §5 Publishing | Out of scope, including PR comments, rewrites and suggested replacement prose. |

Follow the [setup and verification steps](../../../specs/cognitive-writing.md) before adoption.
