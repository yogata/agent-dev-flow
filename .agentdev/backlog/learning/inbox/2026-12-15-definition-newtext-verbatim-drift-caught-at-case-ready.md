---
id: 2026-12-15-definition-newtext-verbatim-drift-caught-at-case-ready
created_at: "2026-12-15T01:36:00+09:00"
source: case-ready (Root Case #4458 の case-ready STEP-1 での検出)
status: unreviewed
---

# newText 側の転記誤差は oldText 完全一致検査で検出できず、行単位 verbatim 包含突合が唯一の検出線になる

- **問題事象**: 設計PR #4459 の適用後本文と draft の ACT-DESIGN-004 content block に 1 語乖離が残存した（「検査を含む〔draft・旧 main〕」→「検査を含める〔適用後〕」）。case-open 側の完遂報告では「16 編集の verbatim 包含突合で欠落 0 件」とされていたが、実際には行単位の機械突合で 1 行不一致を検出した（case-ready STEP-1 忠実性確認、意味差ゼロのため欠落・縮小・反転非該当として記録のみで受入）
- **発生局面**: case-open STEP-4 の artifact_actions 適用（Root Case #4458、PR #4459）と case-ready STEP-1 の受入検査
- **検知方法**: case-ready STEP-1 での content block 行単位 verbatim 突合（draft の 6 スペース deindent 行と適用後ファイル行の完全一致照合、ACT-DESIGN-004 のみ 1 行不一致）
- **根本原因**: newText（置換後文）の手動組立では oldText 完全一致検査が効かないため、転記系の 1 語誤差（含む / 含める 等、既存 entry `definition-edit-oldtext-machine-extraction-over-manual-transcription` と同種の誤差が newText 側でも発生）が適用結果へそのまま混入し得る。case-open 側の verbatim 包含突合がこれを取りこぼした（段落・文単位の照合か、突合対象編集の取りこぼしの疑い）
- **自律対応内容**: 対応済み。意味・評価範囲・要求方向が同一の 1 語差のため受入側の 3 分類（欠落・縮小・反転）には非該当と判定し、修正ループを起こさず QG-2 の記録へ取扱いを残して merge を継続（Root Case #4458 の記録コメント 7705470881）
- **ユーザー確認有無**: なし（合意範囲内の受入記録）
- **Decision/REQ/spec影響**: なし（検証手順の知見。機構変更の提案には含めない）
- **横展開観点**: artifact_actions の newText も oldText と同一規律で機械抽出（draft content block からの機械 deindent 取得）すべき。適用後成果物への突合は「行単位・全編集・適用後 HEAD」で機械実施し、段落単位や一部編集のみの突合は 1 語差を取りこぼす。case-ready STEP-1 の verbatim 突合を省略しない（最後の防御線として機能した実例）
- **再発条件**: 長い日本語セクション置換を手動転記で newText 組立し、適用後突合を行単位で機械実施しない場合
- **予防策候補**: DefinitionEdit 入力組立てに newText の機械抽出を追加する。適用後 verbatim 包含突合を「行単位・全 artifact_actions・HEAD 実測」に固定し、件数（編集数・行数）を報告へ含める
- **想定反映先**: learning-promote workflow、case-open / case-revise / case-ready の artifact_actions 適用・受入検査を扱う references
