# STEP-S5: result 処理・配布依存境界 最終 gate（前半）

> 本 reference は references/delegation-and-result.md「STEP-S5」の詳細実装の前半である。
> 後半は [distribution-boundary-final-gate.md](distribution-boundary-final-gate.md) を参照する。

後半は [distribution-boundary-final-gate.md](distribution-boundary-final-gate.md) を参照する。

## STEP-S5: result 処理・配布依存境界 最終 gate

### Purpose

委譲 result を4状態契約で処理し、実装後の worktree HEAD に対して配布依存境界の最終 gate を適用する。

### Input Resolution

1. SSoT 再構成: 委譲 result、PR 本文（completed-pr 時）、Issue コメント（blocked/failed 時）、worktree HEAD の実ファイル
2. identifier 保持: Issue番号、PR番号
3. 最小 scalar: L2 タイムスタンプ（STEP-S3/S4 計測分の受け渡し）
4. runtime artifact: なし

### Preconditions

- STEP-S4 の委譲 result を受領している

### Procedure

- **委譲応答の3点ゲート（最終ゲート）**: result 4状態処理の前に、委譲応答の4状態 result（completed-pr / blocked / failed / delegation-unavailable）を必須検査し、状態別の必須欄を検査する（completed-pr は commit hash・PR URL、blocked・failed・delegation-unavailable は停止理由と再開情報〔SSoT 記録先を含む〕。開始前・途中の停止結果に PR URL・commit hash を要求しない）。不足する委譲応答を「要約で完結した completed-pr」として扱わず、再開（再委譲または継続指示）する。実装・検証の要約は3点検査の通過を代替しない。verify-only closure（PR も carrier commit も存在しない Issue 完了）は SSoT コメント契約の別経路として既存どおり扱い、3点の不足判定を適用しない（詳細は `agentdev-case-run-execution-adapter` 参照）。実行契約を生成した合意の変更が反映と読み戻し確認なしに残る場合、旧実行契約に基づく最終受け入れを行わず、反映と読み戻し確認（STEP-S4「合意変更時の旧実行契約消費防止」参照）を成立させた後に受け入れを判断する
- **試作の正式採用への昇格防止（最終受け入れ確認）**: 実行契約に利用者が明示的に許可した試作が含まれる場合、最終受け入れの確認対象に、試作の成果物が正式採用・正規成果物の確定・本番適用として扱われていないことを含める。試作の実施、成果物の存在、試験の成功を当該候補の正式採用や未決事項の解決の根拠とせず、未決事項を自動解決しない。未決判断に依存して保留された部分は、試作の成功を根拠に達成済みとして消費しない
- **result 4状態処理**（`agentdev-case-run-execution-adapter` の result 契約）:
  - **completed-pr**: 実装完了、PR作成済み。PR番号を受け取り最終 gate（後述）へ。成功成果は PR 作成である。verify-only closure（PR も carrier commit も存在しない Issue 完了）ではこの限りではなく、検証証跡は SSoT コメント（Issue コメント）へ記録する（references/single.md「verify-only closure の検証実行と SSoT コメント記録」参照）
  - **blocked**: 回答可能な blocker。詳細本文は Issue コメントに SSoT として記録済み（実行担当サブエージェント責務）。エラー処理に従い停止、ユーザー報告
  - **failed**: repository context で回答不能な blocker。詳細本文は Issue コメントに構造化して記録済み。エラー処理に従い停止、ユーザー報告
  - **delegation-unavailable**: 実行インフラが委譲を起動できなかった状態。実行未試行のため `pending` に戻す
- **infra-transient 分類（停止報告への付随。result enum への追加なし）**: ツール基盤（harness・Custom Tool 実行環境）の故障に起因する停止は、Case 失敗（blocked / failed）と区別して infra-transient（ツール基盤故障）分類として停止報告へ付随させ、停止報告に回復経路（supervisor 等による harness 再起動による回復の見込みと durable state からの冪等再開）を含める。判定条件（単一ツール恒常失敗・プロセス生存・再試行無効・他経路正常の4条件同時成立）の正規所有は case-auto Design「停止理由分類」節である。infra-transient は result 契約（4状態）の第5状態ではなく、既存の停止報告に付随する停止理由分類である。harness 側の修正（fresh process 分離・自動再初期化）は本リポジトリの対象外とする
- **工程記録の取りまとめ反映（result 受領時・途中報告受領時）**: 委譲 result と途中報告（確定した停止・判断待ち）の受領内容から記録契機を判定し、記録コメント投稿と本文進行状況・結果セクション更新を実行する。着手・引き渡し・再開は記録契機ではなく、着手は進行状況の開始日時（初回実着手。停止・再開で上書きしない）、引き渡しと再開は本文・PR で工程移行を表現する。実行担当の報告（事実・結果、停止〔再開条件〕、判断変更影響）を反映の入力とし、case-run 本体は報告を解釈して記録へ構造化する。対応は次のとおり:
  - **実着手**: 実行担当から実装または検証に実着手した事実を報告された時点で、進行状況の開始日時を初回設定する（委譲要求〔STEP-S4 の委譲起動〕は実着手と同一視しない。停止・再開で開始日時を上書きしない）
  - **停止**: result blocked / failed / delegation-unavailable 受領時、および途中報告で確定した停止を受領した時点。停止コメントには再開条件を必須記録する。停止の通知を遅らせない
  - **再開（記録コメントなし）**: 再委譲・継続指示で作業を再開させるときはコメントを生成せず、停止コメントに記録された再開条件の充足確認と最新条件（停止後に更新された合意・Definition）の引き渡しを PR 本文・会話記録で行う。開始日時は上書きしない
  - **判断変更**: 合意変更（Definition Amendment 受領等）を記録するとき。撤回対象（撤回される合意・判断の範囲）を必須記録し、記録・受領と実行への適用を区別する。影響しない作業を一律停止しない
  - **引き渡し（記録コメントなし）**: 実装完了（completed-pr）から完了判定（case-close）への工程移行はコメントを生成せず、PR 本文と Issue 本文で表現する
  - **完了（検証証拠のみ）**: 完了判定は case-close（判定主体）が担当し、case-run は完了判定を行わない（実行の申告だけで完了扱いにしない）。検証のみで完了する Issue では、実施した検証の証拠を検証証拠種別の記録コメントへ残す
  - **実行証拠報告は照合入力に限定**: 実行担当の実行証拠報告（PR 本文の検証差分セクション、合格申告を含む）は受入側（case-close）の照合対象に限定され、受入評価の母集団（判定対象）の正ではない。受入側は終了対象の正規完了条件から母集団を独立導出し、報告を正規条件と実行証拠の照合（部分証拠・根拠不足・必須条件欠落の拒否判定）に消費する。報告を母集団の生成に使わず、報告から必須条件を削除・重複・空化しても受入側は母集団との突合で欠落を検出する
  - **extension rules の前置読込（GitHub 書込みより前）**: 記録コメント投稿・本文進行状況・結果セクション更新を含む GitHub 書込みの前に、project extension（`.agentdev/extensions/skills/agentdev-workflow-case-run.yaml`）の rules を解決し、rules が要求する前処理（推敲・lint 等）を書込み前に適用する（不在・破損時は `agentdev-project-extensions` の契約に従い標準動作を継続する）。rules の解決を書込みの後段に配置し、投稿後の遡及適用になる配置順序違反を発生させない。投稿後の検査（記録コメント検証スクリプトの事前検査等）を前置規律の代替にしない
  - 反映手順: 記録コメントは記録種別に応じた工程記録コメントテンプレート（`agentdev-workflow-templates` 選定）を用い、投稿前に記録コメント検証スクリプト（scripts/record-comments.ts、決定的処理。基本項目と種別別必須項目の検証）で検査する（fail-closed）。本文進行状況・結果セクション更新は同スクリプトの進行状況・結果セクション構築と既存本文への適用で本文を組み立て、Custom Tool `agentdev_gh` の comment_create / issue_update で実行する。投稿・更新の成否確認（読み戻し検証）は Tool VERIFY に委任する（部分成功時の再試行は既存の Tool 操作契約に従う）。Epic 本文への反映は本 STEP では行わない（case-close 単一書き手）