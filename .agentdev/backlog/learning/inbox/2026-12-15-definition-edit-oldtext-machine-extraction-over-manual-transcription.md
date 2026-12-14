---
id: 2026-12-15-definition-edit-oldtext-machine-extraction-over-manual-transcription
created_at: 2026-12-15T00:41:00+09:00
source: case-open (Root Case #4458 の case-open STEP-4 での検出)
status: unreviewed
---

# DefinitionEdit の oldText は読取結果の手動転記でなく実ファイルからの機械抽出で構成する

- **問題事象**: DefinitionEdit の oldText を Read ツールの表示内容から手動転記して入力 JSON を組んだところ、長いセクション置換（case-ready Design の QG-2 判定節、約 700 字）の 1 文字誤差（「検査を含む」を「検査を含める」と転記）で script の旧文完全一致検査が fail し、編集単位の再実行が必要になった。ほかの 14 編集は短い単位だったため転記誤差なく適用された
- **発生局面**: case-open STEP-4 の prepare_definition_pr.ts への入力 JSON 組立（Root Case #4458、PR #4459）
- **検知方法**: script の definition-edit step が「definition edit target not found」で fail-closed 検出。不備なままの commit・push は発生していない
- **根本原因**: 手動転記は日本語長文の類似表現（含む / 含める 等）で誤差を生じる。Read 表示の行番号付き出力は転記元として信頼性が不十分
- **自律対応内容**: 対応済み。現行セクション本文を bun スクリプトで実ファイルから機械抽出し、それを oldText として v2 入力を再組立て（抽出 → 一意性確認 → 適用 → commit）。全 16 編集の適用後成果物への逐語包含突合（verbatim 包含突合）で欠落 0 件を確認済み
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし（作業手順の知見。機構変更の提案には含めない）
- **横展開観点**: case-open / case-revise / case-ready の Definition 編集入力を組むすべての工程で、oldText は対象ファイルからの機械抽出（見出し境界検索 + 部分文字列取得）で構成し、手動転記を使わない。組立後に「現行ファイルへの一意存在確認」を前置検査として行うと fail を未然に防げる。既存 entry `case-open-definition-pr-preedit-pitfalls`（行構造・適用単位の系）と `definition-edit-line-removal-mismatch`（行数減少の系）は別の失敗形態を扱う
- **再発条件**: draft の artifact_actions content を起点に、対象セクションの現行本文を目視転記して oldText を組む場合
- **予防策候補**: DefinitionEdit 入力組立て手順に「oldText の機械抽出 + 一意性前置確認」を明記する
- **想定反映先**: learning-promote workflow、case-open / case-ready / case-revise の Definition 編集を扱う references
