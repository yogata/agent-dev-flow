# verify-only closure の検証実行と SSoT コメント記録（verify-only-closure）

> 本 reference は references/single.md「verify-only closure の検証実行と SSoT コメント記録」の詳細実装である。

## verify-only closure の検証実行と SSoT コメント記録

### Purpose

verify-only closure（PR も carrier commit も存在しない Issue 完了。検証のみで完了する maintenance case を含む）では、変更が存在しないため commit 前3検査の発火条件（配布物変更を含む case）が成立しない。この場合でも検証完了の恒久証跡を残すため、3検査と、正規契約（execution contract の test strategy 等）から導出した検証義務に基づく必要な検証を通常 case と同等の水準で実行し、その実行証跡を SSoT コメント（Issue コメント）へ記録する。変更が存在しないことのみを理由に必要な検証を省略せず、検証完了のために carrier commit を作成しない。正規原本は case-run command Design「verify-only closure の検証実行と SSoT コメント記録工程」節であり、本工程はその実行時手順である。

### Preconditions

- STEP-S5 で result 処理が完了している（verify-only closure では PR を作成しない）

### Procedure

1. **verify-only closure の判定**: execution contract で検証のみと事前確定された case、または実行の結果変更不要が確定した case のいずれかを正規の判定点とする。判定根拠を Issue コメント（SSoT コメント）に残す
2. **3検査の実行**: 配布依存境界検査（check_distribution_boundary.ts）、runtime-unresolved-reference 検査（extensions 整合性検査経由の integrity 検査）、traceability 検査（宣言整合）を通常 case と同一の手順・同一の水準（base 既知違反と新規違反の分離突合、新規違反 0 件確認、件数突合）で実行する。checker コマンドの実行経路と stdout 退避形式は STEP-S5「checker コマンドの実行経路（安定実行経路）」「checker コマンドの stdout 退避形式」（delegation-and-result.md）と同一契約に従う
3. **必要な検証の実行**: 正規契約（execution contract の test strategy 等）から導出した検証義務に基づく必要な検証を実行する。検証義務がリポジトリ全体の試験を要求する場合、または試験範囲を安全に限定できない場合は full integrity suite（bun test 全件）を実行し、「Ran N tests across M files」の N/M 件数突合と直前実績との件数急減なし確認を行う（case-close 最終検証の合格基準と同水準）。試験範囲を選択する場合は、テスト影響範囲検出 gate と変更誘発境界リスク分析の既存機構の適用拡大として影響範囲を判定し、変更が存在しないことのみを理由に必要な検証を省略しない。判定できない場合はリポジトリ全体の試験へフォールバックする
4. **SSoT コメントへの記録**: 実行コマンド列（実行 cwd、実行形態を含み、そのまま再実行手順として機能する形式）と結果（3検査の new_delta 0・新規違反 0 件、実行した検証の pass/fail 件数。検証義務がリポジトリ全体の試験を要求する場合は integrity suite 全件の結果）、および実行する検証と実行しない検証の範囲とその根拠に加え、検証証跡の必須要素（標準出力・標準エラーの退避先、終了コード、実行した正規ランナーの版、検査範囲、環境ラベル3要素）を Issue コメント（Custom Tool `agentdev_gh` の comment_create）へ記録する。証跡の必須要素と再実行条件の正は `agentdev-quality-gates` スキル Design「QG-4 検証証拠の再利用と再実行条件」節が所有し、本工程は SSoT コメント経由の記録経路を扱う。非ゼロ終了・timeout 打ち切り・切断した検証結果は成功へ変換せず、検証コマンド自体の終了コードを記録する。verify-only closure では PR が存在しないため PR 本文を記録先に使わない
5. **carrier commit 不作成**: 検証完了のために carrier commit を作成しない（case 2769 で確立した作業仮定の継承。「検証完了のために carrier commit を作成する」代替案は Design 節で却下済み）
6. **チャネル分離**: SSoT コメントは検証証跡チャネルであり、capture（intake/learning 候補）チャネルではない。capture 引き継ぎの PR 本文限定原則（既存契約）は変更しない。検証中に発見した本筋外の検出事項は既存の intake 起票経路で扱う

### Result

- 検証完了（3検査と実行した必要な検証の結果確認済み）、SSoT コメント記録済み（実施・省略の範囲と根拠を含む）

### Evidence

- SSoT コメント（Issue コメント）: 判定根拠、実行コマンド列、検証結果、実行する検証と実行しない検証の範囲およびその根拠、検証証跡の必須要素（退避先、終了コード、版、検査範囲、環境ラベル3要素）

### Completion Verification

- SSoT コメントに判定根拠、再実行可能な実行コマンド列（実行 cwd・実行形態を含む）、検証結果、実行する検証と実行しない検証の範囲およびその根拠、検証証跡の必須要素（標準出力・標準エラーの退避先、終了コード、版、検査範囲、環境ラベル3要素）が記録されていること。必要な検証が未実施の場合は完了としない

### Resume-Idempotency

- 3検査と必要な検証は読取検査であり再実行可能。SSoT コメントの記録有無で本工程の完了を判定し、記録済みの場合は重複記録しない
