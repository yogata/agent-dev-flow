# 横断依存検査とクリーンアップの詳細規律（readiness-and-cleanup）

> 本 reference は `agentdev-workflow-case-ready` references `readiness-and-cleanup.md`（STEP-6 / STEP-7）の詳細資料である。
> 横断依存検査の実行規律、docs 文言期待テスト影響確認、draft / RU 削除の前置確認、GitHub I/O 失敗時の gh CLI 切替継続手順を扱う。

## 横断依存検査（ゲート横断次元）の詳細

共通契約の正規所有はワークフロー契約 Design「Case 投入時の横断依存検査契約」節である。本節は case-ready 側（トレーサビリティ完全性ゲート）の実行手順を定める（case-ready 実行契約 REQ の横断依存検査行に対応する）。比較手続きは case-open スキル配下の共有エンジン（単一実装）を利用し、本スキル側で重複実装しない。

- **検出源の限定**: canonical Definition（確定済み execution contract が宣言する変更対象成果物と対象要件行）と、未クローズ Case 群の宣言（Issue 本文の execution contract 系セクション）に限定する。合意済み宣言以外の読み取り、一般的な変更影響探索・依存関係探索を行わない
- **スキャン範囲**: 未クローズ Case 群の全体とする。時間窓による狭域化はしない
- **機械的比較の実行**: 検出源を検査入力 JSON に組み、共有エンジンを実行する:
  `bun .agents/skills/agentdev-workflow-case-open/scripts/src/inspect_cross_dependencies.ts --input <input.json> --root <repo-root>`
  （投影先パスから実行する。worktree で投影が利用できない場合は worktree 構造的制約の fallback 手順に従う。入力 JSON の構成は当該 `scripts/README.md` 参照）
- **検出条件**: (a) canonical Definition と未クローズ Case 群の変更対象成果物の同一パス重複、(b) 2 以上の Case の対象要件行が同一共有領域（トレーサビリティポリシー、AUTOGEN 対象索引、対応関係領域等）への未登録行を含む重複需要
- **共有領域の解決**: 共有領域は「複数 Case から新規行登録需要が発生し得る共有ポリシー・索引・対応関係領域」として一般化して扱い、プロジェクト側の解決は project-extensions の既存の拡張点（workflow-extension の context 等）で行う。条件 (b) の検出では解決した正規成果物実ファイルの現行登録状態を機械的に読み取る（エンジンの共有領域読取による）
- **警告時の挙動**: エラーではなく警告とし、(b) 検出時は共有領域の登録重複警告（トレーサビリティ完全性ゲートの横断次元警告）とともに先行整備の選択肢を投入者（HITL）へ提示する。選択肢は (1) 先行整備 Case の切り出し提案、(2) 既存 Case への登録責務の割り当て、(3) このまま並行投入。整備 Case を自動作成せず、マージ順序を自動決定しない。case-auto 配下では警告検出時の判断を decision_context による親判断解決へ委譲する
- **検出源取得不能時**: canonical Definition または未クローズ Case 群の取得に失敗した場合、共有領域実ファイルの読取に失敗した場合は、比較を省略せず検出不能として報告する（検査入力の `source_failures` と報告の `detection_unavailable` による）
- **Epic 経路の委譲境界**: Epic 経路の Wave 内重複（同一 Epic 配下の子 Issue 間）は Wave 構成の重複前置検出（execution-structure の前置検出）へ委譲し二重検査としない。Epic をまたぐ Case 間の重複は本検査が検出対象とする
- **冪等再実行時の再提示**: 再実行時も本検査を再実行し、警告を再提示する（エンジンは同一入力から同一の報告を返す）
- **検査入力の構成規律**: 検査入力 JSON の構成は次の規律に従う。Epic 化済み Root Case での入力構成誤り（epic_ref: null、sidecar のみの file_paths）が condition (a)(b) の偽陽性警告と修正再実行の往復を生んだ実測（Case #3585）の解消が目的である
  - (1) Epic 化済み Root Case を current_case として検査する場合、検査入力の epic_ref には当該 Epic の識別子を設定する。null は Standard 扱いとなり、同一パス重複の Wave 内委譲判定（isWaveInternal。全メンバーが同一非 null epic_ref の場合のみ委譲）が作動しないため、Epic 運用時の epic_ref: null は誤りとして扱う
  - (2) 対応関係領域（adf-covers-declarations）の file_paths は、traceability sidecar と design 対応 inline 宣言ファイル（Design 文書に配置された ADF-COVERS 宣言）の和集合として構成する。sidecar のみを渡すと inline 宣言に存在する design 対応が未登録と誤判定され、condition (b) の重複需要の偽陽性を生む。和集合の取得は coverage による design 対応ファイル列挙で行う
  - (3) 入力修正後の再実行は冪等であること（エンジンは同一入力から同一報告を返す）を観測事実として明記する
  - (4) 検査入力 JSON の置き場所は既存の置き場所指針（case-open スキル scripts/README.md「検査入力 JSON の置き場所指針」節）に従う

## docs 文言期待テスト影響確認（Definition 品質検査）

Definition 変更が docs 文言を期待するテスト（リポジトリ固有の checker fixture を含む）に影響するかを確認する。本確認は Definition 品質検査の確認項目であり、case-ready 実行契約の品質検査行に対応する。

- **対象**: docs 文書の見出し・表構造・特定文言を期待するリポジトリ固有テスト、checker の fixture 期待値、docs 文書を直接読み取って期待値を組み立てる検査実装等。配布物テキストを固定文字列で期待するテストを含む
- **確認方法**: Definition 変更（canonical Definition との差分）で変化する docs 文書の見出し・文言・構造を抽出し、それらを期待するテスト・fixture の有無を検索する
- **対応境界**: 影響を確認した場合の対応要否は case-open / case-ready Design の Definition Package 構成の境界に従う。テスト更新は Definition Package の構成要素ではなく実現面の変更であり、realization_actions 経由で case-run へ割り当てる。本品質検査は影響の有無判定と、確認結果の test_strategy（受入条件一式）への反映までを行う。テスト本体を本検査で修正しない
- **記録**: 影響の有無の判定と根拠を完了報告へ含める（影響ありと判定した場合は、影響を受けるテスト・fixture の一覧と test_strategy への反映内容を含める）

## draft / RU 削除の前置確認と分岐検出接続の詳細

- **削除操作の前置確認**: 削除操作の実行前に次の 3 点を確認する。パス生成の誤りが git rm 失敗、失敗の見逃し、履歴操作によるステージ汚染へ連鎖した実害の防止である
  1. 削除対象パスの実在確認: 生成した削除対象パスが実在することを確認してから script を呼び出す（RU 番号の桁数生成誤り等により、実在しないパスを削除対象に含めない）
  2. git rm 失敗時のステージ確認: script が git rm で失敗した場合は、失敗を確認せずに後続操作へ進まず、`git status --short` でステージ汚染の有無を確認してから再試行する
  3. 履歴操作前の状態確認: reset --hard 等の履歴操作を実行する前に tracked / untracked の状態を確認し、削除ステージが capture commit 等の別 commit に混入しないことを確認する
- **canonical 再取得失敗時の分岐検出接続**: 前置確認の後段として、script の報告 JSON の canonical-reacquisition step detail に分岐検出結果（`divergence`: ahead/behind の件数とコミット一覧、検出不能時は `detectionUnavailable` の理由）が出力された場合は、検出事実の確認に留める。script は分岐を自動解消せず（reset、rebase、merge の自動実行を行わない）、解消は `agentdev-git-worktree` の「Squash merge 後分岐ハンドリング手順」（git-common-procedures.md）に接続して行う。同手順の処理分岐（完全重複・部分重複・独立変更）を変更せず、独立変更に該当する場合は自動 rebase・自動 reset を行わずユーザー判断を要求する。分岐検出の `detectionUnavailable` が理由付きで出力された場合（origin/main の remote-tracking ref 不在等）は、既存手順の手順0（remote-tracking ref 存在確認）と同様に比較不能として扱い、エラーとせず検出不能の記録を含めて呼び出し元の判断へ報告する

## GitHub I/O 失敗時の gh CLI 切替継続手順（冪等再実行の再利用検出）

冪等再実行の再利用判定（merge 済み設計PR、既存 Child Issue 等の検出）は `agentdev_gh` の読み取り操作に依存する。`agentdev_gh` の読み取り操作が失敗し、再利用検出が完了できない場合、次の手順で継続する。

1. **切替判定**: 読み取り操作の失敗を検知した場合、同一操作を1回再試行する。再試行でも失敗する場合に gh CLI へ切替する
2. **切替範囲の限定**: gh CLI による切替は**読み取り専用の検出**に限定する。merge、Issue 更新、draft / RU 削除の git 永続化等の書込み操作を gh CLI で代替しない（GitHub I/O の正規経路は Custom Tool `agentdev_gh` に限定する契約を維持する）
3. **検出基準の不変性**: gh CLI で検出した結果も同一の冪等キー基準で解釈し、再利用判定の基準を変えない
4. **切替の記録**: 切替理由、使用した gh CLI コマンド、検出結果を検証記録へ残す
5. **切替後も検出不能な場合**: 検出不能として報告し停止する。検出不能のまま新規生成へ進まない（重複生成の防止を優先する）
