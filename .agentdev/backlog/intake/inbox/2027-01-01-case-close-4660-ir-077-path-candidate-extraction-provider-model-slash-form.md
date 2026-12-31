---
id: 2027-01-01-case-close-4660-ir-077-path-candidate-extraction-provider-model-slash-form
created_at: 2027-01-01T06:36:00+09:00
source: case-close capture (子 Issue #4660 の case-close STEP-6。PR #4663 本文の「Findings / Capture候補」の intake から回収。発見元は case-run DEL-4660-1 の全量整合性チェック初回実行)
status: unreviewed
---

# IR-077（未解決パス参照）はコードスパン内の provider/model 形式のスラッシュ連結文字列をパス参照として解決し、未解決として誤検知する

- **課題**: 検証エンジンの IR-077（未解決パス参照検査）が、ホスト接続領域の reference（`src/opencode/references/delegation-execution-values.md`）内のコードスパンに書いたモデル ID（provider 名と model 名をスラッシュで連結した形式）をパス参照として解決しようとし、未解決として NG にする。修正対象は IR-077 のパス参照候補の抽出条件（コードスパン内の provider/model 形式の識別子をパス候補から除外する、またはホスト接続領域の reference の走査扱いを定める）
- **実証根拠**: baseline は commit bcd9f8e66（2027-01-01T05:35:41+09:00 の commit。当該 reference を追加した commit）、計測日時は 2027-01-01 JST（case-run DEL-4660-1 の実行時点）、計測範囲は全量整合性チェック（`bun src/common/skills/repo-agentdev-integrity/scripts/cli.ts --root . --json`、作業ツリー root）で OK 25 / NG 1（IR-077）。出典は PR #4663 本文の「Findings / Capture候補」。reference 側を provider 名と model 名の分離表記へ修正した commit 7787a6c92（2027-01-01T05:37:33+09:00）のあと、および merge 後の main fc6aca348（2027-01-01 06:22 JST に case-close が実測）では OK 26 / violations 0
- **検知方法**: case-run（DEL-4660-1）の全量整合性チェック初回実行の NG 1 件
- **根本原因**: IR-077 のパス参照候補の抽出条件が、コードスパン内のスラッシュ区切りの文字列をパス参照として扱う。provider/model 形式のモデル ID をパスと区別していない
- **自律対応内容**: 実装 PR #4663 では reference 側を provider 名と model 名の分離表記へ修正して解消した（commit 7787a6c92）。検出器側は実装 PR の対象外のため修正していない
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし（検証エンジンのルール実装の課題）。IR-077 の抽出条件を変更する場合は、同ルールの要件行と Design（ルールの検出条件）との整合を確認する
- **横展開観点**: パス参照を抽出する他のルール（IR-008、IR-062 等）でもコードスパン内のスラッシュ区切り文字列をパス候補として扱う箇所があるかを確認する価値がある
- **再発条件**: ホスト接続領域の reference などで provider/model 形式のスラッシュ連結文字列をコードスパンに書いた場合
- **予防策候補**: IR-077 のパス参照候補の抽出条件へ、コードスパン内の provider/model 形式の識別子をパス候補から除外する条件を加える。またはホスト接続領域の reference の走査扱い（対象外とするか、別の抽出規則を適用するか）を定める。検証エンジンの rules/*.ts を変更した場合は .opencode/skills/repo-agentdev-integrity/rules/ の copy へ同じ変更を反映する（反映しないと IR-016 が pre-push をブロックする）
- **想定反映先**: 検証エンジンの IR-077 ルール実装（`src/common/skills/repo-agentdev-integrity/rules/` 配下と `.opencode/skills/repo-agentdev-integrity/rules/` の copy 投影）とルールの要件行・Design
- **関連**: PR #4663、子 Issue #4660、Root Case #4656、learning `2027-01-01-case-close-4660-ir-077-provider-model-slash-form-code-span-false-positive`
- **タグ**: `#integrity` `#IR-077` `#false-positive` `#host-specific-values` `#case-run`
