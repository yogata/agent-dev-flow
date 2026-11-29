id: 2026-11-29-host-agents-distribution-copy-concrete-ids
created_at: 2026-11-29T17:05:00+09:00
source: case-close capture（PR #4279 本文 Findings/intake・case-run DEL-4256-3 記録の回収。委譲 DEL-4244-W2-CLOSE-2）
status: unreviewed
---
HOST 局所導入状態（.agents/ 配布コピー・README）の concrete-id 直書きが配布依存境界 link で大量検出される
**課題**: HOST main checkout 上の `.agents/agentdev/common/` 配布コピーと README に concrete-id（REQ-002 等）が直書きされており、配布依存境界の link profile が 83 files の findings を検出し exit 1 となる。リポジトリ管理木（src / docs / scripts / .opencode）は 0 件で、検出は HOST 局所導入状態に由来する既出状態。link の合格基準は委譲契約に定義がなく観測扱いで継続管理されている。
- **期待する処分**: HOST 局所 `.agents/` 導入形態の concrete-id 直書きの整備方針（配布生成物への REQ-ID 混入禁止の適用範囲確認と是正、または link profile の検査対象からの環境別除外とその契約化）を要求側工程で判定。
- **出典**: PR #4279 本文「Findings/ Capture候補」intake 項（発見元: 検証差分「配布依存境界 link profile」行・gate-dist-link-host の退避結果）。
- **実証根拠**: PR #4279 検証差分（HOST main checkout 13a1116b4 上で concrete-id findings 83 files・本変更 15 パスと交差 0）。case-close のマージ後観測でも 1133 findings がすべて HOST 局所領域・リポジトリ管理木 0 件を再確認（2026-11-29・完了記録コメント参照）。
