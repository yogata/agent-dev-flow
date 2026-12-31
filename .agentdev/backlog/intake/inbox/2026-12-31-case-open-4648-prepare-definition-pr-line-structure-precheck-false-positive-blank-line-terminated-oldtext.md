---
id: 2026-12-31-case-open-4648-prepare-definition-pr-line-structure-precheck-false-positive-blank-line-terminated-oldtext
created_at: 2026-12-31T09:25:00+09:00
source: case-open capture (Root Case #4648〔RU-0372・RU-0375〕の case-open STEP-4 機械工程の --validate-input で実観測した deviation。等価形状により回避済み。既存 intake `2026-12-30-case-open-ru0366-intra-line-append-rejected-by-line-structure-precheck` は行内文追記（真陽性側）であり、本件は空行末尾 oldText の偽陽性で別件)
status: unreviewed
---

# prepare_definition_pr.ts の行構造事前確認が oldText を末尾の空行込み（`行\n\n`）で渡す行追加系の編集を偽陽性で fail-closed 拒否する（追加内容は正しく行頭から始まっている）

- **課題**: ACT-DESIGN-004（rule-ownership.md「IR-079 行 + 空行」→「IR-079 行 + IR-080 行 + 空行」）と ACT-DESIGN-010（numbering-policy.md「最終行 + 空行」→「最終行 + 027 行 + 空行」）は、draft 合意の oldText/newText が末尾の空行を含む形（assembly_evidence の old_text/new_text sha256 がこの形と一致）。この形で DefinitionEdit を組むと `validateEditLineStructure` が「appended content must start on a new line」で拒否する。実際には oldText の末尾行の改行は保持されており追加内容は行頭から始まっているため、行区切り欠落ではない。
- **実証根拠**: `bun …/prepare_definition_pr.ts --input input.json --validate-input` が exit 1（`definition edit fails the line structure pre-check … rule-ownership.md`）。原因は `oldPrefix = oldText.endsWith("\n") ? oldText.slice(0, -1) : oldText` が末尾 1 個の `\n` のみを除き、oldText が `行\n\n` のとき oldPrefix は `行\n` で終わり、`appended = newText.slice(oldPrefix.length)` は IR-080 行そのもの（`|` 开始）となるため `appended.startsWith("\n")` が false になる。
- **検知方法**: 検証専用経路（--validate-input）の事前実行。
- **根本原因**: 行構造事前確認の実装が「oldText の末尾の行末改行 1 個を除いた接頭辞」を基準にするため、oldText が空行で終わる場合に追加内容の行頭判定を誤る。README の契約説明は「追加内容は oldText 末尾の行末改行の有無に依存しない方法で要求し」とあるが、複数改行で終わる場合に依存してしまっている。
- **自律対応内容**: oldText を `行\n`（空行を含めない）、newText を `行\n新行\n` にして空行を編集範囲外に置く等価形状で通過した。適用後のファイルは draft 合意形（`行\n新行\n\n`）と byte 等価であり、適用後セグメントの sha256 が assembly_evidence の new_text_sha256（`2c64f89d…`、`12140359…`）と一致することを verify-applied.mjs で確認。一意性は行全体の oldText で維持（hits=1 を実測）。
- **ユーザー確認有無**: なし（適用結果は合意と byte 等価）
- **REQ・Decision・Design影響**: なし
- **横展開観点**: 行追加系の編集で oldText を末尾空行込みで組むと偽陽性で拒否される。空行を oldText/newText の範囲外へ出す（追加行の直後の空行は編集に含めない）ことで同じ byte 結果が得られる。行内文追記（既存 intake 2026-12-30-case-open-ru0366）とは別の失敗様式である。
- **再発条件**: draft 合意の置換範囲が「既存行 + 後続の空行」を含み、そこへ新規行を既存行の直後に挿入する場合（表の行追加で表の終わりの空行までを置換範囲に含める様式）。
- **予防策候補**: `validateEditLineStructure` を oldText 末尾の改行をすべて除いた接頭辞で判定する、または追加内容の行頭判定を oldPrefix の末尾が改行かどうかで判定する（oldPrefix が `\n` で終わるなら追加内容は行頭から始まっている）。README の契約说明「oldText 末尾の行末改行の有無に依存しない方法」に実装を合わせる。
- **想定反映先**: src/common/skills/agentdev-workflow-case-open/scripts/src/prepare_definition_pr.ts（validateEditLineStructure）と scripts/README.md の行構造事前確認の説明。
- **関連**: 既存 intake `2026-12-30-case-open-ru0366-intra-line-append-rejected-by-line-structure-precheck`（行内文追記の別様式）、Root Case #4648、設計PR #4649、`.agentdev/tmp/4648/build-input.mjs`
- **タグ**: `#case-open` `#definition-edit` `#fail-closed` `#false-positive`
