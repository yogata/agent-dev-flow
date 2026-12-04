---
id: 2026-12-05-main-checkout-copy-projection-junction-divergence
created_at: 2026-12-05T03:50:00+09:00
source: case-close capture (PR #4374 の Findings/intake。Epic #4368 最終 Wave)
status: unreviewed
---

# メインチェックアウトの投影が junction でない実コピーとして存在し、配布依存境界 link profile が 1025 件を検出する

- **課題**: メインチェックアウト（main root）の `.agents/agentdev/**` が junction でない実コピーとして存在し、配布依存境界 checker の link profile（repoRoot = main root）が concrete-id 等の違反 1025 件（unclassified-entry 335 件を含む）を検出する。本 PR 変更とは無関係の checkout 投影状態であり、`.opencode` 側も同様に実コピー（tests 不含）である
- **期待する処分**: 投影配置方式（junction 期待と実コピーの乖離）の調査・是正を正規経路で実施する。`.agents` 側の実コピーの由来確認、`.opencode` 側の tests 不含実コピーの収録範囲確認を含む
- **出典**: PR #4374 本文「Findings/ Capture候補」https://github.com/yogata/agent-dev-flow/pull/4374
- **実証根拠**: PR #4374 検証差分の配布依存境界 checker（link profile・repoRoot = main root 読取専用）実行記録: fail / exit 1 / 1025 件（concrete-id 560・concrete-path 47・fixed-url 29・producer-metadata 51・unclassified-entry 335・evasion-attempt 3）/ 全件 main checkout `.agents/agentdev/**` + `.opencode/commands` / 変更スコープ交差 0 件（当該変更起因でない帰属を記録）
- **関連**: Issue #4370、Epic #4368、既存 intake 2026-12-04-distribution-boundary-link-profile-1025-preexisting-violations（同 1025 件の観測を Epic #4351 で記録・本項は投影配置方式の乖離の特定まで踏み込む）
