# Read a draft in order

A reader who knows the ending can miss where an explanation first loses someone. A fresh reader records each reaction before seeing the next passage. An editor groups those reactions into up to three suggestions about order and grouping. The command leaves the draft alone and never posts comments.

## Setup

Use a disposable private directory containing only a trusted local Markdown draft and approved images. Keep the entire directory outside version control. You need Claude Code with Dynamic Workflows, Python 3.10+ on Linux, access to the public GitHub gist API and a permitted copy of the [pinned Cognitive Writing tools](../playbooks/laiso/cognitive-writing/SOURCE.md). The upstream plugin is unlicensed for general redistribution. The setup command verifies both scripts against pinned hashes and copies them into a new local `.yakimo-cw/` directory. Review them first.

```sh
# From the disposable directory, with these paths set to trusted checkouts
python3 -I "$YAKIMO/plugins/yakimo/scripts/cognitive.py" install "$COGNITIVE_WRITING/skills/cognitive-writing/scripts"
claude --plugin-dir "$YAKIMO/plugins/yakimo"
```

Run one command in a new session. Use a simple relative path without spaces. Japanese is the default for both manuscript and response. To override, supply both languages in that order. Append `open-folds` only to include collapsed sections.

```text
/yakimo:cognitive-writing draft.md
/yakimo:cognitive-writing article.md en en
/yakimo:cognitive-writing article.md en ja open-folds
```

## Check the result

Open `/workflows` and read the raw result. A complete reading ends with `complete`. A voluntary stop returns `stopped` with a reason and reviews only the prefix. A missing record, failed tool or mismatch should block the review. Treat interruptions and incomplete output as unverified.

Each run has a private `.yakimo-cw/run-…/` directory. No server remains running. Preserve the original state and workflow result for comparison. Use the actual ticket to verify the saved stream locally.

```sh
python3 -I .yakimo-cw/cw.py check run-abcdefgh
```

The feed records when the reader noticed a problem in `block`. It assigns each flag an `anchorBlock` where its exact quote occurs once in the text shown so far. Missing or ambiguous quotes block the review. The reader must work from memory without reopening earlier passages. When a suggestion cites an earlier passage, the review includes its opening so you can locate it.

Compare the returned rows to workflow evidence and the quotes to the draft. Inspect the reader's tool trace for one norm request followed only by sequential feed calls and permitted image reads. The reader shares filesystem access with the other roles. Prompts and a locked cursor cannot prevent a model from opening other files or misreporting evidence. Treat all output as data. Large transcripts can exceed model limits.

The feed uses the original splitter, including title handling, long-block splits and collapsed summaries. Only relative local PNG, JPEG, GIF and WebP files inside the manuscript folder are supported. Missing images use alt text. Avoid untrusted drafts, links, image files and checkouts. Protect the private run directory and Claude transcripts as carefully as the manuscript. Archive them privately or discard the disposable copy after review.

Run `node --test test/cognitive.mjs` in Yakimo for controller tests. Run `python3 test/cognitive_adapter.py "$COGNITIVE_WRITING/skills/cognitive-writing/scripts"` for offline integration tests with the real feed. The English smoke test checks operation. The Japanese criteria have not been validated for English prose.

## Acknowledgments

[First Reader](https://github.com/Shubhamsaboo/awesome-llm-apps/tree/main/agent_skills/first-reader) inspired [revise-and-resubmit](https://github.com/laiso/revise-and-resubmit), which informed Cognitive Writing's sequential reading approach. Thanks to the author of Cognitive Writing and to [k16shikano](https://gist.github.com/k16shikano/eb2929f13ed19c97188393d297be8432) for the reading criteria, fetched and versioned at runtime.
