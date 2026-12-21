# 整合性検査エンジン・IR-016/IR-068・policy.yaml・pre-push 宣言不整合の是正

## 統合概要

- **統合件数**: 9件（自律確定による採用・統合）
- **要約**: 整合性検査エンジン（context.ts の SKIP_DIR_PREFIXES 末尾スラッシュ、ir-016.ts の SKIP_DIR_NAMES 未適用）のバグ、pre-push の削除済み REQ 宣言、policy.yaml のコメント不整合、IR-068/IR-076 関連不備をまとめて解消する。

## 構成 item と根拠一覧

| 元 item | 優先度 | クラスタ | 根拠 / 対象箇所 |
|---|---|---|---|
| `2026-11-24-integrity-scan-includes-own-reports-dir.md` | high | 単独: 整合性検査自己レポート走査 | `src/common/skills/repo-agentdev-integrity/engine/context.ts:13,99` |
| `2026-11-30-ir-068-design-doc-stale-wording.md` | low | IR-016/IR-068 copy投影検査整合 | `docs/designs/integrity/rules/IR-068-skill-projection-manifest.md:20` |
| `2026-12-01-policy-yaml-derived-source-comment-enum-mismatches.md` | low | トレーサビリティ宣言・欠落整備 | `traceability/policy.yaml` |
| `2026-12-02-ir068-affected-artifacts-stale-opencode-skills.md` | low | 旧配置参照・残渣整理 | `docs/designs/integrity/rules/IR-068-skill-projection-manifest.md` |
| `2026-12-03-ir016-skip-dir-names-not-applied-to-listfilesrecursive.md` | high | 単独: IR-016のSKIP_DIR_NAMES未適用バグ | `src/common/skills/repo-agentdev-integrity/rules/ir-016.ts` |
| `2026-12-12-policy-yaml-req-126-001-comment-orphaned-from-entry.md` | low | 単独: policy.yamlのREQ-126-001コメント位置不整合 | `traceability/policy.yaml:1318,1341` |
| `2026-12-13-issue-4449-pre-push-adf-covers-refs-deleted-req122-rows.md` | medium | Definition文書の旧参照・旧パス残存 | `scripts/git-hooks/pre-push:2` |
| `2026-12-21-case-close-4482-cli-utils-old-ir-074-mention-residual.md` | low | 文言・参照不整合是正 | `src/common/skills/repo-agentdev-integrity/lib/cli_utils.ts:403` |
| `2026-12-21-case-close-4482-tolerable-escaped-pipe-no-regression-fixture.md` | low | 検証エンジン・規則整備 | `src/common/skills/repo-agentdev-integrity/scripts/rules/rules.test.ts, IR-076` |

## 各 item の詳細（元ファイル原文抜粋）

### 2026-11-24-integrity-scan-includes-own-reports-dir.md

- **判定理由**: context.ts の SKIP_DIR_PREFIXES が末尾スラッシュ付きで定義されており shouldSkipDir の prefix 比較が機能しないバグが未修正のまま残存しているため。

# 全量整合性チェックが自分で書き出した .agentdev/integrity/reports/ を走査対象に含めている

- **課題**: 全量整合性チェック（`cli.ts` の full モード）は、前回の実行が書き出した `.agentdev/integrity/reports/` 配下のレポートを走査対象に含める。`.agentdev/README.md` は `integrity/reports/` を「非永続・git管理対象外」としており、`.opencode/skills/repo-agentdev-integrity/engine/context.ts` の `SKIP_DIR_PREFIXES` も `.agentdev/integrity/` を除外の意図として掲げているが、除外が機能していない
- **期待する処分**: `shouldSkipDir` の prefix 比較を修正し、`.agentdev/integrity/` 配下を走査対象から外す判断
- **出典**: Issue #4218 の case-close。Issue #4218 の対応記録コメント（commentId 7121768655）の残課題。PR #4219 本文の「走査ファイル数は事前実行で 751 件、push 時に 752 件だった。差の 1 件の由来は確認していない」の由来
- **実証根拠**: main root（`c294f965d28fe56f8660123d818713fe08c43122`、2026-11-24 11:01 JST）で `bun .opencode/skills/repo-agentdev-integrity/scripts/cli.ts --root <main root>` を実行すると「走査ファイル: 1687 件」。統合前の再現木（751 件）との差分 936 件はすべて `.agentdev/integrity/reports/` 配下である。成因は `context.ts` の `collectDir`（124〜130 行目）が `shouldSkipDir(relDir, entry.name)` に親ディレクトリの `relDir` を渡しているため、`reports` ディレクトリの判定では `relDir` が `.agentdev/integrity` となり、末尾に `/` の付いた `SKIP_DIR_PREFIXES`（13 行目）と比較に一致しないことである
- **関連 learning**: `.agentdev/learning/inbox/2026-11-24-scan-count-diff-relative-path-set.md`

### 2026-11-30-ir-068-design-doc-stale-wording.md

- **判定理由**: IR-068 Design 文書の本文は更新されたが 20 行目 affected_artifacts に旧 .opencode/skills/* 記述が一部残存しているため。

# IR-068 Design 文書 (accepted) の description と検査要件 2 が旧配置 (.opencode/skills 突合) の文言のまま

- **課題**: docs/designs/integrity/rules/IR-068-skill-projection-manifest.md (status accepted) の description (16 行「.opencode/skills 投影スキル集合の突合」) と検査要件 2 (35 行「src の全スキルが .opencode/skills 投影に存在する」) が旧配置の文言のまま。checker rules/ir-068.ts は入口投影 .agents/skills 突合へ変更済み (PR #4286) で、実装は multi-host-canonical-model Design と整合して正しく動作しているが、Design 文書の文言が実装に追随していない
- **期待する処分**: IR-068 Design 文書の文言を現行実装 (.agents/skills 突合 + 非 repo-* エントリ不在環境での skip) に一致させる更新 (phase-artifacts-update 等の正規経路)
- **出典**: qg4-4253/00-verification-report.md §4 (所見 1)、Issue #4253 検証証拠コメント 7269035785 の所見 (1)、launch-log.txt 11:48:33
- **実証根拠**: qg4-4253/00 §4: Design 文書 16 行・35 行の文言と ir-068.ts 実装 (ENTRY_PROJECTION_SKILLS_REL の .agents/skills 突合、skip 条件) の突合。実装側は host root 実行で IR-068 OK を証拠化済み。計測 baseline: 2026-11-30、HEAD 7e8b5b68a / e06f2bd5f
- **関連**: 2026-11-30-ir-068-launch-path-difference.md (IR-068 の起動経路差異の intake)

### 2026-12-01-policy-yaml-derived-source-comment-enum-mismatches.md

- **判定理由**: policy.yaml 内の導出元試験コメントと実際の導出元試験に軽微な列挙差・パス表記誤りがあるため実測に合わせて修正する。

# policy.yaml の 36 行の導出元コメントの列挙差 3 件 (REQ-012-053・REQ-012-055 は過少、REQ-012-061 は過剰列挙) と REQ-047(010) の配置表記の不正確さ

- **課題**: Issue #4264 で policy.yaml 検証軸任意登録に追加した 36 行の導出元試験のコメントに列挙差がある。(1) REQ-012-053: 実測に req-id-roundtrip.test.ts が含まれるが記載なし。(2) REQ-012-055: 実測に stage_gate_verification_classification.test.ts が含まれるが記載なし。(3) REQ-012-061: traceability_policy_content.test.ts を記載しているが実測の導出元に含まれない (過剰列挙)。さらに REQ-047(010) のコメントの配置表記が不正確 (minimal_yaml_drift.test.ts は scripts/tests/ 配下)。いずれも導出元試験は実在し「範囲外に宣言できる検証手段が実在しない」という根拠の成立には影響しない
- **期待する処分**: policy.yaml の当該 3 行のコメントを HEAD 実測に揃える軽微な修正と、REQ-047(010) の配置表記の修正
- **出典**: Issue #4264 完了記録コメント 7287634563 所見 (2)、qg4-4264/00-verification-report.md 節 3 c)・節 7 所見 2-3
- **実証根拠**: 独立検証が scanCorpus を bun で HEAD に再実行し derivedDeclarations 17 件を取得、23 行の突合で 20 行一致・列挙差 3 件。計測 baseline: 2026-12-01、Issue #4264 head 6938b476a (merge commit 5b1f4cc77)

### 2026-12-02-ir068-affected-artifacts-stale-opencode-skills.md

- **判定理由**: IR-068 Design の affected_artifacts に旧投影入口 .opencode/skills/* が現在も残存しており .agents/skills/* への更新が必要なため。

# IR-068 Design 文書の affected_artifacts (20 行) に .opencode/skills 配下の旧投影入口が残存する

- **課題**: docs/designs/integrity/rules/IR-068-skill-projection-manifest.md (status accepted) の affected_artifacts (20 行) が `[src/common/skills/*, .opencode/skills/*, src/common/skills/repo-agentdev-integrity/data/skill-projection-manifest.yaml, .opencode/skills/repo-agentdev-integrity/data/skill-projection-manifest.yaml]` のまま。同一文書の description (16 行)・detection_method (19 行)・検査項目 2 (35 行) は PR #4322 で現行実装 (.agents/skills 投影との突合) の文言に修正されたが、20 行の投影入口 `.opencode/skills/*` は RU-0337 の差分に含まれず旧配置のまま残っている (manifest の複製 `.opencode/skills/repo-agentdev-integrity/data/skill-projection-manifest.yaml` は索引自動生成の書込対象として現存する)
- **期待する処分**: IR-068 Design 文書の affected_artifacts の投影入口を現行実装 (.agents/skills/*) に一致させる更新を正規経路 (phase-artifacts-update 等の Design 更新、または新規 RU) で行う
- **出典**: 設計PR #4322 の差分精読 (case-open STEP-5)、マージ後 main a68e2cce5 の同文書 16・19・20・35 行
- **実証根拠**: main a68e2cce5 の IR-068-skill-projection-manifest.md 16 行 (description「.agents/skills 投影スキル集合の突合」)、19 行 (detection_method「src ↔ .agents/skills 投影」)、35 行 (検査項目 2「.agents/skills 投影に存在すること」) に対し、20 行は投影入口を `.opencode/skills/*` と記す。計測 baseline: 2026-12-02、HEAD a68e2cce5
- **関連**: 2026-11-30-ir-068-design-doc-stale-wording.md (16 行・35 行の文言不一致の intake。PR #4322 で解消)、Issue #4321、PR #4322

### 2026-12-03-ir016-skip-dir-names-not-applied-to-listfilesrecursive.md

- **判定理由**: rules/ir-016.tsのlistFilesRecursiveに依然SKIP_DIR_NAMESが適用されておらず、bun install後のnode_modulesを誤検出するため採用する。

# IR-016 が node_modules 等の git 無視済み環境物を違反として検出する（engine/context.ts の SKIP_DIR_NAMES が rules/ir-016.ts の listFilesRecursive に適用されていない）

- **課題**: 正規の `bun install` 後に `cli.ts` 全量・pre-push の IR-016 が node_modules 等 git 無視済み環境物を違反として検出する。根拠: `engine/context.ts` の `SKIP_DIR_NAMES` が `rules/ir-016.ts` の `listFilesRecursive` に適用されていない。修正対象は `src/common/skills/repo-agentdev-integrity/rules/ir-016.ts`（列挙への skip 適用）と `engine/context.ts`（定義の接続）の別要求切り出し
- **期待する処分**: IR-016 の列挙経路へ SKIP_DIR_NAMES（node_modules 等）を適用する修正の評価。 workaround（B-7: install → 検査 → 副産物除去 → 再検査）との関係整理
- **出典**: PR #4342 本文「Findings/ Capture候補」A-1、Issue #4273 完了記録コメント 7354599025
- **実証根拠**: 正規 bun install 後の cli.ts 全量・IR-016 が 1758 件の違反を検出（2026-12-03 実測）。計測 baseline: 2026-12-03、PR HEAD 90f204b0（merge 8f7ef6ec8）、`cli.ts` 全量を bun install 後に実行した場合。副産物除去後は 0 違反（同一環境の対照実測）
- **関連**: learning: 2026-11-29-verification-node-modules-ir016-reclaim-order.md（.agentdev/backlog/learning/inbox/、回収順序の学び）、intake: 2026-11-25-ir016-rule-vs-copy-projection-actual-mismatch.md（隣接領域）

### 2026-12-12-policy-yaml-req-126-001-comment-orphaned-from-entry.md

- **判定理由**: traceability/policy.yamlのREQ-126-001コメントとエントリの配置分離が依然未修正で残存しているため採用する。

# traceability/policy.yaml の REQ-126(001) コメントがエントリから分離して配置されている（コメントとエントリの対が崩れている）

- **課題**: `traceability/policy.yaml` で `# REQ-126(001): 任意維持 — 恒続的な検証手段の宣言なし（現行 corpus 実測）...` のコメントが、対応するエントリ `- REQ-126-001` から分離して置かれている。コメントの直後に REQ-125(002、004、009・015・024〜026) のブロック群が挟まれ、エントリ `- REQ-126-001` は `- REQ-125-026` の直後に現れる。ファイル冒頭の記録規約（「各 optional ブロックのコメントは REQ 単位の行範囲と処置と根拠を記録する。同一 REQ 内で根拠が変わる位置でブロックを分ける」）に照らすと、コメントとエントリの対が崩れた配置である。観測時点の行番号はコメント 1315 行目・エントリ 1328 行目（追記前の実測）。Case #4430 の Definition PR #4431 は REQ-125-026 ブロックの直後に REQ-125-027〜030 を追記したものであり、この不整合は本 Case の対象外のため修復していない。機械検査（traceability check の policy-invalid 等）では検出されない種類の整形不整合
- **期待する処分**: コメントを `- REQ-126-001` の直前へ移動する（ブロック分割に意図がある場合はその根拠の記録）かの判断
- **出典**: Case #4430（Root Case Issue #4430、Phase 4・RU-0345）case-open STEP-6 で観測。`traceability/policy.yaml` の REQ-125(026) ブロックを anchor に REQ-125-027〜030 の任意維持登録を追記した際に前後を実読して確認

### 2026-12-13-issue-4449-pre-push-adf-covers-refs-deleted-req122-rows.md

- **判定理由**: scripts/git-hooks/pre-push:2のADF-COVERSが削除済みREQ-122-009/015を参照したまま残存しているため採用する。

# pre-push の ADF-COVERS 宣言が削除済み REQ-122 の要件行を指している

- **課題**: `scripts/git-hooks/pre-push` の先頭の ADF-COVERS 宣言が、削除済みの REQ-122 の要件行（REQ-122-009・REQ-122-015）を指している。拡張子のないスクリプトはトレーサビリティ検査の走査対象外のため、検査では検出されない。pre-push は foundations 領域外の変更起因でなく、Issue #4449（docs/designs/foundations 対象）の変更範囲外である
- **期待する処分**: Epic #4447（ REQ-128・4 領域のスリム化）の所有で review する。要件行の参照先を実在する行へ付け替えるか、宣言から当該行を除く。走査対象外の配置（拡張子なしスクリプト）の扱いも合わせて判断する

### 2026-12-21-case-close-4482-cli-utils-old-ir-074-mention-residual.md

- **判定理由**: cli_utils.ts:403 とその投影に廃止済み旧 IR-074 への言及コメントが残り、改番後の識別子体系と誤読され得る。

# 検査コアのコメントに廃止済みの旧 IR-074 への言及が残り、改番後の識別子と誤読され得る

- **課題**: `src/common/skills/repo-agentdev-integrity/lib/cli_utils.ts` L403 のコメント「rules/IR-NNN-*.md の rule_id と一致していなければならない（IR-074 機械検査対象）」は、廃止済みの旧 IR-074（ir-rule-classification-traceability。commit `abe27dd60` で削除）を指す。修正 PR #4488 の改番（IR-072〜074 から IR-076〜078）の後は現行の IR-074 は存在せず、読者は新設 3 ルールのいずれかを指すものと誤読し得る。copy 投影（`.opencode/skills/repo-agentdev-integrity/lib/cli_utils.ts`）の同一行にも残る（PR #4488 本文による）。Issue #4482 の対象外（KEEP）のため本 Case では変更していない
- **期待する処分**: コメントの参照を現行の仕組みへ合わせて修正する（ルール文書の rule_id と rules/*.ts の対応を検証する現行の検査名、または識別子による言及をやめた文言）。`src/common/` 配下の配布物であるため PR 単位で変更する
- **出典**: case-close capture（Root Case #4480 Wave-1 #4482 の case-close、PR #4488 本文の Findings / Capture候補）
- **実証根拠**: main `da0645172b21ca19b230ef22251bc3bc1a7fa4c7` の `src/common/skills/repo-agentdev-integrity/lib/cli_utils.ts` L403。旧 IR-074 の削除は commit `abe27dd60`、改番は取り込み commit `bfcdc0fe7486c9e532af39e364780cb268d2bd1e`（PR #4488）。main の旧識別子 IR-072〜074 の言及は、PR #4488 本文の KEEP 11 行と `.agentdev/backlog/` 配下の capture 3 行の計 14 行（capture の追記で増える）。関連: intake 2026-12-21-case-close-4482-ir-identifier-numbering-not-mechanized

### 2026-12-21-case-close-4482-tolerable-escaped-pipe-no-regression-fixture.md

- **判定理由**: IR-076 の許容例（表セル内エスケープ付きパイプを含む括弧）の回帰テスト fixture が rules.test.ts に未登録である。

# IR-076 の許容例「表セル内のエスケープ付きパイプを含む括弧」に回帰テストの fixture がない

- **課題**: 新規ルール IR-076（markdown-bracket-quote-pairing）は配布対象 Markdown の本文と表セルの括弧の対応を検査する。実装（`rules/distribution-md-core.ts` の表セル解析）は表セル内のエスケープ付きパイプを含む括弧を誤検出しない。しかし `scripts/rules/rules.test.ts` にはこの許容例を固定する入力がなく（`\|` を含む入力と「エスケープ」の語がいずれもない）、表セルの検査は L720「境界系: 表セルと見出しを独立単位で検査する」のみである。実装が変わって誤検出が再発しても検出する回帰テストがない
- **期待する処分**: 許容例（全角と ASCII の各 1 件）を rules.test.ts の非検出の入力として追加する。新規検査クラスごとに許容例を含む回帰テストを求める REQ-010-068（REQ-010-088 が準拠）の充足であり、新規の検査クラスではない
- **出典**: case-close capture（Root Case #4480 Wave-1 #4482 の case-close、QG-4 での許容例の確認）
- **実証根拠**: QG-4 で PR #4488 の merge 直前 HEAD の実装へ許容例 7 件と違反の対照 3 件を直接入力し、すべて期待どおり（allOk true。証跡 `.agentdev/tmp/0352-case-close/v3-4482/p4482-tolerable-check.out.txt`、入力は同ディレクトリの `tolerable-check.ts`）。`src/common/skills/repo-agentdev-integrity/scripts/rules/rules.test.ts` に `\|` と「エスケープ」を含む記述はない（main `da0645172` で確認）。関連: REQ-010-068、REQ-010-088、REQ-133-001
