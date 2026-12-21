# worktree 依存整備・IR-016 投影パリティ・probe 環境構築手順の更新

## 背景

worktree 環境での `bun install`・`junction`・`probe` 構築に起因する IR-016 違反や `zod` 解決失敗・残存殻が複数波で再発した。

## 問題

worktree 依存整備手順において、source 側と copy 投影側の両側整備・実行前回収、`main root` 全 junction 再現、`worktree remove` 後の dangling 殻確認、`Node 26` `rmdirSync` 制約の反映が不足している。

## 望ましい変更

`agentdev-git-worktree` の参照文書および関連手順を更新し、依存整備・回収順序・削除手段を統一する。

## 対象範囲

### 対象

- `src/common/skills/agentdev-git-worktree/references/`、`docs/knowledge/worktree-environment-fail-classification.md`

### 対象外

- 既存の決定済み恒久契約（REQ/Decision/Design）の根幹を変更する仕様改定（別途 HITL 項目で扱う）

## 反映先候補

learning-promote は実現先を確定しない。以下は req-define の変更影響分析・実現方法決定に参照される情報候補であり、req-define が最終的に選択、修正できる。

| 種別 | パス | 変更内容 |
|---|---|---|
| 配布skill | `src/common/skills/agentdev-git-worktree/references/worktree-bun-test-environment.md` | 両側整備・IR-016 前の回収・Node 26 削除手段・同梱資産読取を更新 |
| 配布skill | `src/common/skills/agentdev-git-worktree/references/worktree-operations.md` | `git cherry` 基準・dangling 殻除去・main root 実行制約を更新 |

## 既存対策確認

- **確認結果**: 既存対策あり
- **該当ファイル**: `src/common/skills/agentdev-git-worktree/references/`、`docs/knowledge/worktree-environment-fail-classification.md`
- **ギャップ分類**: fix gap / application miss
- **ギャップ詳細**: worktree 依存整備手順において、source 側と copy 投影側の両側整備・実行前回収、`main root` 全 junction 再現、`worktree remove` 後の dangling 殻確認、`Node 26` `rmdirSync` 制約の反映が不足している。

## 制約

- Anti-Bloat Gate に従い、単なる注意書きの追加のみではなく機械検査・手順の構造化・知識文書への整理を優先する。
- 配布領域（`src/` 配下）へ REQ-ID や `docs/` 相対パスを混入させない（配布物ゼロ汚染）。

## 受け入れ条件

- [ ] 統合された 21件の知見・ギャップが該当ドキュメント／手順／知識文書へ反映されていること
- [ ] 既存対策との重複や矛盾が生じていないこと
- [ ] 整合性検査および関連テストが通過すること

## 元learning item / 根拠

- **要約**: worktree 依存整備・IR-016 投影パリティ・probe 環境構築手順の更新（統合件数: 21件）
- **根拠**:
- `2026-11-23-textlint-vendor-worktree-unpropagation.md`: worktree テスト前整備手順は node_modules のみを扱っており、textlint-guard の vendor 生成（build:engine）が欠落している。
- `2026-11-23-worktree-machine-step-gate-zod-resolution.md`: worktree から機械工程スクリプトを直接起動すると per-scripts node_modules 未伝播で zod 等が解決できないため、main root 実体からの --root 実行制約を手順へ補う必要がある。
- `2026-11-24-git-cherry-minus-line-equals-squash-merged.md`: worktree-operations.md の squash merge 判定が「git cherry 出力が空」と誤記されており、同等コミットの - 行を許容する「+ 行なし」へ修正する必要がある。
- `2026-11-29-verification-node-modules-ir016-reclaim-order.md`: 検証用 node_modules が IR-016 の copy projection 整合検査に検出されるため、cli 実行前の node_modules 回収順序を運用手順へ補う必要がある。
- `2026-11-29-worktree-src-full-prep-deps-vendor.md`: worktree での src 全量テスト実行前に package 依存だけでなく textlint-guard の vendor 生成が必要であり、worktree 整備手順への補記が要る。
- `2026-11-30-worktree-dependency-junction-provisioning.md`: textlint vendorは廃止されたが、worktreeへのjunctionとnode_modulesの正規整備をrebase・検証の前置として必須化する手順更新が必要である。
- `2026-12-02-worktree-skill-bundled-template-read.md`: worktree 環境で junction 未伝播により同梱テンプレートを読めない問題に対し、原本パス指定の読取り手順を既存の worktree 手順に補完する必要があるため既存対策の更新とした。
- `2026-12-03-epic-close-mechanical-fresh-worktree-junction-avoid-untracked-false-positive.md`: case-close 手順に host root 未追跡混入時の fresh worktree 実行経路が明記されていないため既存対策の更新とした。
- `2026-12-03-node-26-rmdirsync-recursive-removed-fs-rmsync-review.md`: Node 26 で recursive 付き fs.rmdirSync が使用不能となったため、worktree-bun-test-environment.md の削除手段（recursive 削除は fs.rmSync、junction 単体は rmdirSync）を明確化する必要があるため既存対策の更新とした。
- `2026-12-03-worktree-dependency-prerequisites-bun-install-and-byproduct-cleanup.md`: worktree-bun-test-environment.md に bun install 前置はあるが IR-016 実行前の node_modules/bun.lock 清掃手順が欠落し再発しているため既存対策の更新とした。
- `2026-12-05-case-ready-worktree-src-node-modules-junction-ir016.md`: worktree-bun-test-environment.md に node_modules の junction 張り先（src 側でなく .opencode 側）や IR-016 前の除去手順の明記が不足しているため既存対策の更新とした。
- `2026-12-07-worktree-prepush-ir016-copy-projection-node-modules-junction-after-self-sync-apply.md`: worktree で self-sync.ps1 -Mode apply 実行後に copy projection 側の node_modules junction を張る手順を worktree 検証知識・手順へ追記すべきため。
- `2026-12-08-worktree-bun-install-deps-are-cleanup-targets-including-projection.md`: worktree での依存整備を必要ディレクトリ限定にし、remove 前掃除対象に投影側整備物（node_modules・bun.lock）を含めるよう手順を更新すべきため。
- `2026-12-15-close-acceptance-record-reissue-main-root-config-after-revision-change.md`: case-close のクローズ手順順序（GitHub 書き込みは close 後）と revision 進行時の再発行手順・comment_update 契約を手順書へ明記すべきため。
- `2026-12-15-worktree-remove-leaves-dangling-junction-shells.md`: agentdev-git-worktree の worktree 除去手順に除去後のディレクトリ不存在確認と残存 junction 殻の再帰なし削除を明記すべきため。
- `2026-12-18-case-close-4469-post-merge-cleanup-branchgone-after-manual-removal.md`: close_mechanical_steps.ts は removeWorktree: false 指定時でも branchGone を要求するため、手動削除を前置する手順を case-close の運用手順へ明記する必要があるため。
- `2026-12-18-case-run-4469-bun-install-both-sides-for-ir016-parity.md`: worktree-bun-test-environment.md に IR-016 による source 側と copy 投影側の node_modules 存在差を回避するための両側 bun install 手順が未明記であるため。
- `2026-12-18-case-run-4469-link-profile-weak-observation-faithful-probe.md`: worktree や probe 環境での配布依存境界 link profile 実行時に main root の全 junction 再現と scanned 件数の基線突合を必須化する手順整備が必要なため。
- `2026-12-19-case-close-4476-probe-junction-inventory-from-main-root.md`: probe 環境構築時のジャンクション一覧生成源を main root の reparse point 実測とする手順を agentdev-git-worktree と QG-4 に明記する必要があるため。
- `2026-12-20-case-close-4477-engine-suite-count-differs-worktree-mainroot.md`: junit 取得知見自体は既存だが、マージ後検証の証跡様式への junit 出力必須化および worktree 依存整備対象への組み込みに適用漏れがあるため。
- `2026-12-20-case-close-4477-mech-gate-junction-path-zero-target-rejected.md`: worktree の copy 投影には tests が存在せず zero-target exit 1 で機械工程が拒否されるため、case-close の gate 入力組立手順に事前確認と source パス指定を明記する必要があるため。
- **再発条件**: 対象作業（worktree 整備、sidecar 更新、長文投稿、QG-4 検証、委譲制御等）を実施する際
- **横展開可能性**: AgentDevFlow 開発全般および配布先プロジェクトでの運用で広く再発し得る

## 推奨Issue分類

- **分類**: fix
- **推奨ラベル**: enhancement, documentation
- **関連Issue**: なし
