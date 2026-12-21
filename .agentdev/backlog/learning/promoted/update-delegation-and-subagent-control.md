# 委譲プロンプト・予算管理・中断再開・子セッション制御手順の更新

## 背景

サブエージェント委譲において、tool-call 上限到達、`timed-out` 誤再実行、完了済み再開不可、並列 HEAD 失効、`background_output` 切り捨てが多発した。

## 問題

委譲前のテストパス実在確認、tool-call 予算と中間 commit 指示、ファイル書き出し成果物（`verdicts.json`）直読、利用上限・無活動停止時の状態確認と証跡再利用、`QG-2` 検索範囲限定が体系化されていない。

## 望ましい変更

`case-auto` / `case-run` / `case-close` の委譲契約とテンプレートを更新する。

## 対象範囲

### 対象

- `src/common/skills/agentdev-workflow-case-auto/`、`agentdev-workflow-case-run/`、`agentdev-quality-gates/`

### 対象外

- 既存の決定済み恒久契約（REQ/Decision/Design）の根幹を変更する仕様改定（別途 HITL 項目で扱う）

## 反映先候補

learning-promote は実現先を確定しない。以下は req-define の変更影響分析・実現方法決定に参照される情報候補であり、req-define が最終的に選択、修正できる。

| 種別 | パス | 変更内容 |
|---|---|---|
| 配布skill | `src/common/skills/agentdev-workflow-case-run/references/delegation-and-result.md` | 予算・中間 commit・`verdicts.json` 直読・パス実在確認を更新 |
| 配布skill | `src/common/skills/agentdev-workflow-case-auto/` | 待機規則・無活動確認・並行 HEAD 失効対策を更新 |

## 既存対策確認

- **確認結果**: 既存対策あり
- **該当ファイル**: `src/common/skills/agentdev-workflow-case-auto/`、`agentdev-workflow-case-run/`、`agentdev-quality-gates/`
- **ギャップ分類**: guardrail insufficiency / fix gap / application miss
- **ギャップ詳細**: 委譲前のテストパス実在確認、tool-call 予算と中間 commit 指示、ファイル書き出し成果物（`verdicts.json`）直読、利用上限・無活動停止時の状態確認と証跡再利用、`QG-2` 検索範囲限定が体系化されていない。

## 制約

- Anti-Bloat Gate に従い、単なる注意書きの追加のみではなく機械検査・手順の構造化・知識文書への整理を優先する。
- 配布領域（`src/` 配下）へ REQ-ID や `docs/` 相対パスを混入させない（配布物ゼロ汚染）。

## 受け入れ条件

- [ ] 統合された 16件の知見・ギャップが該当ドキュメント／手順／知識文書へ反映されていること
- [ ] 既存対策との重複や矛盾が生じていないこと
- [ ] 整合性検査および関連テストが通過すること

## 元learning item / 根拠

- **要約**: 委譲プロンプト・予算管理・中断再開・子セッション制御手順の更新（統合件数: 16件）
- **根拠**:
- `2026-11-24-category-model-delegate-large-tool-call-reset.md`: 大型本文の単一 tool 呼出しによる接続リセット・失敗が複数波で再現しており、委譲・Issue/PR 本文の分割上限のガードレール整備が必要である。
- `2026-11-25-delegate-command-prelaunch-zero-target-check.md`: 手順書のパス転記による 0 件テスト実行が複数案件で再発しており、委譲前のコマンド実在・非 0 件確認を委譲手順に組み込む必要がある。
- `2026-11-30-completed-session-not-resumable.md`: 完了済み子セッションは task_id で再開できないため、case-close 等の再検証では自己完結した委譲書で新規セッションを起動する手順への補記が必要である。
- `2026-11-30-delegation-bun-test-path-existence-check.md`: 配布物外に試験実体があるスキルの委譲書で 0 件テスト指定が再発しており、委譲前のパス実在確認と 0 件実行の非合格扱い明記が必要である。
- `2026-11-30-delegation-vs-canonical-design-convergence.md`: 委譲書が正典 Design の配置契約と矛盾する手段を指示しないよう、委譲書作成時に配布対象の依存解決可能性と正典 Design を確認する手順が必要である。
- `2026-11-30-subagent-timeout-recover-via-session-read.md`: harnessのtimed-out報告後にsession_readで実完了を確認せず即retryすると重複実行になるため、子管理手順への確認前置が必要である。
- `2026-11-30-supervisor-decision-waiting-rule.md`: 利用者判断待ちではturnを終了して要求し、turn内待機は子完了待ちのみに限定する規則をcase-autoの停止理由分類へ明文化する必要がある。
- `2026-12-01-mech-input-verdicts-structured-grounds.md`: make-mech-input.tsへ独立検証の文章grounds版verdicts.jsonを誤って渡す事故を防ぐため、機械工程入力生成手順の明文化が必要である。
- `2026-12-01-read-verdicts-json-and-report-not-final-output.md`: 子の最終応答は長大で切り捨てられるため、委譲書への成果物ファイル書き出し指示と親側のverdicts.json・レポート直接読取の徹底が必要である。
- `2026-12-01-resume-from-usage-limit-reuse-evidence-not-rerun.md`: 利用上限等による子の中断再開時に全件やり直しを防ぐため、HEAD一致や終了コード等による退避証跡の有効性検証と残作業のみ委譲する手順が必要である。
- `2026-12-02-delegation-tool-call-ceiling-budget.md`: 1委譲に複数工程を詰め込むとper-sessionのtool-call上限(150)に達して未commitで中断するため、委譲プロンプトへの予算明示と中間commit指示が必要である。
- `2026-12-02-glm-quota-idle-timeout-child-stop-unnotified.md`: GLM quotaの30分無活動タイムアウト時は子側が終端報告を残せず親が待ち続けるため、監視工程に無活動時間超過時の子状態直接確認手順が必要である。
- `2026-12-03-scope-vs-acceptance-conflict-resolved-by-blocked-and-parent-decision.md`: Issue 本文の「主な変更対象」が変更可能ファイルの閉集合でないことをテンプレート等に明記し、矛盾時の blocked 停止手順を補完する必要があるため既存対策の更新とした。
- `2026-12-06-delegation-prompt-dropped-contract-stop-condition-rebase-deviation.md`: case-auto の委譲プロンプト生成時に契約上の HITL 停止条件と照合し結果指示で上書きしない既存規律の適用徹底が必要なため。
- `2026-12-14-pr-creation-delegation-resume-from-section-wise-evidence-markers.md`: case-run の委譲異常終了後の PR 代行作成手順に節単位で「未提供」「未確認」を明示して再実行着手点を特定可能にする規約を追加すべきため。
- `2026-12-15-parallel-delegation-head-staleness-recheck-before-commit.md`: case-run の並行委譲手順・プロンプト様式に HEAD 記載は参考値である旨と commit 前の git log/status 再確認・path 限定 commit を明記すべきため。
- **再発条件**: 対象作業（worktree 整備、sidecar 更新、長文投稿、QG-4 検証、委譲制御等）を実施する際
- **横展開可能性**: AgentDevFlow 開発全般および配布先プロジェクトでの運用で広く再発し得る

## 推奨Issue分類

- **分類**: fix
- **推奨ラベル**: enhancement, documentation
- **関連Issue**: なし
