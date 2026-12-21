# 評価レポート

## メタデータ
- **実行日時**: 2026-12-21 22:30（JST）
- **対象エントリ数**: 312件（inbox: 309件, deferred: 3件）＋ intake 移管知見 7件
- **自律確定処理（auto）**: 284件（`project knowledge`: 48件, `既存対策の更新`: 140件, `deferred`: 12件, `rejected`: 37件, `duplicate`: 47件）
- **生成済み promoted 成果物**: 12ファイル（`knowledge-bun-test-and-verification-env.md`, `knowledge-git-yaml-and-search-pitfalls.md`, `knowledge-opencode-harness-and-cli.md`, `knowledge-windows-runtime-and-shell.md`, `update-case-close-mechanical-and-evacuation.md`, `update-case-open-and-definition-edit.md`, `update-delegation-and-subagent-control.md`, `update-docs-and-gh-tools.md`, `update-long-body-transcription-and-split.md`, `update-qg4-and-verification-procedures.md`, `update-traceability-sidecar-and-declarations.md`, `update-worktree-deps-and-ir016.md`）
- **残置（HITL 確認待ち）**: 28件（inbox: 27件, deferred: 1件。新規移動 deferred 12件を含む deferred 合計 13件）

## 自律確定の主要根拠と HITL 不要理由

- **project knowledge（48件 → 4ファイル）**: 既存の恒久契約・目的を変更せず、実測確認された環境固有の落とし穴・検証知見を知識文書候補として集約（委譲された裁量）。
- **既存対策の更新（140件 → 8ファイル）**: 既存のスキル・スクリプト・テンプレートの欠落や不整合を現行契約の範囲内で補完する改善候補として集約（正規契約からの導出 / 委譲された裁量）。
- **deferred 移動（12件）**: 情報が断片的・一過性作業固有で昇華の緊急性が低いため living pool へ維持（既存 deferred 3件のうち 2件は `docs/designs/responsibilities/` の実測で誤参照消滅を確認し自律確定で prune）。
- **rejected / duplicate 削除（84件）**: 廃止済み機構（`textlint-guard`・`generate_indexes`・`review-work`）、Anti-Bloat Gate / Delta-Only 該当、および既存 `docs/knowledge/` 等で完全カバー済みの重複を prune。

## 残存 HITL 対象一覧（28件）

| プール | ファイル | 処分区分案 | 問題クラス | 確認事項 |
|---|---|---|---|---|
| inbox | `2026-11-22-req055-isolated-evidence-acquisition-gap.md` | 既存対策の更新 | REQ-055実workflow観測の隔離取得経路不足 | REQ-055 の実 workflow 観測要件を既存の一式境界内で取得する経路または隔離 runner が不在であり、検証設計の修正判断を要する。 |
| inbox | `2026-11-23-process-order-acceptance-verification-policy.md` | Design候補 | 工程順序を含む受入条件の検証設計方針 | 工程順序を受入条件に含める際の保証対象別検証条件の選び方と恒久管理機構を作らない方針は、req-define 系の設計原則として反映を判断すべき内容である。 |
| inbox | `2026-11-30-definition-pr-sidecar-follow-up-blocks-closing.md` | 既存対策の更新 | Definition PRでのsidecar未追随マージによる後続close停止 | 正規成果物の削除・統合を伴う Definition PR で sidecar 未追随のままマージされ後続の close が連鎖停止したため、設計側ゲート強化の要否判断を要する。 |
| inbox | `2026-12-01-detection-preposition-design-order-del4269-1.md` | Design候補 | 新設検知モジュールの設計順序（前置化既定） | 対象操作と別モジュールに検知を置く場合の到達性乖離を防ぐため、新設検知の設計順序を前置化既定とする設計原則の候補である。 |
| inbox | `2026-12-01-qg4-4-split-parallel-verification-w6.md` | Design候補 | QG-4独立検証の4分担並列起動による壁時間短縮 | QG-4独立検証を4分担（評価統括・checker・トレーサビリティ・bun test）へ分割し並列実行することで壁時間を約8分へ短縮する工程設計候補である。 |
| inbox | `2026-12-02-long-issue-body-hand-transfer-byte-exact.md` | REQ候補 | 長い日本語本文のGitHub直接転写における誤字混入とbyte一致検証 | 長文本文の転記誤りを機械的に防ぐため、issue_update応答へのsha256返却と送信側期待値との全文機械比較を要件化する候補である。 |
| inbox | `2026-12-02-src-tests-boundary-exclusion-ir059.md` | Design候補 | 配布依存境界のテスト領域除外範囲の不整合 | src/common 以外のホスト接続領域の tests/ に対する IR-059 除外範囲とテスト規約を Design で整理する必要があるため Design候補とした。 |
| inbox | `2026-12-03-traceability-implementation-declaration-placement-vs-derived-conflicts.md` | Design候補 | 導出被覆と手動 implementation 宣言の衝突（derived-declaration-conflicts） | テストが直接 import する実装への手動 implementation 宣言が導出被覆と衝突する仕様境界を traceability-model Design へ明記する必要があるため Design候補とした。 |
| inbox | `2026-12-04-definition-edit-line-removal-mismatch.md` | REQ候補 | prepare_definition_pr の行構造事前確認による行削除・行末連結編集の拒否 | prepare_definition_pr.ts の行構造事前確認が行削除を含む合意済み編集を一律拒否する構造的不整合が 3 件の Case で再現しており、契約見直しまたは前置手順の確立が必要なため REQ候補とした。 |
| inbox | `2026-12-05-case-ready-issue-body-reemission-cjk-corruption.md` | REQ候補 | 長文 Issue 本文の LLM 再生成送信による CJK 文字汚染とファイル入力経路の欠如 | agentdev_gh が body 全文を引数で受け取るため LLM 再生成時に文字汚染が起きる構造的欠陥があり、ファイルパス渡し経路の検討や読み戻し全差異比較 script が必要なため REQ候補とした。 |
| inbox | `2026-12-05-case-ready-overlap-input-shared-areas-unpersisted.md` | Design候補 | 横断依存検査の共有領域定義未永続化と報告 JSON の kind 欠落 | inspect_cross_dependencies.ts の報告 JSON に kind が欠落し共有領域定義も永続化されていない構造的不備があるため Design候補とした。 |
| inbox | `2026-12-06-case-close-root-case-main-only-acceptance-condition-procedure.md` | 既存対策の更新 | merge 後 main でのみ検証可能な完了条件を持つ Root Case 単独の close 手順欠落 | Root Case 単独構成で merge 後にのみ検証可能な完了条件を持つ場合の手順が case-close に明文化されていないため既存対策の更新とした。 |
| inbox | `2026-12-06-case-ready-baseline-needs-file-level-ra-coverage-check.md` | 既存対策の更新 | 基準測定の件数一致による被覆検証漏れ | case-ready の横断検査に削除対象外の検出ファイルを file 単位で実現方針の編集対象と突合する工程を追加する必要があるため。 |
| inbox | `2026-12-06-long-issue-body-reemission-chunked-read-single-emission.md` | REQ候補 | 長文Issue/PR本文更新時の切り詰め・転記破損 | agentdev_gh の body をファイルパス渡しに対応させてモデル再生成・読み取り切り詰めを構造的に防ぐ改善候補であるため。 |
| inbox | `2026-12-07-cli-rule-requires-ir-id-unknown-logical-name-rulesrun-zero.md` | 既存対策の更新 | integrity cli --rule の未知ID指定によるrulesRun=0サイレント終了 | cli.ts --rule に未知の論理名を渡した際に rulesRun=0 でサイレント成功扱いになるのを防ぐエラー処理または手順明記が必要なため。 |
| inbox | `2026-12-07-distribution-boundary-link-profile-whole-area-enumeration.md` | Design候補 | 配布依存境界link profileのjunction先全域走査による母集団乖離 | distribution-boundary-fs.ts の link profile と source profile の列挙母集団および main root 実行時の読み方を設計レベルで整合させる必要があるため。 |
| inbox | `2026-12-07-pre-existing-proof-two-point-criteria-not-origin-main-no-diff.md` | 既存対策の更新 | 変更対象ファイルに対するpre-existing証明のno-diff条件適用不能 | リファクタ対象ファイルには origin/main との no diff 条件を適用できないため pre-existing 証明手順を変更ハンク外確認とエラー行 byte 一致の 2 点へ更新すべきため。 |
| inbox | `2026-12-08-adversarial-review-skip-when-issue-is-mechanical-projection-of-agreed-contract.md` | 既存対策の更新 | 機械的反映単位におけるadversarial-reviewのskip判断基準 | adversarial-review caller 共通手続に「機械的反映のみで意味的決定なしは skip 可・根拠と代替自己反証を明記」の基準を明文化する必要があるため。 |
| inbox | `2026-12-08-cross-skill-references-pointer-dangles-when-owner-skill-slims-down.md` | Design候補 | クロスskill references間ポインタの所有側スリム化によるdangling化 | 他スキルの内部 references への直接ポインタが後続 Wave で dangling 化する問題に対し REQ-125-023 適用指針と Wave 前外部参照 grep 規定を Design へ反映すべきため。 |
| inbox | `2026-12-08-opencode-projection-scripts-exclude-tests-directory-contract-test-paths-in-delegation.md` | 既存対策の更新 | projection非対象testsディレクトリの投影パス記載による参照切れ | .opencode projection が tests/ を投影しない制約を踏まえ、委譲契約やテンプレートのテストパス記述規約を原本側パス（src/common/...）へ統一すべきため。 |
| inbox | `2026-12-08-req125-one-shot-goal-row-with-perpetual-test-conflicts-policy-optional-registration.md` | 既存対策の更新 | 一回限り到達目標REQ行への恒続テストREQ付けとoptional登録の競合 | 一回限り到達目標行への恒続テスト REQ 付けと policy.yaml optional 登録の競合を防ぐため req-define 指針または policy テストエラー案内を更新すべきため。 |
| inbox | `2026-12-12-inspect-docs-caller-procedure-vocabulary-alignment-candidate.md` | 既存対策の更新 | references統合後の呼び出し側手順における旧構造語彙の残存 | references 統合後にリンク切れ 0 件でも呼び出し側手順記述の旧語彙残存を棚卸しする確認項目を手順へ追加すべきため。 |
| inbox | `2026-12-13-distribution-exclusion-verdict-must-enumerate-install-forms.md` | Design候補 | 配布対象外判定における導入形態(通常/ローカル)と物理到達経路の考慮漏れ | 配布対象外判定に通常版・ローカル版(-LocalMode)と junction 物理到達性を含めるよう distribution-boundary Design と case-close 様式を更新すべきため。 |
| inbox | `2026-12-15-case-open-machine-step-contract-findings.md` | 既存対策の更新 | case-open機械工程の入力契約とworkflow記述の乖離 | prepare_definition_pr.ts の gate spec 例や複数行削除時の definitionEdits 扱い、traceability --req 構成について scripts README と case-open 手順の乖離を修正すべきため（項目4は廃止済み）。 |
| inbox | `2026-12-15-derived-verification-declaration-not-sufficient-delete-needs-optional-registration.md` | 既存対策の更新 | 手動検証宣言削除による導出のみ行のmissing-verification化 | 手動検証宣言削除により導出のみとなって missing-verification が増える事象に対し coverage --req 事前確認手順または検査警告を追加すべきため。 |
| inbox | `2026-12-15-targeted-docs-guard-adjacent-bun-tests-hit-default-5s-timeout.md` | 既存対策の更新 | targeted docs guard直後のgit伴走bun試験における5秒timeout | case-close 機械工程での targeted docs guard 直後の git 伴走 bun 試験の 5 秒 timeout 回避のため明示 timeout 設定または gate 順序固定を行うべきため。 |
| inbox | `2026-12-18-epic-4467-out-of-epic-fix-approval-route.md` | Design候補 | base 由来既存不備による完了条件阻害時の Epic 外修正承認と再検証境界 | Case 開始時の base 事前確認と、base 由来既存不備が完了条件を妨げた場合の Epic 外修正の承認経路・再検証範囲を設計として定めるか判断が必要なため。 |
| deferred | `2026-11-21-runtime-package-boundary-size-threshold-definition.md` | rejected | 完了済み単発 REQ-123-003 のサイズ目標曖昧表現 | 想定反映先 REQ-123-003（docs/requirements/REQ-123.md）と runtime-package-boundary.md（16,534 B）は現存し「15KB前後」も未改訂だが、REQ-123 は完了済みの単発リファクタリング REQ であり後追い改訂の実益がないため。 |
