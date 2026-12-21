# 到達状態 REQ・記録型要件行・traceability 既存債務と IR 採番機械化の整備

## 統合概要

- **統合件数**: 5件（HITL 対話確定による採用・統合）
- **要約**: Root Case #4480 で顕在化した記録型要件行の deferred 実行単位不在、到達状態 REQ の自己実装宣言様式、REQ-021-031 と verification.optional の衝突、および traceability missing 既存債務と IR 採番機械化を一括で要件化・設計確定する。

## 構成 item と根拠一覧

| 元 item | 優先度 | クラスタ | 根拠 / 対象箇所 |
|---|---|---|---|
| `2026-12-21-case-close-4480-deferred-record-row-correspondence-no-execution-unit.md` | high | 到達状態REQ・トレーサビリティ運用 | `Root Case #4480, PR #4489` |
| `2026-12-21-case-close-4480-reach-state-req-self-implementation-declaration-no-precedent.md` | high | 到達状態REQ・トレーサビリティ運用 | `PR #4489 (1bd31ada0), REQ-133` |
| `2026-12-21-case-close-4480-req-021-031-new-row-vs-optional-verification-undefined.md` | high | 到達状態REQ・トレーサビリティ運用 | `docs/requirements/REQ-021.md, traceability/policy.yaml, PR #4489` |
| `2026-12-04-traceability-check-missing-46-82-baseline-debt.md` | medium | traceabilityのmissing既存債務 | `traceability/policy.yaml` |
| `2026-12-21-case-close-4482-ir-identifier-numbering-not-mechanized.md` | medium | 検証エンジン・規則整備 | `PR #4487 (9063de55a), PR #4488 (bfcdc0fe7), docs/designs/foundations/numbering-policy.md` |

## 各 item の詳細（元ファイル原文）

### 2026-12-21-case-close-4480-deferred-record-row-correspondence-no-execution-unit.md

- **判定理由**: 記録型要件行の対応作成を deferred した場合に実行単位が不在となり QG-4 で停止して Definition 再合意に至る構造的欠陥がある。

# 定義PR が記録型の要件行の対応作成を case-run / case-close へ deferred する場合に、対応を作成する実行単位が存在しないことがある

- **課題**: 定義PR が、リポジトリのファイル変更を伴わない到達状態の要件行（記録型の要件行）について、implementation と verification の対応の作成を case-run / case-close へ deferred する場合、対応を作成する実行単位（子 Issue）が存在しないことがある。QG-2 の観点 9（対応先のない義務）は通過したが、実質は対応先のない義務だった。その結果、verify-only closure の子 Issue の case-close が QG-4 でトレーサビリティ check の missing-implementation / missing-verification を検出して停止し、Definition の再合意（req-define から case-revise、case-ready）まで戻る事態になった
- **期待する処分**: 実行構成の確定時（case-open の子 Issue 分割）または QG-2 で、deferred された対応の作成先を実行単位へ割り当てる規約を定める方針判断。割り当て先がない場合に QG-2 を不合格とする観点の追加
- **出典**: case-close capture（Root Case #4480 の case-close〔Epic クローズ〕、実行記録コメント 7881230224 の Capture 候補〔case-close Wave 2 初回の記録〕）
- **実証根拠**: 実行記録コメント 7881230224 の当該記録（識別子 865daa29bb88 時点の本文の 276 行目）。子 Issue #4484 と #4485 の停止記録コメント 7899403548 と 7899419310（再開条件は main の HEAD で当該行のトレーサビリティ check が終了コード 0）。解消は要件ドラフト `req-draft-req-133-traceability-declarations.md`（commit `7ff4f32419007ebbc78a778dfdfbd45a49e36d9d`）の再合意と設計修正PR #4489（取込 commit `1bd31ada0ebdebf0f4b5861f530ee34bfe8b8780`）による

### 2026-12-21-case-close-4480-reach-state-req-self-implementation-declaration-no-precedent.md

- **判定理由**: ファイル変更を伴わない到達状態 REQ について要件文書自身へ ADF-COVERS(implementation) を置く運用の可否・様式が未規定。

# 到達状態の REQ の要件行を要件文書自身で実装宣言する運用に前例がない

- **課題**: リポジトリのファイル変更を伴わない到達状態を表す要件行（この Case では REQ-133 の 8 行）について、要件文書自身に ADF-COVERS(implementation) の宣言行を置いて implementation 軸の対応を満たす運用には前例がない。宣言の対象・形式・配置位置（frontmatter 終了行の直後）と、Design の ADF-COVERS(design) との関係を定めた規定がない
- **期待する処分**: 到達状態 REQ の実装宣言の運用（要件文書自身で宣言することの可否、宣言行の様式と配置、design 軸の宣言との重複の扱い）を正規文書に明記するか、別の対応方法を定めるかの方針判断
- **出典**: case-close capture（Root Case #4480 の case-close〔Epic クローズ〕、case-ready 再入の工程記録コメント 7904601246 の Capture 候補 6〔要件ドラフトの AG-006 が明示〕）
- **実証根拠**: コメント 7904601246 の 42 行目。この Case では REQ-133.md の frontmatter 終了行の次へ宣言行 1 行（REQ-133-003、REQ-133-007、REQ-133-008）を置き（設計修正PR #4489、取込 commit `1bd31ada0ebdebf0f4b5861f530ee34bfe8b8780`）、agentdev-traceability の check は 3 行で基準の pass 10 / fail 2（missing-implementation 3 件、missing-verification 3 件）から pass 12 / fail 0 へ変わった（同 PR 本文の検証結果）

### 2026-12-21-case-close-4480-req-021-031-new-row-vs-optional-verification-undefined.md

- **判定理由**: REQ-021-031 の新規行 optional 化禁止規定と verification.optional 登録の許容条件・関係が正規文書で未定義のまま衝突している。

# REQ-021-031 の新規行句（現行規約下の新規行の欠落は解消義務とし optional 化しない）と、verification 軸の任意登録（verification.optional）の関係を正規文書が定めていない

- **課題**: REQ-021-031 は、corpus completeness の欠落行の処置方針として、旧要件行は policy の optional 側へ区分明示し、現行規約下の新規行の欠落は解消義務として区別して optional 化しないことを求める。一方、traceability/policy.yaml の verification 軸には任意登録（verification.optional）があり、新規行を任意登録するときの根拠（implementation 宣言によって対応が作成済みであることの確認など）と手順を正規文書は定めていない。新規行を verification.optional へ登録することが REQ-021-031 の新規行句に反するのか、implementation 宣言で対応を作成済みの行の verification 軸だけを任意にする別の扱いなのかが定まらない
- **期待する処分**: verification 軸の任意登録が REQ-021-031 の新規行句とどう関係するか（任意登録を認める条件、必要な根拠の記載、猶予の解除時期と手順）を正規文書（REQ-021、REQ-133、traceability の Design）に明記する方針判断
- **出典**: case-close capture（Root Case #4480 の case-close〔Epic クローズ〕、case-ready 再入の工程記録コメント 7904601246 の Capture 候補 5〔要件ドラフトの CR-002 が明示〕）
- **実証根拠**: コメント 7904601246 の 41 行目。`docs/requirements/REQ-021.md` の REQ-021-031（40 行目）の「現行規約下の新規行の欠落は解消義務として区別して optional 化しないこと」。この Case では、定義PR #4481 で新設した到達状態の行 REQ-133-003・007・008 を、設計修正PR #4489（取込 commit `1bd31ada0ebdebf0f4b5861f530ee34bfe8b8780`）で policy.yaml の verification.optional へ登録し（処置は任意維持、根拠をブロックコメントに記載）、要件文書には REQ-116 型の ADF-COVERS(implementation) の宣言行を置いた。再合意の由来は、利用者が判断を委ねた 2 点（要件ドラフトの AG-006）を Design と前例に照らして req-define の実行側が判断したものである（同 PR 本文）

### 2026-12-04-traceability-check-missing-46-82-baseline-debt.md

- **判定理由**: traceability checkのmissing既存債務が恒常的に残存しており、policy.yamlの行ごと再評価と解消方針の策定が必要なため採用する。

# traceability check の全量実行が missing-implementation 46 件・missing-verification 82 件を報告する既存債務が残存する

- **課題**: traceability check の全量実行が missing-implementation 48 件・missing-verification 84 件を報告する現行状態 (base 4be55a293 と完全同値・REQ-110 系を含む多数の行) は恒久的な対応欠落として残存している。Epic #4351 の完了条件には traceability check 全量合格は含まれないが、inventory・policy.yaml の行ごと再評価での整理余地がある可能性がある。全 PR merge 後の統合状態では 46/82 に減少 (base 48/84 → 46/82・−2/−2・減少方向)
- **期待する処分**: inventory・policy.yaml の行ごと再評価で、missing 宣言の正否 (実装・検証の実欠落か、宣言の陳腐化か) を整理し、解消または検証対応任意への移行を正規経路で進める
- **出典**: PR #4363 の本文「Findings / Capture候補 / intake」第 1 項 (https://github.com/yogata/agent-dev-flow/pull/4363)
- **実証根拠**: 統合検証 integration.md C1・集計 (exit 2・pass 10 / fail 2・missing-implementation 46・missing-verification 82・invalid-artifact-paths 0・Epic 要件行 9 ID 0 件)。merge 後 origin/main tree = 59da55c554c67e1c976faa4ac232685949a26cbc で実施
- **関連**: Epic #4351、REQ-110-033 (本 Epic で処置済み・REQ-110 系の残存行は別件)

### 2026-12-21-case-close-4482-ir-identifier-numbering-not-mechanized.md

- **判定理由**: IR 識別子の採番が機械化されず廃止番号の再利用検出もないため、PR #4487 の再利用・PR #4488 の改番手戻りが発生した。

# IR 識別子の採番が機械化されておらず、廃止済み識別子の再利用を検出する検査がない

- **課題**: 採番管理 Design（docs/designs/foundations/numbering-policy.md）は IR の識別子にも「採番対象集合（現行実定義の番号と到達可能な Git 履歴の使用済み番号の和集合）の最大番号 + 1」（L45）と「廃止した識別子は再利用しない」（L54）を適用する。しかし決定的採番スクリプトは REQ・Decision・複合 ID の分しかなく（L47）、IR の採番は実行者の判断に委ねられている。全量整合性検査にも廃止済み識別子の再利用を検出する規則がない。PR #4487 が廃止済みの `IR-072`〜`IR-074` を新規ルールへ再利用したことを、case-run の検証も case-close の QG-4（マージ前）も全量整合性検査（OK 24 / 違反 0）も検出せず、squash merge 後に判明した
- **期待する処分**: IR の採番の機械化（決定的採番スクリプトの対象への IR の追加、または新規 IR 登録時に使用済み番号を確認する手順の Design への記載）と、再利用検出の要否の判断。検査の新設は新規 hard control であるため DEC-001 決定4 の 7 条件の立証を要する
- **出典**: case-close capture（Root Case #4480 Wave-1 #4482 の case-close、Issue #4482 の停止記録コメント）
- **実証根拠**: main の取り込み commit `9063de55a0cafdd37a27cfc611e51e839f0bb7bc`（2026-12-21）に含まれる `docs/designs/integrity/rules/IR-072-markdown-bracket-quote-pairing.md`、`IR-073-distributed-markdown-path-reference.md`、`IR-074-named-reference-resolution.md` と `src/common/skills/repo-agentdev-integrity/rules/ir-072.ts`〜`ir-074.ts`。旧 `IR-072`（req-updated-freshness）、`IR-073`（untracked-residue）、`IR-074`（ir-rule-classification-traceability）は commit `abe27dd60`（2026-11-18）で削除済み、`IR-075`（ir-file-size）は commit `54de97b0d`（2026-12-04）で廃止済み。`git log --all` のルールファイル名の追加履歴に現れた最大番号は 075。全量整合性検査は取り込み後の main で OK 24 / 違反 0（rulesRun 23）。DEC-065 L22〜L23 と REQ-117-004 の検証方法は旧識別子を指したままで、同じ識別子が別の有効なルールを指す状態にある。関連: 採番管理 Design、docs/designs/integrity/integrity-rule-catalog.md L43、REQ-110-024
- **経過（2026-12-21 の case-close 再開時に追記）**: 是正の方法は契約に定めがないため監督の判断事項となり、利用者から委任を受けた監督が代理で回答した（取り込み commit を revert せず main への修正 PR で改番する）。修正 PR #4488 が採番対象集合（現行実定義と履歴の使用済み番号の和集合）の最大 075 の次から IR-076・IR-077・IR-078 を採番した。識別子の再利用は修正 PR の取り込みで解消される。採番の非機械化と再利用を検出する検査の不在という課題は変わらず残る
