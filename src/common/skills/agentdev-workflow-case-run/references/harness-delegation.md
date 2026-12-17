# harness 委譲実装ノート

AgentDevFlow 側（case-run）から実行担当サブエージェントを委譲起動するための実装ノート。

## 起動方式（委譲）

case-run は実行担当サブエージェントを委譲起動する。

- 委譲プロンプトは実行 command を prompt 内で指定し Issue の実装を指示する（command の具体名は AGENTS.md 参照）。
- 並列委譲では起動集中を抑えるため、委譲起動ごとに起動間隔を置く。起動間隔の実施は投入制御を単一所有する Script が担い（`agentdev-workflow-case-auto` SKILL.md「orchestration stage モデル（STEP-3）」節参照）、本節は間隔の数値を所有しない。
- case-auto からの先行作業起動も単一の背景委譲とし、先行担当は個別試験とローカルコミットまで、採用と GitHub 書込みと統合品質ゲートは正式担当のみ
- 各ツール呼び出しは timeout で保護され、timeout 値は harness 責務が所有する。

## 並行 Case 委譲の作業隔離

並行して複数 Case を委譲実行する場合の作業隔離 protocol。

- **専用 worktree**: worktree root 配下でのみ作業し、メインリポジトリ・他 Case の worktree・共有 working tree は使用しない。
- **明示パスステージ**: ステージは明示パス指定で行い、スイープ操作（`git add -A` 等）は行わない
- **1-writer 侵害検知時の早期断念**: in-scope 外の書込み混入を検知した場合は直ちに停止し `failed` を返却する（詳細は Issue コメントへ SSoT 記録）

## PR 作成と URL 受領

実行担当サブエージェントは実装完了後、Custom Tool `agentdev_gh` の pr_create 操作で PR を作成する（対象 Case Issue の番号を number で指定）。対象識別を欠く要求は Tool が受理しない（GitHub 実装は対象を head branch で特定するため number は作成対象解決には使用しないが、要求に含めることは公開契約の同一性のために必須）。

## 実行形式（bun ./ prefix・junction projection 挙動・checker skip の test 補完）

委譲内および worktree 上での bun スクリプト・テスト実行の実行形式。

- **bun `./` prefix 形式のみ動作**: bun による checker・テスト実行は `./` prefix 付き相対パスで起動する。
- **junction projection 挙動**: worktree のジャンクションは未伝播である。
- **check_templates 単独 skip と test 補完**: templates 系 checker の worktree 単独実行はジャンクション未伝播により skip され見かけ上の合格となる。
- **probe test 事前確認**: bun test 実行の前に、テストが読むツリーを probe test（最小のテスト 1 件の事前実行）で確認する。
- **テスト環境前提**: worktree の node_modules 未伝播のため、テスト実行前に当該 scripts ディレクトリで `bun install` を前置する

## result 受領

委譲 result は公開知識節「実行担当委譲契約（外部実行アダプター）」の result 契約に従う4状態である（`completed-pr` は PR URL を含み case-run はクリーンアップフェーズへ、`blocked` / `failed` は SSoT 記録済みのためエラー処理に従い停止報告、`delegation-unavailable` は `pending` に戻す）。返却本文のサマリ上限は公開知識節「最終返却本文のサマリ上限」節を正とする。

## evidence 確認と観測証跡の永続チャネル受領経路

実行 command は Issue を success criteria に分解し、各 criterion に observable evidence を要求する。

- case-run はランタイム作業領域の**内部構造に依存した処理、検証を行わない**。
- 検証契約で観測証跡を要求する委譲では、確定時に永続チャネル受領経路を同時に用意する。一時 session 通信（background_output 等の子 task 応答）を受領経路としない。

## 検証結果の表示（実行担当側）

検証コマンドの実行は case-run scripts の `run-gate.ts` 経由で行う（`run --label <ラベル> [--case <Case番号>] [--revision <HEAD SHA>] [--timeout-sec <秒>] -- <検証コマンド...>`）。取り損ねた run は `reclaim --meta <path>` で復元できる。

## external execution boundary と harness execution mechanism の用語境界

本 adapter skill は external execution boundary への委譲契約を使用し、harness execution mechanism を ADF 規範所有対象外として扱う。

| 区分 | 内容 | 正規所有者 |
|---|---|---|
| external execution boundary | 外部バックエンド接続（起動、result 受領、PR URL 受領）。 | 公開知識節「実行担当委譲契約（外部実行アダプター）」の委譲契約。case-run は境界を所有せず、外部実行基盤へ委譲する |
| harness execution mechanism | agent 起動 API、background task、並列実行、context 管理、timeout、retry、queue、heartbeat | harness 責務（ADF 規範所有対象外）。 |

外部成果物の取扱い: 外部実行基盤の結果は **PR URL** で受領する（透明）。

## 委譲プロトコルと category 設計

adapter skill 経由の委譲は、subagent 委譲する全場面で共通する category 設計と MUST NOT DO 記載の要件に従う。

- **category 選定**: 委譲先 command の責務と category 名の意味的距離を評価し、誤誘導しない category を選定する。事務的手続き（Issue 作成、VERIFY、状態遷移、コメント追加等）には発火スキルと結合しない `unspecified-high` を推奨し、`writing` は執筆作業のみに限定する（逸脱リスク防止）
- **MUST NOT DO 必須**: 委譲 prompt に MUST NOT DO セクションを必須で記載する。新規配布物の作成を含む委譲では、producer 側トレーサビリティ metadata の直書き禁止（対応関係は repository top-level の `traceability/` 配下 sidecar へ登録）を予防観点の引き渡しとして含める
- **プロンプトテンプレート**: category 選定基準と MUST NOT DO 記載要件を統合した形式
- 記載要件の詳細は [capture-boundaries](capture-boundaries.md)「Subagent 委譲プロトコルの MUST NOT DO 記載要件」節を参照する
