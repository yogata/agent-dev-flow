# case-close 機械工程・証跡退避・targetRevision・squash merge 手順の更新

## 背景

`case-close` の機械工程および終了処理において `stderr` 非保存、`targetRevision` 不一致、`tmp` 退避パス切れ、残存生成物露出が頻発した。

## 問題

`close_mechanical_steps` の `stderr`/件数保持、GitHub 書込み順序と `branchGone` 前提、`host root` 未追跡混入回避、退避ラッパー引数順、`.agentdev/tmp/` パスの Capture 記載禁止が手順に不足している。

## 望ましい変更

`agentdev-workflow-case-close` の手順・スクリプトおよび退避運用を整理・更新する。

## 対象範囲

### 対象

- `src/common/skills/agentdev-workflow-case-close/`、`scripts/`

### 対象外

- 既存の決定済み恒久契約（REQ/Decision/Design）の根幹を変更する仕様改定（別途 HITL 項目で扱う）

## 反映先候補

learning-promote は実現先を確定しない。以下は req-define の変更影響分析・実現方法決定に参照される情報候補であり、req-define が最終的に選択、修正できる。

| 種別 | パス | 変更内容 |
|---|---|---|
| 配布skill | `src/common/skills/agentdev-workflow-case-close/SKILL.md` | 機械工程順序・cleanup・squash merge 6項目・Capture tmp 禁止を整理 |
| スクリプト | `src/common/skills/agentdev-workflow-case-close/scripts/src/close_mechanical_steps.ts` | gate `stderr`・件数保存の整合 |

## 既存対策確認

- **確認結果**: 既存対策あり
- **該当ファイル**: `src/common/skills/agentdev-workflow-case-close/`、`scripts/`
- **ギャップ分類**: fix gap / guardrail insufficiency / application miss
- **ギャップ詳細**: `close_mechanical_steps` の `stderr`/件数保持、GitHub 書込み順序と `branchGone` 前提、`host root` 未追跡混入回避、退避ラッパー引数順、`.agentdev/tmp/` パスの Capture 記載禁止が手順に不足している。

## 制約

- Anti-Bloat Gate に従い、単なる注意書きの追加のみではなく機械検査・手順の構造化・知識文書への整理を優先する。
- 配布領域（`src/` 配下）へ REQ-ID や `docs/` 相対パスを混入させない（配布物ゼロ汚染）。

## 受け入れ条件

- [ ] 統合された 28件の知見・ギャップが該当ドキュメント／手順／知識文書へ反映されていること
- [ ] 既存対策との重複や矛盾が生じていないこと
- [ ] 整合性検査および関連テストが通過すること

## 元learning item / 根拠

- **要約**: case-close 機械工程・証跡退避・targetRevision・squash merge 手順の更新（統合件数: 28件）
- **根拠**:
- `2026-11-24-case-issue-close-reason-null-by-design.md`: agentdev_gh の issue_read が Case Issue の closeReason を null で返す仕様が README や case-close 手順に未記載であり、誤調査を防ぐため補記が必要である。
- `2026-11-30-case-close-design-promotion-procedure.md`: case-close STEP-3 の draft Design 昇格は契約に含まれるが、変更箇所・PR ブランチへの commit 配置・機械工程再実行の手順分解が不足している。
- `2026-11-30-mech-gate-stderr-loss-manual-bun-test.md`: close_mechanical_steps.tsのintegrity gateがstderrを保存せずbun testの失敗明細と件数が欠落するため、証跡契約の修正が必要である。
- `2026-11-30-mechanical-step-not-run-under-parallel-load.md`: textlint-guard試験自体はPhase 3aで廃止されたが、機械工程と重いbun testの並行実行によるCPU/IO競合を防ぐ排他スケジューリングが未整備である。
- `2026-11-30-relocate-wrapper-arg-mistake-residue.md`: 退避用ラッパーの引数順取り違えでworktree rootに残留ファイルが生じるため、利用手順への引数順実例と初回配置確認の追加が必要である。
- `2026-11-30-squash-merge-verification-checklist.md`: case-closeのSTEP-4/5に親・tree・差分集合・auto-close・branch・host同期の6項目を確認する統合チェックリストが未体系化である。
- `2026-11-30-trace-check-scope-limit-to-issue-realized-rows.md`: 実行担当が当該Issueの実現範囲を超えて--reqを指定するとbase由来の欠落で機械工程が停止するため、実現区分照合の手順前置が必要である。
- `2026-12-01-evacuation-script-output-prefix-absolute-path-del4269-int.md`: 退避スクリプトに出力接頭辞を相対パスで渡すと専用cwd起動時に出力先がずれるため、スクリプト側での相対パス拒否または絶対パス正規化が必要である。
- `2026-12-02-ag-003-self-referential-completion-source.md`: 完了条件がcase-close終端で書く完了記録自体を根拠に要求する循環を防ぐため、Issue雛形での自己言及検出または判定順序の整理が必要である。
- `2026-12-02-host-root-reporoot-residue-mixing.md`: 並行工程が存在する環境で--rootにhost rootを指定すると他工程の未追跡資産がresidue検査に混入するため、worktree既定化と除外明示が必要である。
- `2026-12-03-contract-state-paths-porcelain-false-positive-deleted-record-path-untracked.md`: close-acceptance-evidence.md に contractStatePaths 導出時に削除済み record パスを含めない旨の注意が欠落しているため既存対策の更新とした。
- `2026-12-05-case-close-command-workflow-second-token-failclosed.md`: コマンドの ## workflow 節に第2の agentdev-workflow-* トークンを書くと resolveCommandEntry が fail-closed する制約を authoring 記述基準へ明記する必要があるため既存対策の更新とした。
- `2026-12-06-capture-evidence-tmp-path-dangling-after-case-close-cleanup.md`: case-run の Capture 候補にローカル tmp パスを書かない規則と case-close 掃除時の inbox 参照確認が欠落しており、後続でも同種の衝突が起きているため既存対策の更新とした。
- `2026-12-07-abolished-plugin-ignored-artifacts-surface-after-merge.md`: agentdev-workflow-case-close の step6-sync-and-capture.md に廃止系 PR merge 後の残存生成物確認と self-sync 前除去を明記すべきため。
- `2026-12-11-split-reference-consolidation-cross-boundary-fence-reclose-heading-level.md`: 分割 reference 統合手順に境界跨ぎコードフェンスの閉じ直しと見出しレベル再調整の確認項目を追加すべきため。
- `2026-12-19-case-close-4476-afterall-hook-timeout-count-plus-one.md`: bun 1.3.6 ではタイムアウトした hook が (unnamed) として総件数に +1 計上されるため、QG-4 の件数突合手順に hook 成否の確認を含める必要があるため。
- `2026-12-19-case-close-4476-id-prefix-only-removed-numeric-residue.md`: ID 除去の残存検証で接頭辞だけが抜けて番号部が残る形態（REQ/NNN や -NNN）を検索クラスに含めるよう QG-4 および case-run 手順を更新する必要があるため。
- `2026-12-19-case-close-4476-id-removal-residue-word-form.md`: ID 除去後の残存検索に「決定N」や裸の種別語（REQ/DEC/ADR）等の除去後語形クラスを必須化するよう検証手順を更新する必要があるため。
- `2026-12-19-case-close-4476-traceability-req-arg-comma-only.md`: traceability の --req 引数がカンマ区切り専用であることを README に明記し、QG-4 検証記録に対象 ID 一覧の記載を必須化する必要があるため。
- `2026-12-19-case-close-4476-typecheck-exit-zero-usage-output.md`: bun --cwd 指定による usage 出力のみの exit 0 誤認を防ぐため、typecheck の正規形明示と保存ログ先頭行の確認を QG-4 手順へ追加する必要があるため。
- `2026-12-19-case-close-4476-typecheck-package-mechanical-derivation.md`: 手動列挙による typecheck 対象 package の見落としを防ぐため、変更ファイルから所属 package を機械導出する手順を QG-4 へ明記する必要があるため。
- `2026-12-19-case-close-4476-word-form-residue-search.md`: 残存検索の検索クラス設計において名詞列挙だけでなく完了形・過去形などの述語語形を含めることを QG-4・case-run 手順へ明記する必要があるため。
- `2026-12-20-case-close-4477-contract-test-enumeration-misses-import-and-value-pins.md`: case-run の契約試験列挙手順が path・basename 検索に限定されており、import 参照・値 pin・fixture 参照を検索対象に含める更新が必要なため。
- `2026-12-20-case-close-4477-qg4-regrep-record-missing-in-pr-body.md`: QG-4 観点 7 が求める是正前文言の再 grep 0 件記録が case-run の PR 本文記録手順および PR テンプレートに明示されていなかったため。
- `2026-12-20-case-close-4477-run-gate-scratch-relative-path-cwd-dependent.md`: run-gate.ts の --scratch 引数に相対パスを渡すと cwd 次第で生成先が変わるため、絶対パス指定または cwd 統一の規律を手順・script へ反映する必要があるため。
- `2026-12-21-case-close-4480-qg2-read-only-subagent-directory-grep-scope.md`: 入力限定で委譲する独立検証において、検索範囲も指定ファイル単位に限定する指示項目が委譲テンプレートに不足しているため。
- `2026-12-21-case-close-4482-close-mechanical-gate-stderr-not-in-report.md`: close_mechanical_steps.ts が integrityGates の stderr を報告へ残さないため bun test 件数まとめ行が欠落し、runner 整備または起動形の明記が必要なため。
- `2026-12-21-case-close-4482-ir-number-allocated-without-history.md`: numbering-policy.md の履歴照合規則が新規 IR 登録時に適用されず廃止済み番号を再利用したため、case-run および integrity-rule-catalog.md への確認手順追加が必要なため。
- **再発条件**: 対象作業（worktree 整備、sidecar 更新、長文投稿、QG-4 検証、委譲制御等）を実施する際
- **横展開可能性**: AgentDevFlow 開発全般および配布先プロジェクトでの運用で広く再発し得る

## 推奨Issue分類

- **分類**: fix
- **推奨ラベル**: enhancement, documentation
- **関連Issue**: なし
