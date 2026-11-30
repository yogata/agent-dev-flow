---
id: 2026-11-30-typecheck-tests-split2-skip
created_at: 2026-11-30T09:01:00+09:00
source: case-close capture (Epic #4244 Wave-2 #4251/#4252/#4257 の case-close、PR #4283/#4282/#4281/#4284。PR #4281 本文 Findings/intake 1 件目、PR #4284 本文テスト結果)
status: unreviewed
---

# bun test の分割 2 で typecheck 試験 2 件が一律 skip になる (相対パス解決が分割①前提)

- **課題**: 分割②の integrity suite に含まれる型検査系試験 (case_run_scripts_typecheck・local_package_typecheck) は、試験内の相対パス解決が分割① (`.opencode/skills/repo-agentdev-integrity/scripts/`) 前提の実装になっており、分割②実行 (`bun test ./src/`) では依存が存在しても一律 skip になる。skip を合格に数えない運用のため、対応する typecheck を直接実行して補完する手順が必要になっている。PR #4284 の pre-push 相当検証でも bun test skip 2 件として観測 (hook と同一条件のため push 通過に影響なし)。
- **期待する処分**: typecheck 試験の相対パス解決の見直し (分割②で解決できる修正、または補完手順の契約化) の判断
- **出典**: PR #4281 本文 Findings/intake (1 件目)、PR #4284 本文テスト結果 (p3 skip 2 件)
- **実証根拠**: PR #4281 では対応する typecheck を直接実行して補完 (case-run scripts: `tsc --noEmit` exit 0。agentdev-gh/local: exit 2 の 1 件 fail は parseIssue 未使用・base 起因)。計測 baseline: 2026-11-30、bun 1.3.6
- **関連**: 2026-11-25-typecheck-embedded-tests-always-skip.md (同主題の既存 intake)
