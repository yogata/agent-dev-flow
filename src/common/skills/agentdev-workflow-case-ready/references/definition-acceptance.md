# Definition 受入と canonical 再取得（STEP-1 / STEP-2）

## STEP-1: 設計PR受入

### 前提の確認と設計PRなし分岐

- Root Case を読み込み、Definition Package の構成（要件行、Decision、Design、Issue 構成案、受入条件一式）を確認する。Case 単位で高々1件の設計PRと、case-revise 由来の設計修正PRの有無を確認する（`agentdev_gh` の pr_read / issue_read 経由）
- canonical Definition との差分が空の Case では、PR を作成せず現行 main の状態を canonical Definition として採用し STEP-2 へ進む

### 3 検査の実行詳細（設計PRあり）

1. **忠実性確認**: req-define での最新合意内容（req_draft の合意済み内容〔agreed_items、operation_units、realization_actions、受入条件〕。case-revise 由来の再合意があれば反映後の内容を照合基準とする）と設計PRの変更内容を突合する。判断方法は閉じた意味評価（事実・判断基準・結果空間〔忠実/非忠実〕を評価前に限定）とし、人間に留保された判断を新規に確定しない
2. **整合性検査**: REQ / Decision / Design の相互整合と frontmatter 整合を確認する。決定的検証は `agentdev-artifact-validation` の公開検証契約へ委譲する
3. **品質検査**: 設計PRの CI 検査結果を `agentdev_gh` の pr_read で確認する。失敗がある場合は設計PRを統合せず、検査なし（一覧は空、集約は none）は失敗として扱わない。あわせてリポジトリの品質検査結果を確認する。merge 直前には、branch HEAD（origin/main 取り込み済み）の状態で変更を伴う docs ファイル群の frontmatter `updated` を再実測し、設計PR 差分と一致することを確認してから merge する。再実測を省略した merge を行わず、未 commit 変更が残る working tree での代替実測も行わない。再実測対象範囲の特定手順は `agentdev-workflow-case-open` references `definition-pr-and-idempotency.md`「frontmatter updated 再実測の対象範囲の特定」節に従う

### 必須受け入れ義務の照合と merge 抑止（忠実性確認の必須要素）

必須受け入れ義務の投影状態を 3 分類で検証する: **欠落**（合意済みの必須受け入れ義務が設計PRの変更内容へ投影されていない）、**縮小**（義務の評価範囲、対象範囲、禁止事項が合意内容より狭められている）、**反転**（義務の要求方向が合意内容と逆に投影されている）。いずれかを検出した場合は設計PRを merge しない（warning 化して merge を継続する経路は存在しない）。停止理由には検出分類、該当する受け入れ義務、設計PR内の該当箇所を記録する。復帰経路: 投影側の誤りは Definition 側の修正を、合意自体の変更は req-define での再合意（既存 Case への反映は case-revise → case-ready）を行った後、case-ready を再実行する（既存 PR を再利用する）。

意味レビューの確認観点（忠実性は意味評価として扱い、機械検査の検出条件は追加しない）:

- **原文語彙の保持**: 投影が元の義務の原文語彙（識別子、対象、禁止事項の語）を保持していることを確認する
- **子 Issue 単独での検証義務確定**: 完了条件が draft や RU を参照しなくても、子 Issue 単独で検証義務（件数内訳を含む）を確定できることを確認する

### acceptance_gates 前置確認（merge 前の受入検査）

workflow extension（`.agentdev/extensions/skills/*.yaml`）に acceptance_gates が宣言されている場合、merge 判定の前に当該 acceptance_gates の内容を確認する。確認を経ない merge を行わず、merge 後の確認で代替しない。欠落・不備検出時は設計PRを merge せず CI 失敗時と同一の経路（既存 PR を保持したまま停止、修復後の case-ready 再実行）へ進む（warning 化して merge を継続する経路は存在しない）。coverage 確認の対象は新規要件行のみではなく既存要件行を含み、既存要件の検証行の退行（既存テスト・検証手段の喪失・除外）を新規行の検証だけで合格とせず、merge 抑止と同一に扱う。

### merge 前の isDraft 確認（STEP-1 の正規経路）

merge 実行前に、`agentdev_gh` の pr_read で対象 PR の isDraft を確認する。isDraft: false を確認した場合のみ pr_merge へ進む。isDraft: true は blocked で停止し、停止理由には「GitHub Draft PR が正規 lifecycle 外であり merge 不可」であることを識別可能な情報（対象 PR 番号を含む）を記録する。停止理由の報告後、ユーザー判断を求めて停止する。

### HITL 停止条件と CI 失敗時

- 人間に留保された判断の新規確定または安全境界の操作承認が必要になった場合は、SKILL.md の「安全境界と HITL 承認境界」節に従い停止する（引き上げ条件と非該当規定は同節のとおり）
- 設計PRの CI / 品質検査失敗時は、SKILL.md CI 失敗分岐どおり停止し、停止理由と既存 PR 番号を報告して、修復後に case-ready を再実行する（既存 PR を再利用する）

### 冪等（STEP-1）

merge 済み PR への再 merge 要求、2件目の設計PR作成を行わない（merge 済み設計PRの再利用と巻き戻し禁止は SKILL.md の冪等分岐・再開プロトコルのとおり）。

## STEP-2: canonical 再取得

実変更なし継続後も canonical Definition を再取得し、以降の STEP の処理基準とする。再取得対象: merge 済み main の REQ / Decision / Design、Root Case、Epic 構造の確定状態。取得した canonical Definition と req_draft の差分を以降の投影（STEP-4）の入力として扱う。req_draft が取得不能な場合も canonical Definition だけで継続できる（req_draft は補助入力）。

### traceability check の機械実行と case-open 差し戻し

canonical 再取得時に、`agentdev-traceability` の check を対象 Case の要件行について機械実行する。

- **機械実行**: 対象は canonical Definition である。手動判断（記録を伴わない裁量判断）で代替しない。traceability 能力の不在、実行失敗、空結果時は README 索引、正規成果物の直接読取等の代替手段で継続する（fail-open）。問い合わせ結果は候補提供であり最終判断としない
- **missing-design / policy 不正検出時の差し戻し**: missing-design（Design 対応 0 件の要件行）または verification policy の不正を検出した場合は case-open へ差し戻す。差し戻し時は ready へ遷移せず停止し、検出された該当行一覧と停止理由を報告する。case-open 側は Definition Package 生成時のトレーサビリティポリシー追随確認の漏れ解消を Definition 経由で行う
- **トレーサビリティ完全性ゲート所有の維持（二重定義なし）**: トレーサビリティ完全性ゲート（STEP-6）は引き続き case-ready が所有する。STEP-2 の本検査は canonical 再取得時点での確認であり、完全性ゲートを二重定義しない。required 行の verification 対応欠落（missing-verification）は ready 拒否条件に含めない
