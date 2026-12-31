---
id: 2027-01-01-case-close-4660-ir-077-provider-model-slash-form-code-span-false-positive
created_at: 2027-01-01T06:36:00+09:00
source: case-close capture (子 Issue #4660 の case-close STEP-6。PR #4663 本文の「Findings / Capture候補」の learning から回収。発見元は case-run DEL-4660-1 の全量整合性チェック初回実行)
status: inbox
---

## 2027-01-01: IR-077（未解決パス参照検査）はコードスパン内の provider/model 形式のスラッシュ連結文字列をパス参照として誤検知し得る。ホスト固有の値を reference へ記録するときは provider 名と model 名を分離表記にする

- **問題事象**: 子 Issue #4660 の実装（RA-007。ホスト固有の実行制御の値を `src/opencode/references/delegation-execution-values.md` へ記載）で、コードスパンに provider 名と model 名をスラッシュで連結した形式のモデル ID を書いたところ、全量整合性チェックの IR-077（未解決パス参照）が当該文字列をパス参照として解決しようとし、未解決として NG にした（case-run DEL-4660-1 の初回実行。HEAD bcd9f8e66〔2027-01-01 05:35 JST の commit〕で OK 25 / NG 1）
- **発生局面**: 実装（case-run。ホスト接続領域の reference の記載）
- **検知方法**: 全量整合性チェック（`bun src/common/skills/repo-agentdev-integrity/scripts/cli.ts --root . --json`）の NG 1 件（PR #4663 本文の記録）
- **根本原因**: IR-077 のパス参照候補の抽出が、コードスパン内のスラッシュ区切りの文字列をパス参照として扱う。provider/model 形式のモデル ID はパスではないが、抽出条件が両者を区別していない（検出器側の課題であり、実装 PR の対象外）
- **自律対応内容**: reference 側の表記を provider 名と model 名の分離表記へ修正して検出を解消した（commit 7787a6c92、2027-01-01 05:37 JST）。検出器側は修正していない（具体的な修正対象は intake として分離して記録）
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし（reference の記載方法の学び。IR-077 の抽出条件の修正は intake に分離）
- **横展開観点**: ホスト固有の値（モデル ID 等）をホスト接続領域の reference へ記載するすべての箇所で、スラッシュ連結の識別子はコードスパン内でも IR-077 の誤検知を招く。provider 名と model 名を分離して記載すると機械検査を通過できる（PR #4663 で実証済み）
- **再発条件**: reference のコードスパン内に provider/model 形式のスラッシュ連結文字列を書いた場合
- **予防策候補**: ホスト固有の値を reference へ記載するときは provider 名と model 名を分離して記載する。検出器側の抽出条件の修正は intake の側で扱う
- **想定反映先**: ホスト接続領域の reference の記載規約（`agentdev-authoring` スキルの配布成果物の記述基準）
- **関連**: PR #4663、子 Issue #4660、Root Case #4656、intake `2027-01-01-case-close-4660-ir-077-path-candidate-extraction-provider-model-slash-form`
- **タグ**: `#integrity` `#IR-077` `#reference` `#host-specific-values` `#case-run`
