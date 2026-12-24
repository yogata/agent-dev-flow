---
id: 2026-12-25-case-close-4502-self-referential-verification-declarations-no-durable-check
created_at: 2026-12-25T08:30:00+09:00
source: case-close capture (Issue #4502〔Epic #4500 Wave 1〕の case-close。PR #4505 本文の Findings / Capture候補 の intake から回収。独立検証コメント 8035203504 も同一の制限を報告)
status: unreviewed
---

# verification の対応宣言が手順文書自身になる行に恒常的な検証手段がない

- **課題**: traceability sidecar の verification の対応宣言が対応する手順文書自身を指す行（REQ-118-010、REQ-018-008、REQ-007-015、REQ-118-011）には恒常的な検証手段がない。REQ-118-011 の名前の規則（回収対象の判別）を検証する test や checker は 0 件で、手順が退行しても落ちる検査がない。登録は REQ-134-007 の既存規律と同じ様式のため維持した（Epic の完了条件 2 は policy による除外 0 行を期待し、実現方針は新規の統制を追加しない）。case-close はこの自己参照宣言の受容を明示して完了判定を行った（判定根拠は Issue #4502 の完了記録コメント参照）。
- **期待する処分**: 名前の規則の機械検査（checker または test）の新設候補、および自己参照の verification 宣言に対する退行検出の要否判断。選択は intake pipeline の判断対象であり、本 item は現状と選択肢の列挙のみを行う。
- **出典**: PR #4505 本文 `## Findings / Capture候補` の intake（取りまとめ（case-run）記載）。traceability/agentdev-git-worktree.yaml、traceability/agentdev-workflow-case-close.yaml、REQ-134-007。
- **実証根拠**: Issue #4502 完了条件 8 の独立検証（工程記録コメント 8035203504）が「findings が空であることは構造のみを証明する」と報告。case-close での名前規則の正例・反例照合（4480 と 44800 等）は手動照合で実施済み。
