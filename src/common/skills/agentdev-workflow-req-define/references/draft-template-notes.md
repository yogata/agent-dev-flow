# req-draft テンプレート注記（draft-template-notes）

req-draft.md テンプレートから分離した詳細注記である。テンプレート本体は各キーの最小限のヒントのみを保持し、処理の原本はテンプレート内の draft-data YAML ブロックである。

## 先頭

<!-- req_draft テンプレート
 このテンプレートは req-define が生成する構造化引き継ぎ成果物の原本である。
後続工程（case-open/ case-ready/ case-revise/ case-auto/ case-run/ case-close）が参照する
 原本の情報源は # draft-data 内の YAML コードブロックであり、人間可読 Markdown セクションではない。
 soft contract（生成元側標準）であり、LLM 推論経由で消費される。
 厳格なスキーマバージョン、JSON Schema、バリデータは導入しない。 -->

## auto_gate

```yaml
  # auto_ready が false の場合、または未解決 item が残る場合、後続コマンドは停止する
  # 未確定内容抑止: agreed_items/artifact_actions の content に TBD/TODO/未定/後続工程で確定/case-run で確定
  #   のいずれかを含む場合、auto_ready: false とし該当 AG-ID/ACT-ID と理由を stop_reasons へ記録する
  #   （引用・禁止事例の言及は誤検知対象外）。QG-1 意味判定（必須フィールド欠落等）も併用する
```

## artifact_actions

# 1 action = 1 artifact × 1 editing concern（REQ-ID 単位でも箇条書き1行単位でもない）
# 同一関心の複数 agreed items は単一 action に複数段落の content としてまとめる

## test_strategy

# on_failure（不合格時の処置）を持たない検証項目は test_strategy に含めないこと（REQ）
# 項目識別子: TS-NNN 形式（NNNは3桁ゼロ埋め連番）
# on_failure アクション種別: fix-and-reverify（実装を修正して再検証）/ record-in-findings（Findings に out-of-scope として記録）

## review_dispositions

# 欠落時に後続工程は draft を拒否しない（後方互換）。covered 項目だけで Issue/PR を作成しない方針を維持する
# 1 エントリ = 単一 source_ru + 単一 source_item（重複禁止）
# evidence.checked_at_commit は req-define 生成時 null（req-define は git コマンドを実行しない）。case-open が default branch 最新化後に再確認し確認 commit SHA を記録する

## assembly_evidence

# scripts/src/assemble-draft-section.ts の戻り値 evidence を1操作1エントリで記録する
# 寿命は当該定義実行とその再開まで。生の組立入力・出力や一時スクリプトは drafts 配下へ置かない
# 再開時は現在条件照合（scripts/src/evidence-match.ts）ですべて一致した有効な証拠だけを再利用する
# 欠落時に後続工程は draft を拒否しない（soft contract）
