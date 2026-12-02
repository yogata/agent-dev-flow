# QG-4 checker 実測手順と baseline 規約（issue-resolution-and-qg4）

> 本 reference は `agentdev-workflow-case-close` references `issue-resolution-and-qg4.md` STEP-2 の詳細資料である。
> QG-4 checker 実測（merge 直前 HEAD・evidence 化・baseline 登録漏れ検査）と baseline の provenance 規約、トレーサビリティ check の実行前提を扱う。

## トレーサビリティ check の実行前提

段階ゲートで check を実行する際は、`agentdev-traceability` SKILL.md「実行方法」節の実行前提に従う（`--req` は要件行IDの個別カンマ指定のみ受理し `..` 形式の範囲構文は非対応、`--root` は検証対象リポジトリのルート明示、宣言の走査対象は拡張子・除外ディレクトリの前提どおり）。前提を満たさない実行の結果は QG-4 の判定根拠に使わない

## QG-4 checker 実測手順（merge 直前 HEAD・evidence 化・baseline 登録漏れ検査）

QG-4 の checker 実測（full integrity suite、個別 checker、IR 検査）は次の3要素を満たして実施する:

1. **merge 直前 HEAD 実施**: checker 実測は、merge 直前の origin/main 取り込み済み branch HEAD で実施する（古い branch HEAD・分岐時点の baseline での実測結果を QG-4 判定根拠に使わない）
2. **evidence 化**: 検出した新規 NG の出所が自 Case 変更であることを evidence として記録する（fail 由来分類: 既知欠陥・環境依存・当該変更起因の3分類。実行 HEAD・checker 種別・検出箇所を PR 本文等の検証記録へ残す）
3. **baseline 登録漏れ検査**: provenance-tracked baseline（NG baseline）への登録漏れを検査する。自 Case 変更で解消済みの既存 NG が baseline に残存していないか、新規 NG が未登録のまま通過扱いになっていないかを確認する

## QG-4 checker 実測の baseline 規約（provenance 付き登録・再生成時保全・役割分離・合否判定）

baseline の登録・更新・判定は次の規約に従う。契約の正は checker 実行契約 Design（checker 実行契約と検出基盤規則）「baseline 退避物と BaselineFile の役割分離と合否判定基準」節と NG baseline 運用手順（integrity 契約 Design）であり、本手順は工程側の接続のみを扱う:

1. **役割分離**: baseline 退避物（checker 実行 stdout の退避。ok/failures/stats 形式）は比較証跡であり、delta 検査用 BaselineFile（entries 形式）は delta 検査の入力である。両者は別役割であり、形式非互換は欠陥ではない。退避物を BaselineFile として入力に使わない
2. **provenance 付き登録のみ許容**: baseline エントリおよび恒久免除レジストリへの追加は、provenance（起因の由来、正当化の参照先 rationale_ref、適用日）付きでのみ許容する。無条件 baseline 追加を禁止する
3. **全量再生成時の provenance 保全**: BaselineFile の全量再生成は cap 更新（増分反映）と使い分け、全量再生成時は従来の approved provenance を引き継ぐことを確認する（provenance 保全。引き継ぎを確認せずに再生成を完了扱いにしない）
4. **合否判定基準**: 既知違反の合否は failures の一致（件数と内容）で判定し、分類層（severity・bucket 別）の件数一致を確認する。scanned 件数差は環境差（走査環境・OS・junction 状態に由来）として不合格根拠にしない
5. **参照是正系 ACT の baseline 要否確認**: 参照切替・旧パス是正等の参照是正系横断是正（ACT）を含む変更では、既存 baseline エントリの期待値が走査先パス・検出文言に依存するかを確認する前置を置き、依存する場合は baseline 期待値・除外定義の追随更新を同一変更単位で処置する。要否確認の実施記録（依存なし確認または更新実施）を検証記録へ残す
