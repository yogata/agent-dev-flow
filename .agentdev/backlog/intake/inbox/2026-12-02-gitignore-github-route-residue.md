---
id: 2026-12-02-gitignore-github-route-residue
created_at: 2026-12-02T19:05:00+09:00
source: case-close capture (Issue #4302 の root 25 最終報告「本 Case で新たに検出した intake 候補」。PR 本文には未記載)
status: unreviewed
---

# 経路選択機構の廃止後に .gitignore の github-route.json 規則と host root の旧設定ファイルが残存している

- **課題**: `.gitignore:16` に `.agentdev/config/github-route.json` の ignore 規則が残存している (実行経路ではないため不活性)。host root の `.agentdev/config/github-route.json` (gh 経路の検証で作成) も残存しており、main 上にこのファイルを読むコードはもうない。導入先に旧設定ファイルが残る場合の案内・削除を migrate が担うかも未検討
- **期待する処分**: 不活性になった ignore 規則の削除と、導入先の旧設定ファイルの扱い (migrate での案内・削除) の検討を正規経路で行う
- **出典**: Issue #4302 / PR #4332 (経路選択機構の廃止)
- **実証根拠**: PR #4332 の merge 後 HEAD で `.gitignore:16` に規則が残ることの観測、host root にファイルが残ることの観測 (main 上に読取りコードなしの確認済み) (2026-12-02)
- **関連**: Issue #4302、PR #4332、DEC-079
