# case-open / case-ready 機械工程・gate spec・忠実性照合の更新

## 背景

`case-open` と `case-ready` において、`prepare_definition_pr.ts` の引数・出力契約や `case_open_hints` の整合検証に不備が観測された。

## 問題

`prepare_definition_pr.ts` の `stdout` 退避・廃止済み `IR-072` trigger・`gate spec` 組立例不在・`--changed` 0件問題、および `case_open_hints` 矛盾・完了条件の自己完結性欠如が残っている。

## 望ましい変更

`case-open` / `case-ready` のスクリプト README・手順書を更新し、入力契約と忠実性照合を明確化する。

## 対象範囲

### 対象

- `src/common/skills/agentdev-workflow-case-open/`、`agentdev-workflow-case-ready/`

### 対象外

- 既存の決定済み恒久契約（REQ/Decision/Design）の根幹を変更する仕様改定（別途 HITL 項目で扱う）

## 反映先候補

learning-promote は実現先を確定しない。以下は req-define の変更影響分析・実現方法決定に参照される情報候補であり、req-define が最終的に選択、修正できる。

| 種別 | パス | 変更内容 |
|---|---|---|
| 配布skill | `src/common/skills/agentdev-workflow-case-open/scripts/README.md` | `gate spec` 組立例・`--changed` 制限・報告退避を追記 |
| 配布skill | `src/common/skills/agentdev-workflow-case-ready/` | 基準測定・完了条件自己完結性・`case_open_hints` 整合確認を更新 |

## 既存対策確認

- **確認結果**: 既存対策あり
- **該当ファイル**: `src/common/skills/agentdev-workflow-case-open/`、`agentdev-workflow-case-ready/`
- **ギャップ分類**: fix gap / guardrail insufficiency
- **ギャップ詳細**: `prepare_definition_pr.ts` の `stdout` 退避・廃止済み `IR-072` trigger・`gate spec` 組立例不在・`--changed` 0件問題、および `case_open_hints` 矛盾・完了条件の自己完結性欠如が残っている。

## 制約

- Anti-Bloat Gate に従い、単なる注意書きの追加のみではなく機械検査・手順の構造化・知識文書への整理を優先する。
- 配布領域（`src/` 配下）へ REQ-ID や `docs/` 相対パスを混入させない（配布物ゼロ汚染）。

## 受け入れ条件

- [ ] 統合された 9件の知見・ギャップが該当ドキュメント／手順／知識文書へ反映されていること
- [ ] 既存対策との重複や矛盾が生じていないこと
- [ ] 整合性検査および関連テストが通過すること

## 元learning item / 根拠

- **要約**: case-open / case-ready 機械工程・gate spec・忠実性照合の更新（統合件数: 9件）
- **根拠**:
- `2026-11-27-completion-condition-count-breakdown-self-contained.md`: case-ready STEP-7 で削除される draft/RU に件数の内訳を残すと子 Issue 単独で検証義務が確定できなくなるため、QG-2 と子 Issue 作成基準の修正が必要である。
- `2026-12-02-prepare-definition-pr-report-save-stdout.md`: prepare_definition_pr.ts の報告 JSON が現在も stdout 出力であり、definition-pr-and-idempotency.md にファイル退避の明記がないため既存手順の更新が必要である。
- `2026-12-05-case-open-check-integrity-changed-zero-targets.md`: definition-pr-and-idempotency.md および Design が commit 済み HEAD に対して --changed を指定する矛盾した契約になっており、全量または --base-ref 指定へ修正する必要があるため既存対策の更新とした。
- `2026-12-06-case-open-definition-pr-preedit-pitfalls.md`: prepare_definition_pr.ts の dry-run 個別照合や行末連結形拒否など機械工程と前置適用手順の噛み合わせ不備を定義・手順へ反映する必要があるため既存対策の更新とした。
- `2026-12-06-case-ready-acceptance-gate-spec-target-empty.md`: case-ready の acceptance-checks 入力組立時に git diff の変更領域から gate を導出する手順を明記する必要があるため。
- `2026-12-18-case-open-gate-spec-integrity-cli-args.md`: agentdev-workflow-case-open/scripts/README.md に check_integrity や traceabilityGate の gate spec 組立例（--changed 単独使用等）が記載されておらず引数誤用を招くため。
- `2026-12-18-epic-structure-hint-dependency-contradiction.md`: req-define のヒント生成および case-open の構成案取り込み時に、依存宣言と単独根/Epic 判定の整合を検証するガードが欠落しているため。
- `2026-12-19-case-open-measurement-convergence-trigger-inactive.md`: prepare_definition_pr.ts の measurement-convergence step が DEC-065 で廃止済みの IR-072 を trigger としたまま残存しており契約と実装に現行差分があるため。
- `2026-12-19-case-open-root-case-projection-fidelity.md`: 機械的投影時に文を自然化せず原文語彙を保持する規律と語彙レベルの差分照合を case-open の忠実性照合手順に明記する必要があるため。
- **再発条件**: 対象作業（worktree 整備、sidecar 更新、長文投稿、QG-4 検証、委譲制御等）を実施する際
- **横展開可能性**: AgentDevFlow 開発全般および配布先プロジェクトでの運用で広く再発し得る

## 推奨Issue分類

- **分類**: fix
- **推奨ラベル**: enhancement, documentation
- **関連Issue**: なし
