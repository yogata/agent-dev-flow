# ドキュメント統合・PR テンプレート・agentdev_gh 利用規約・req-define 手順の更新

## 背景

スキル統合時の旧案内残存・コードフェンス崩れ、`agentdev_gh` / `PR` 本文記述のズレ、`req-define` の新規規定追加時の整合確認漏れが観測された。

## 問題

分割 Markdown 統合時の境界チェック・相対リンク階層、PR テンプレートの `title` 省略・マージ順序非断定・数値指標明記、Codex 構造化引数渡し、`req-define` の既存規定両立確認・除去系 0件除外が不足している。

## 望ましい変更

`agentdev-authoring`、`agentdev-workflow-templates`、`agentdev-gh` README、`agentdev-workflow-req-define` の手順をそれぞれ補完する。

## 対象範囲

### 対象

- `agentdev-authoring`、`agentdev-workflow-templates`、`src/common/tools/agentdev-gh/`、`agentdev-workflow-req-define`

### 対象外

- 既存の決定済み恒久契約（REQ/Decision/Design）の根幹を変更する仕様改定（別途 HITL 項目で扱う）

## 反映先候補

learning-promote は実現先を確定しない。以下は req-define の変更影響分析・実現方法決定に参照される情報候補であり、req-define が最終的に選択、修正できる。

| 種別 | パス | 変更内容 |
|---|---|---|
| 配布skill | `src/common/skills/agentdev-authoring/` | 分割統合時の逐語移動・フェンス・旧語彙掃引・クロスパス規則を追記 |
| 配布tool/template | `src/common/tools/agentdev-gh/README.md` / `pr_desc.md` | `pr_update`/`pr_merge` 仕様・マージ順序非断定・数値指標明記を更新 |

## 既存対策確認

- **確認結果**: 既存対策あり
- **該当ファイル**: `agentdev-authoring`、`agentdev-workflow-templates`、`src/common/tools/agentdev-gh/`、`agentdev-workflow-req-define`
- **ギャップ分類**: fix gap / guardrail insufficiency / application miss
- **ギャップ詳細**: 分割 Markdown 統合時の境界チェック・相対リンク階層、PR テンプレートの `title` 省略・マージ順序非断定・数値指標明記、Codex 構造化引数渡し、`req-define` の既存規定両立確認・除去系 0件除外が不足している。

## 制約

- Anti-Bloat Gate に従い、単なる注意書きの追加のみではなく機械検査・手順の構造化・知識文書への整理を優先する。
- 配布領域（`src/` 配下）へ REQ-ID や `docs/` 相対パスを混入させない（配布物ゼロ汚染）。

## 受け入れ条件

- [ ] 統合された 27件の知見・ギャップが該当ドキュメント／手順／知識文書へ反映されていること
- [ ] 既存対策との重複や矛盾が生じていないこと
- [ ] 整合性検査および関連テストが通過すること

## 元learning item / 根拠

- **要約**: ドキュメント統合・PR テンプレート・agentdev_gh 利用規約・req-define 手順の更新（統合件数: 27件）
- **根拠**:
- `2026-11-29-bun-test-counts-on-stderr.md`: bun test の pass/fail 件数サマリーは stderr へ出力されるが close_mechanical_steps が stdout のみ保持するため、件数突合の証跡契約に不備がある。
- `2026-11-30-link-profile-json-absolute-path-required.md`: checker の link profile は --json 引数に絶対パスを要求するため、起動契約または実行手順へ絶対パス必須を明記・pin する必要がある。
- `2026-11-30-merge-tree-conflict-detection-before-rebase.md`: Level 1 rebase手順にgit merge-tree --write-treeによる事前競合検出が未記載であり、実行後の中断・復旧コストが発生するため手順更新が必要である。
- `2026-11-30-opencode-verification-cwd-and-launch-path-matter.md`: worktreeでのchecker実行は起動cwdと起動経路(src側 vs copy投影側)で走査集合が変わるため、検証記録テンプレートへの環境ラベル必須化が必要である。
- `2026-11-30-post-merge-verify-consolidation-and-step4-6.md`: 同一マシンでの連続merge時にfull suiteを最終HEADへ集約しつつ共有ファイル重複検査を都度実施する基準がcase-close手順に未明文化である。
- `2026-11-30-pr-update-title-param-overwrites.md`: agentdev_ghのpr_updateで本文のみ更新時にtitleを指定して上書きする事故を防ぐため、利用規約と委譲書へのtitle省略ルール明記が必要である。
- `2026-11-30-rebase-conflict-resolution-pin-existence-set-truth.md`: Level 2競合解消手順において、競合行の所在ではなくpinが検査する存在集合の正を基準に解消する手順の前置が不足している。
- `2026-11-30-rebase-push-force-with-lease-old-tip.md`: git-common-procedures.mdに--force-with-leaseの使用は記載済みだが、旧tipの記録と<branch>:<旧tip>形式の明示手順が未記載である。
- `2026-12-01-design-provision-addition-compat-check.md`: REQ行やDesign規定の追加時に同一対象を扱う既存規定との両立確認が抜けて内部緊張が生じるため、req-define整合確認手順の更新が必要である。
- `2026-12-01-github-body-trailing-newline-normalization-inconsistent.md`: GitHub側の末尾改行正規化は一貫せず1バイト差が生じ得るため、verify系スクリプトおよび確認手順に末尾改行差の許容規則を組み込む必要がある。
- `2026-12-01-pr-body-numeric-claims-vs-measured-evidence.md`: findings件数と該当行数の取り違えや集計範囲の解釈差を防ぐため、PR執筆手順での指標名明記と実測証跡との突合強化が必要である。
- `2026-12-01-sibling-pr-merge-order-report-conflict-free-only.md`: PR本文作成時点で上位が決定するマージ順序を確定表記すると実施順序と乖離するため、PRテンプレートと手順を競合有無の申告のみに改める必要がある。
- `2026-12-02-codex-plugin-structured-argument-integrity.md`: plugin_callの構造化引数を手で再入力して改行・空行を落とす事故を防ぐため、CodexのGitHub接続・仲介案内へ構造化引数の直接受け渡しを明記する必要がある。
- `2026-12-02-gh-write-guard-prose-false-positive.md`: 現存するagentdev-gh-write-guardがheredoc内の説明文にあるgh api文字列を誤検知するため、実行文と説明文を区別する検査精緻化が必要である。
- `2026-12-02-pr-merge-verification-incomplete-despite-merge.md`: agentdev_ghのpr_mergeがmerge成功時でも検証記録未充足ならverification-incompleteを返し失敗に見えるため、応答仕様・契約記述の区別明示が必要である。
- `2026-12-03-mech-runner-stdout-log-suppression-count-evidence-via-prior-full-run.md`: 機械工程 runner の出力仕様により bun test 件数サマリーが報告から欠落する点と、同一 HEAD 実測値での補完運用を case-close 手順に明記する必要があるため既存対策の更新とした。
- `2026-12-03-skill-md-split-verbatim-move-norm-preservation.md`: SKILL.md 分割時に要約編集で stop/gate 等の規範文が欠落するリスクを防ぐため、agentdev-authoring の分割手順へ逐語移動と規範保持監査の2段手順を明記する必要がある。
- `2026-12-03-src-full-test-requires-textlint-engine-build.md`: worktree-bun-test-environment.md および qg-4-final-acceptance.md の依存パッケージ対象集合に agentdev-textlint-guard の build:engine 前置が欠落しているため既存対策の更新とした。
- `2026-12-04-copy-projection-needs-filtered-mirror-excluding-tests.md`: src から .opencode への copy 投影同期時にテスト資産を除外する filter 付きミラーと追跡ファイル数突合を手順化する必要があるため既存対策の更新とした。
- `2026-12-04-design-create-frontmatter-missing.md`: req-define の Design create content 組立契約または case-open の前置作成手順に frontmatter 付与の明示が欠けているため既存対策の更新とした。
- `2026-12-08-bun-cwd-flag-silently-exits-0-with-usage-invalid-command.md`: bun --cwd 誤用による usage 出力 exit 0 の虚偽 pass を防ぐため bun-test-execution-form-drift-signals.md 等へ workdir 統一と usage 非出力確認を追加すべきため。
- `2026-12-09-skill-md-cross-skill-references-need-repo-root-explicit-path-not-relative.md`: SKILL.md から他スキル references への参照は repo-root 相対の明示パスを使う規則を IR-008 remediation と agentdev-authoring に明記すべきため。
- `2026-12-11-consolidated-section-obsolete-guidance-paragraph-residue-sweep.md`: ドキュメント統合時の残存掃引対象に廃止ファイル名だけでなく「旧案内文の段落」を含めるよう統合手順を更新すべきため。
- `2026-12-13-designs-references-to-root-area-need-three-level-relative-path.md`: docs/designs/.../references/ からのリンク階層ルール（../../../）とリンク検査時の resolved 先実確認を検査観点・参照基準へ追記すべきため。
- `2026-12-14-deleted-renamed-heading-search-scope-includes-src.md`: Design の見出し削除・改名時の残存検索範囲に docs/designs 外の src/ 配下テンプレート等を含めるよう確認手順を明確化すべきため。
- `2026-12-15-identifier-zero-hit-condition-must-exclude-definition-rows.md`: req-define の除去系要件展開ガイドに識別子 0 件合格条件から REQ 定義箇所を除外する明記を標準化するよう追記すべきため。
- `2026-12-15-implementation-wording-range-match-canonical-before-pinning.md`: case-run の実装着手前手順に Design・Issue 本文中の具体制約の出典を REQ 行原文と照合する確認項目を追加すべきため。
- **再発条件**: 対象作業（worktree 整備、sidecar 更新、長文投稿、QG-4 検証、委譲制御等）を実施する際
- **横展開可能性**: AgentDevFlow 開発全般および配布先プロジェクトでの運用で広く再発し得る

## 推奨Issue分類

- **分類**: fix
- **推奨ラベル**: enhancement, documentation
- **関連Issue**: なし
