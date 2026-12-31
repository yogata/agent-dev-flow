---
id: 2026-12-31-case-open-4648-definition-edit-blank-line-terminated-oldtext-narrow-scope-equivalent-shape
created_at: 2026-12-31T09:25:00+09:00
source: case-open capture (Root Case #4648〔RU-0372・RU-0375〕の case-open STEP-4 機械工程で、prepare_definition_pr.ts の行構造事前確認が空行末尾 oldText の行追加系編集を偽陽性拒否したことによる)
status: inbox
---

## 2026-12-31: DefinitionEdit の oldText を末尾空行込みで組むと行構造事前確認が偽陽性拒否する。追加行の直後の空行は編集範囲外へ出す

- **問題事象**: ACT-DESIGN-004（rule-ownership.md）と ACT-DESIGN-010（numbering-policy.md）の行追加系の編集で、draft 合意形 `oldText = 既存行\n\n` / `newText = 既存行\n新行\n\n` をそのまま DefinitionEdit に組むと `--validate-input` が exit 1（`definition edit fails the line structure pre-check … appended content must start on a new line`）。baseline: prepare_definition_pr.ts（src/common/skills/agentdev-workflow-case-open/scripts/src/）、2026-12-31、`.agentdev/tmp/4648/input.json` の validate-input
- **発生局面**: Definition 変更の機械工程（case-open STEP-4、prepare_definition_pr.ts の入力検証）
- **検知方法**: 検証専用経路（--validate-input）の事前実行による fail-closed 早期検出
- **根本原因**: `validateEditLineStructure` は oldText の末尾 1 個の `\n` のみを除いた接頭辞を基準に追加内容の行頭 `\n` を要求する。oldText が `行\n\n` で終わると接頭辞は `行\n` で終わり、追加内容は新行そのものになるため行頭判定が false になる（実際には行区切りは保持されている）
- **自律対応内容**: oldText を `既存行\n`、newText を `既存行\n新行\n` にして空行を編集範囲外へ出す等価形状で通過した。適用後セグメント（`既存行\n新行\n\n`）の sha256 が assembly_evidence の new_text_sha256 と一致することで合意形と byte 等価であることを受入検査で確認した。script 側の修正は行っていない（intake として別保存）
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: 表への行追加で「最終行 + 後続の空行」を置換範囲に含める draft 合意様式のときは、DefinitionEdit では空行を oldText/newText の範囲外へ出す。適用後の verbatim 突合（assembly_evidence sha256 との突合）で合意形との byte 等価を保証する。行内文追記（既存 intake 2026-12-30-case-open-ru0366）は連結点の改行 + 次行先頭を oldText に含める別の等価形状であり、失敗様式が異なる
- **再発条件**: draft 合意の置換範囲が既存行 + 後続の空行を含み、既存行の直後に新規行を挿入する場合
- **予防策候補**: case-open の DefinitionEdit 組立手順に「行追加系の編集で oldText が空行で終わるときは空行を範囲外へ出す」等価形状の正規化を明文化する（script の修正は intake 側で扱う）
- **想定反映先**: `agentdev-workflow-case-open` references（definition-pr-and-idempotency.md の機械工程手順）
- **関連**: intake `2026-12-31-case-open-4648-prepare-definition-pr-line-structure-precheck-false-positive-blank-line-terminated-oldtext`、既存 intake `2026-12-30-case-open-ru0366-intra-line-append-rejected-by-line-structure-precheck`、Root Case #4648、設計PR #4649
- **タグ**: `#case-open` `#definition-edit` `#equivalent-shape` `#false-positive`
