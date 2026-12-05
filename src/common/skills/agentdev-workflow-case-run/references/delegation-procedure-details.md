# STEP-S4: 委譲手続詳細（後半）

> 本 reference は references/delegation-and-result.md「STEP-S4」の詳細実装の後半である。
> 前半は [delegation-launch.md](delegation-launch.md) を参照する。

前半は [delegation-launch.md](delegation-launch.md) を参照する。以下、Procedure の続きから。

- **配布物対応宣言の作成先規約の予防観点引き渡し**: 委譲 prompt で、新規配布物（配布 command、skill、template、runtime script 等の consumer distribution closure 対象成果物）の作成を含む委譲には、配布物本文の記述規則を作成時の予防観点として引き渡す。引き渡す規約は「配布物の本文・コメントへ producer 側トレーサビリティ metadata（inline ADF-COVERS 宣言、要件行 ID、Decision ID 等の concrete ID）を直書きせず、対応関係は repository top-level の `traceability/` 配下 sidecar へ登録する」という作成先規約である。作成時予防と事後検知（配布依存境界 checker の source profile 検査等）は両面運用であり、予防観点の引き渡しは検知機構の代替にも検知機構の変更にもしない。配布物を作成しない委譲（producer 側文書の変更のみ等）では、対応宣言の作成先は成果物の配布境界で決定する既存規約（producer 側成果物は inline 宣言または sidecar のいずれか）に従い、この引き渡しを適用しない。本項目と ADF-COVERS 宣言付与の正の義務は同一対象・無矛盾であり、付与義務が対応関係を「付与する」ことを要求するのに対し、本項目は配布対象成果物の場合の宣言の「作成先」を委譲 context へ規約として引き渡す。記述規則と両面運用契約の正規所有は配布依存境界 Design（「配布物本文の記述規則」「事前書き込み gate と最終 gate の契約」の各節）が所有し、本 reference は再定義しない
- **実行担当の報告要素と途中報告の引き渡し**: 委譲 prompt で、実行担当は事実・結果、停止（再開条件を含む）、判断変更の影響対象を報告すること、委譲要求（委譲起動）は実着手と同一視されないため、実装または検証に実着手した事実を報告すること（取りまとめ側が進行状況の開始日時を初回設定する）、工程終了（result 確定）を待たず確定した停止・判断待ちを途中報告できることを指示する（報告契約は本スキル公開知識節「実行担当委譲契約（外部実行アダプター）」の「報告契約（記録契機向け）と background 委譲の回復」節参照）。取りまとめ側の記録反映は本 reference STEP-S5「工程記録の取りまとめ反映」参照
- **L2 タイムスタンプ計測**: 委譲起動直前・直後に壁時計タイムスタンプ（JST）を記録し、実行担当サブエージェント実行時間を計測する。併せて STEP-S3（worktree 設置）と STEP-S6（クリーンアップ）の開始・終了時刻を記録する
- 委譲プロンプト、前置 gate 結果の引き渡し（staleness check 差異、配布依存境界の違反ベースライン、AUTOGEN 索引再生成の必須指示）、test strategy 項目の test-fix ループ、実行担当サブエージェントの責務（目標分解、各 criterion に observable evidence を要求、品質ゲートの実行、test-fix ループ）、委譲起動失敗・異常終了時の扱い（即 `failed` とせず実装完了・検証未完了として扱う）の詳細は本スキル公開知識節「実行担当委譲契約（外部実行アダプター）」を参照
- **bun test フル suite 正規形**: test strategy の検証で bun test フル suite を実行する場合、正規形（3 cwd 分割実行・./ prefix・環境ラベル）に従う。正規形の規定は `agentdev-quality-gates`（QG-4 bun test フル suite 正規形）を正とする。3分割は integrity suite、src 側 skill script テスト、repo ルート系 guard テストで構成し、各実行の cwd はリポジトリルート（worktree root または main root）に統一する。**bun test 全体実行の実行指示は timeout を明示指定する（300〜600 秒を標準とする。全体実行の実測所要時間が既定 timeout を超えるため）**。実行担当サブエージェントは PR 本文に各分割実行の実行 cwd・起動コマンド形式・timeout 指定値・環境ラベル（worktree または main、junction 伝播状態、依存パッケージ状態）と fail 全件の由来分類（既知欠陥・環境依存・当該変更起因）を記録する。当該記録はフル suite 受理判断の機械受理基準（`agentdev-quality-gates` QG-4 の bun test フル suite 正規形・機械受理基準）を満たす形式で記録する。受理判断は記録の機械的検証により行われ、手動判断（記録を伴わない裁量判断）で代替しない。テスト環境前提（worktree の node_modules 未伝播と `bun install` 前置、main からの読取専用実行）は `agentdev-git-worktree` の worktree 構造的制約を参照する。起動コマンド（`<integrity-detector-skill>` は対象リポジトリの integrity 検査 skill 名に解決する）:

  ```bash
  bun test ./.opencode/skills/<integrity-detector-skill>/scripts/
  bun test ./src/
  bun test ./.opencode/plugins/ ./scripts/
  ```
- **引き渡し**: 割り当てられた1 Issue の Issue番号、worktree root（相対パス指定、worktree 内制約）、ブランチ名、PR base（main。rebase・同期基準も main を参照）
- **構造化文脈の直列化（委譲時）**: 委譲プロンプトの入力（inputs）内に構造化文脈（10意味）を構造化して直列化する。直列化形式、制約（全文履歴・巨大な計画本文の複製禁止、正規情報源の非代替、初期文脈としての利用と再確認の維持）は委譲プロンプト雛形 `delegation-prompt-construction.md`「構造化文脈の直列化（委譲時）」に従う。前工程で確定した事項は Issue 本文（関連 ADR 拘束条件等）と durable state から構成する。canonical_references の各項目は、配布物参照において目的判別（正規原本確認、実行時投影確認、双方整合確認）を含める。判別は `agentdev-workflow-lifecycle` スキルの「参照先解決ポリシー」に従う
- **PR URL 受領**: 実行担当サブエージェントが直接 PR 作成を行い、PR URL を委譲 result として返却する（PR URL フォールバック検索は使用しない）
- **case-run 本体は実装方針を生成・審査しない**: 実装方針の形成、adversarial-review 呼出、結果反映は委譲内で adapter の委譲契約に従い、最初の実装変更前に実施する。case-run 本体が実装方針を生成、保持、審査するステップを新設しない。委譲 result（4状態）のみで委譲内の結果を受領する
- **adapter 委譲内 adversarial-review**: 発動条件判定と review 呼出は adapter 委譲内で実行担当サブエージェントが分離して実施する。default-on、skip 条件（実装方針が自明で意味的決定が存在しない場合）該当時は省略して従来フローを継続する。ユーザーが review の実施を明示的に指示した場合は通常のユーザー指示としてその場で実行する（専用の検出・フラグ・Issue 本文への専用保存・後工程への専用伝播・skip 条件の専用上書き処理を持たない）。skip 時は判定理由と代替自己反証（却下案・緩和策・unresolved なしの確認）を PR 本文へ必須記録する（silent skip の防止）。実装方針限定、blocked 遷移（(1) 既確定文書の変更・追加・撤回が必要、(2) 要件・仕様問題の検出、(3) unresolved な本質的争点またはユーザー判断事項が残る）の詳細は本スキル公開知識節「実行担当委譲契約（外部実行アダプター）」の「adversarial-review 統合（case-run: adapter 委譲内）」節と references/adversarial-review-integration.md 参照
- **background 委譲の起動消失の回復**: background 委譲の起動直後消失を検知した場合、durable state（worktree の git status、PR 存在、Issue コメント）で実行の帰属を確認する。実行未試行と判定した場合は同期実行によらず background での再委譲（親 orchestration が所有する起動間隔契約に従う）を行い、background 再委譲の起動失敗が継続する場合は、Design が所有する再試行計上契約に基づき delegation-unavailable として再開可能な停止報告へ確定する。実行中断と判定した場合の継続判断も当該 durable state に基づく。実行並列上限（共有 active Issue task 枠）は case-auto orchestration stage 3 が単一所有する（詳細は本スキル公開知識節「実行担当委譲契約（外部実行アダプター）」参照）
- **同一 worktree 複数委譲（中断→回収）の回収手順**: 同一 worktree への複数委譲（中断側委譲の中断後、回収側委譲で作業を引き継ぐ構成）では、契約の正である delegation-contracts Designdelegation-types-and-constraints.md「委譲制約」の回収側条項に従い、次の 2 点を手順として実行する。（1）記録併記: 回収側は、回収 PR 本文の実行識別情報（DEL 識別子）と検証差分に、中断側委譲と回収側委譲の両方の記録を併記する（委譲識別情報ブロックの転記と検証差分セクションの行を両委譲分で保持する）。（2）機械確認前置: 回収側の完了扱いの前に、中断側で生成済みの成果物と回収側成果物の内容同一性を機械確認（diff 空）することを前置条件とする。重複 PR が発生した場合、機械確認が成立しない回収 PR を完了扱いとしない。本手順は委譲時最小契約・委譲種別・result 4 状態との整合の下で運用し、完了扱いの二重計上を防ぐ

### Result

- 委譲 result（4状態: completed-pr / blocked / failed / delegation-unavailable）、L2 タイムスタンプ

### Evidence

- 委譲起動記録、result（PR URL または Issue コメント SSoT）、L2 タイムスタンプ

### Completion Verification

- result が4状態のいずれかで受領されていること。completed-pr 時は PR URL が取得されていること

### Resume-Idempotency

- PR 未作成かつ result 未確定の場合、委譲フェーズから再開できる。委譲起動失敗・異常終了時は即 `failed` とせず実装完了・検証未完了として扱い、worktree の git status と残留変更で帰属を確認する（詳細は adapter skill の異常終了時事後処理参照）
