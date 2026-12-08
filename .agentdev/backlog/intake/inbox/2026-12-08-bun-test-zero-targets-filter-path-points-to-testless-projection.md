---
id: 2026-12-08-bun-test-zero-targets-filter-path-points-to-testless-projection
created_at: 2026-12-08T16:46:33+09:00
source: case-close capture (PR #4407 の Findings/intake。Epic #4389 Wave 2 #4403)
status: unreviewed
---

# bun test の分割① 正規形コマンドの対象パスがテスト非含有の投影を指し zero-targets (exit 1) になる

- **課題**: `bun test ./.opencode/skills/repo-agentdev-integrity/scripts/` は本リポジトリの投影 (`.opencode/skills/` の copy 投影・main root の実体両方) にテストファイルを含まず、"filters did not match any test files" で exit 1 (zero-targets) になる。分割実行の正規形コマンドが zero-targets を前提にせず常に exit 1 となり、機械受理で無効分類が必要になる。正規形は pre-push Step 3 の src パス実行 (`bun test ./src/common/skills/repo-agentdev-integrity/scripts/`) で充足される (1101 pass 実測)
- **期待する変更**: 分割実行を定義する文書・手順の正規形対象パスを、テスト実体を含む src パスへ明示修正する (または投影側に tests を含める設計判断を行う)。いずれかは所有判断による
- **出典・実証根拠**: PR #4407 検証差分 (bun-test-integrity-scripts exit=1・qg4-split1-integrity-mainroot exit=1・qg4-split3-plugins-scripts-mainroot exit=0)、検証エンジン実体は `src/common/skills/repo-agentdev-integrity/scripts/` 配下 36 files / 1103 tests (2026-12-08 実測)
- **スコープ注記**: Epic #4389 (Phase 3b-1) の対象外。本 Case では修正していない
- **関連**: 同一観測の learning 分割 1 件 (zero-targets は pass と扱えない知見)。PR #4407、#4403
