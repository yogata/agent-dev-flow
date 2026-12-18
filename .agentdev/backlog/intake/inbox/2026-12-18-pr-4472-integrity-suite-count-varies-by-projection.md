---
id: 2026-12-18-pr-4472-integrity-suite-count-varies-by-projection
created_at: 2026-12-18T22:53:00+09:00
source: case-close (Root Case #4467 の case-close STEP-6 capture。PR #4472 本文 Findings / Capture候補)
status: unreviewed
---

# integrity suite の件数が .agents/skills 投影の有無で 1024 / 1031 に分かれる正規実行形明示候補

- **課題**: integrity suite のテスト件数が実行環境（.agents/skills 投影の有無）により 1024（main root）/ 1031（worktree）に分かれる（テーブル駆動テストの生成差）。fail 0 / skip 0 は両環境で一致する
- **期待する処分**: 件数の環境差を正規実行形（環境ラベル）として明示する手順の整備要否判断
- **出典**: PR #4472 の `## Findings / Capture候補`（Epic #4467 Wave 2 Issue #4470 の case-close、2026-12-18）
- **実証根拠**: PR #4472 の検証差分（新規 finding (g)）。case-close（Issue #4470）のマージ後検証でも同一差を再現（main root 1024 / worktree 1031、いずれも 0 fail）
