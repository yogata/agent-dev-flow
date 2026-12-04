---
id: 2026-12-04-command-authoring-design-doc-ir-file-size-reference
created_at: 2026-12-04T09:10:00+09:00
source: case-close capture (判断 d の記録が対象外として挙げた finding。PR #4363・Epic #4351 stage 4)
status: unreviewed
---

# docs/designs/skills/agentdev-command-authoring.md に廃止済み検査名 ir-file-size への言及が残存する

- **課題**: `docs/designs/skills/agentdev-command-authoring.md` 51 行目 `- 行数と UTF-8 バイト数（200 行・10 KiB 上限、ir-file-size）` に、廃止済み機械検査 IR-075 (ir-file-size) への言及が残存する。判断 d は配布スキル 4 ファイルの 7 行のみを削除対象とし、docs/designs はこの Epic で再編集しないため対象外として記録された
- **期待する処分**: docs 系の正規経路 (docs 編集を伴う要件・整備) で当該行の検査名言及を除去する
- **出典**: PR #4363 の本文「担当分割の隙間の解消（Issue #4353 の完了条件1・判断 d）」の対象外記録 (https://github.com/yogata/agent-dev-flow/pull/4363)
- **実証根拠**: 統合検証 integration.md 対象外の発見 1 (225 行)・B2 後者 1 件 (62 行)
- **関連**: Issue #4353、判断 d (https://github.com/yogata/agent-dev-flow/issues/4353#issuecomment-7391813052)、Epic #4351
