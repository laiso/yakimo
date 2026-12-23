# Yakimo

Start Claude Code in a clean, trusted repository with the development dependencies already installed. Run `/yakimo:yak-bug-fix` followed by the issue text. Each of five agents receives one phase. The workflow looks for a failing regression before a production edit, then asks a fresh agent to rerun the same test. Inspect the patch and rerun the tests yourself before merging.

The workflow adapts the bug-fix playbook in [Pstack](https://github.com/cursor/plugins/blob/0e62c9820c8b4a4b755e5fd3d7942635298fdd4d/pstack/skills/poteto-mode/playbooks/bug-fix.md) by Lauren Tan. See [PSTACK-LICENSE](PSTACK-LICENSE) and [LICENSE](LICENSE).

Install in Claude Code with `/plugin install yakimo --marketplace laiso/yakimo`.
