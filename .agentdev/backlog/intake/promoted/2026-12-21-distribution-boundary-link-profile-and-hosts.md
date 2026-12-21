# 配布依存境界 link profile 1,025件違反・自己ホスト junction・Senpi/Local 境界・pre-push worktree 依存の解消

## 統合概要

- **統合件数**: 5件（HITL 対話確定による採用・統合）
- **要約**: main の link profile 1,025件違反による最終 gate 阻害、自己ホスト junction 超過、pre-push hook の worktree 投影依存、src/senpi/ および tools/<name>/local/ の配布境界モデル適用方針を統合的に確定する。

## 構成 item と根拠一覧

| 元 item | 優先度 | クラスタ | 根拠 / 対象箇所 |
|---|---|---|---|
| `2026-12-04-distribution-boundary-link-profile-1025-preexisting-violations.md` | high | 配布依存境界linkプロファイルと投影乖離 | `src/common/skills/repo-agentdev-integrity/trusted-distribution-gate/check_distribution_boundary.ts` |
| `2026-12-02-link-profile-selfhost-junction-detection-bound.md` | medium | 単独: link profile の自己ホスト junction 超過 | - |
| `2026-11-30-prepush-hook-worktree-projection-dependency.md` | medium | 単独: pre-push hook の worktree 依存解消 | `scripts/git-hooks/pre-push` |
| `2026-11-25-senpi-area-outside-boundary-scan-target.md` | medium | Senpi配布境界・構成対応 | `src/common/skills/repo-agentdev-integrity/trusted-distribution-gate/distribution-boundary-fs.ts:16,43-45` |
| `2026-12-13-epic-4440-local-mode-connected-tree-docs-designs-refs-outside-boundary-model.md` | medium | 単独: Local実装ツリーの配布依存境界モデル外 | `src/common/tools/agentdev-gh/local/case-schema/case-file.md, docs/designs/integrity/distribution-boundary.md` |

## 各 item の詳細（元ファイル原文）

### 2026-12-04-distribution-boundary-link-profile-1025-preexisting-violations.md

- **判定理由**: mainのlink profileで既存違反1025件が毎回failしcase-runの最終gateを阻害する構造問題であり、投影配置の是正方針判断が必要なため採用する。

# 配布依存境界 最終 gate の link profile が、main の既存違反 1025 件で fail する

- **課題**: `check_distribution_boundary.ts --profile link` を main (HEAD `311589ee7`) で実行すると exit 1 となり、failures が 1025 件ある。Epic #4351 の変更に起因する違反は 0 件だったが、`case-run` の最終 gate 規定は「source / link のいずれかに違反が残れば通過扱いにしない」ため、毎回の Case で停止原因になる。Epic #4351 では利用者の判断 (判断8・案A) により「本 Epic 起因が 0 件のため合格」として通過した
- **内訳 (2026-12-04 04:19・監督の実行による)**:
  - 配置別: `.agents/agentdev/common` 配下 1024 件、`.opencode/commands/agentdev` 配下 1 件。`.agents/agentdev/common` は `src/common` への junction で、配布対象外のソースがリンク経由で走査される
  - category 別: concrete-id 544 / unclassified-entry 351 / producer-metadata 51 / concrete-path 47 / fixed-url 29 / evasion-attempt 3
  - stats: scanned_files 1479
- **期待する処分**: 配置 (`.agents/agentdev/*` の junction を走査対象から外す) か走査範囲 (`--profile link` の対象定義) のどちらで解消するかを、配布依存境界の Design に照らして確定し、正規経路で修正する。修正後は main で exit 0 になること。`.opencode/commands/agentdev` 配下の 1 件は内容を確認して個別に処分する
- **出典**: Epic #4351 の停止記録 https://github.com/yogata/agent-dev-flow/issues/4351#issuecomment-7385701308 (「理由・根拠」の 1)。同記録の申告は 1025 件 (うち `.agents/agentdev/common` 配下 1017 件)
- **実証根拠**: `bun run src/common/skills/repo-agentdev-integrity/trusted-distribution-gate/check_distribution_boundary.ts --profile link --json` (2026-12-04 04:19・main HEAD `311589ee7`・exit 1・failures 1025)
- **関連**: Issue #4351、Epic #4351 の判断8 (link profile を本 Epic 起因 0 件で合格とした利用者判断)

### 2026-12-02-link-profile-selfhost-junction-detection-bound.md

- **判定理由**: 配布依存境界 checker の link profile が自己ホスト接続 junction で検出上限超過を起こす設計上の不整合が未解消であるため。

# 配布依存境界 checker の link profile が producer repo の自己ホスト接続 junction で detection bound 超過になる

- **課題**: 配布依存境界 checker の link profile は、producer repo の自己ホスト接続 (`.agents/agentdev/common` が `src/common` 全体への junction) を列挙するため、repo-local skill `repo-agentdev-integrity` 配下の REQ/DEC 参照で detection bound 超過 (1025 failures) となり、origin/main (host root) でも本 PR でも exit 1 になる。link profile の走査対象モデル (`.agents/agentdev/<area>` の列挙範囲) と source profile の走査対象範囲 (tests/ 等の除外) の整合が取れていない
- **期待する処分**: link profile の走査対象モデルを Design (配布依存境界) と integrity 側で検討し、自己ホスト接続による事前存在失敗を区別できる仕様へ正規経路で修正する
- **出典**: Issue #4302 / PR #4332 の最終 gate (STEP-S5-1)
- **実証根拠**: worktree と host root (main) の双方で link profile が exit 1 / failures 1025 (detection bound 超過)。失敗は全て `.agents/agentdev/common/**` 配下の事前存在で、両失敗集合の突合により本 PR 由来の新規違反 0 件を確認済み (PR #4332 本文)
- **関連**: Issue #4302、PR #4332、Design runtime-package-boundary.md

### 2026-11-30-prepush-hook-worktree-projection-dependency.md

- **判定理由**: scripts/git-hooks/pre-push は worktree からの push 時にジャンクション投影不足で IR-068 が失敗する構造的課題が未解消であるため。

# pre-push hook は worktree からの push を対象に動くが worktree には .opencode/skills 投影がなく IR-068 で fail する

- **課題**: pre-push hook (REQ-122) は `git rev-parse --show-toplevel` で worktree からの push も worktree root を対象に動く実装だが、worktree には `.opencode/skills` 投影が 1 skill 程度しか存在せず IR-068 で fail する。worktree からの push を正規手順とする現行記述と hook の worktree 構造依存の間に環境前提のずれがある。
- **期待する処分**: hook の環境前提と正規 push 手順の整合 (一時 junction 手順の正規化、または hook の worktree 対応) の判断
- **出典**: PR #4281 本文 Findings/intake (2 件目、発見元 case-run DEL-4257-3)
- **実証根拠**: #4257 では一時 junction 57 件の作成で hook を通過 (push 完了後に 57 件すべて削除、git status 空を確認)。場外修正 PR #4284 の pre-push 相当検証でも junction 54 件作成後に p1/p2 が exit 0 (作成前は module 解決失敗で exit 1)。計測 baseline: 2026-11-30
- **関連**: 2026-11-30-worktree-dependency-junction-provisioning.md (整備手段の learning)

### 2026-11-25-senpi-area-outside-boundary-scan-target.md

- **判定理由**: distribution-boundary-fs.ts の source profile が依然 src/common/ のみを対象としており src/senpi/ を走査対象に含めるかの設計判断が未処理であるため。

# 既存の Senpi 接続領域（`src/senpi/`）が走査対象に含まれない

- **課題**: 既存の Senpi 接続領域（`src/senpi/`）が配布依存境界 checker の走査対象に含まれない
- **期待する処分**: 走査対象への追加判断
- **出典**: PR #4225 本文「Findings/ Capture候補」の intake 3 件目（実行担当の記録）。全文は PR コメント 7139211529「Findings と Design 確定候補の詳細記録」
- **実証根拠**: PR #4225 の最終検証での checker 実行での検出。Issue #4222 では変えていない

### 2026-12-13-epic-4440-local-mode-connected-tree-docs-designs-refs-outside-boundary-model.md

- **判定理由**: tools/<name>/local/配下のdocs/designs参照が配布依存境界モデルの対象外となっており、境界定義の明確化が必要なため採用する。

# ローカル版の接続に含まれる Local 実装ツリー内の docs/designs 参照が、配布依存境界 Design の対象モデルの外にある

- **課題**: `src/common/tools/agentdev-gh/local/case-schema/case-file.md` は `docs/designs/` のパス参照を 3 行持つ (L3、L97、L102)。このファイルは通常版の同期・インストールの配布対象外 (REQ-009-016) だが、ローカル版の導入 (`install.ps1 -LocalMode`) では Custom Tool (`tools/agentdev-gh/`) の接続先が Local 実装ツリーになり (REQ-009-020、runtime-package-boundary Design)、このファイルも導入先から読める状態になる。配布依存境界 Design「配布テキスト成果物の対象モデル」は `tools/<name>/local/` 配下を 3 projection 共通で検査対象の除外領域にしているため、配布物本文の記述規則 (docs/ 内部パス参照を配布物へ残さない) と配布依存境界 checker のどちらもこの領域に適用されない。ローカル版で接続される領域を配布物として扱うかどうかは Design で確定していない
- **期待する処分**: ローカル版の接続に含まれる `tools/<name>/local/` 配下を配布物本文の記述規則の適用対象に含めるかどうかを Design で確定する。含める場合は既存の docs/designs 参照を一般名詞表現へ置換し、checker の除外規則を見直す。含めない場合は Design の除外根拠にローカル版の接続を明記する
- **出典**: Issue #4440 の case-close の最終受入での独立検証 (case-close の実行指示〔監督の投入文〕「case-file.md 参照の配布有無の確認結果も返す」)。Issue #4442 の工程記録（判断変更）コメント 7658067451 の条件の検証結果の補正
- **実証根拠**: HEAD `83fbefd4b` で確認した。(1) 正規情報源: `docs/requirements/REQ-009.md` L37 (REQ-009-016) と L41 (REQ-009-020)、`docs/designs/integrity/distribution-boundary.md` L43 と L54、`docs/designs/local/runtime-package-boundary.md` L116 と L118。(2) `scripts/install.ps1` L206 (`$LocalSourceDir` に `src\common\tools\agentdev-gh\local`)、L242 (`$LocalModeRedirectToolRel` に `tools\agentdev-gh`)、L1263 (Get-TargetSourcePath)、`scripts/consumer/install-sync-common.ps1` L578 (`$LocalMode` が真のときだけ接続先を差し替える)。`scripts/install.ps1` L578 と `scripts/self-sync.ps1` L201 の tools の列挙は `tools\agentdev-*` のディレクトリ単位で、`local/` を管理配置対象とする経路は通常版にない。(3) 配布依存境界 checker の走査対象述語 `isBoundaryScanTarget` (`src/common/skills/repo-agentdev-integrity/trusted-distribution-gate/boundary-scan-scope.ts` L41-L42) は `tests` を含むパスと `tools/<name>/local/` を false と評価する。checker は source profile (走査 487 件) と link profile (走査 947 件) ともに failures 0。(4) PR #4444 の変更は既存 3 行の名称置換のみで、参照の行数は変更前後で 3 → 3。Epic #4440 はこの状況を変更していない。(5) 通常版でも `tools/agentdev-gh` の junction はディレクトリ単位のため `.opencode/tools/agentdev-gh/local/case-schema/case-file.md` は物理的に解決できる
- **関連**: Issue #4440、Issue #4442、REQ-009-016、REQ-009-020、REQ-029 (配布依存境界)、learning inbox の `2026-12-13-distribution-exclusion-verdict-must-enumerate-install-forms.md`
