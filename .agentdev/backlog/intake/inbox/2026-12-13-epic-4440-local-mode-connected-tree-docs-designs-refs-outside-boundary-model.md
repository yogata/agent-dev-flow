---
id: 2026-12-13-epic-4440-local-mode-connected-tree-docs-designs-refs-outside-boundary-model
created_at: 2026-12-13T06:48:00+09:00
source: case-close capture (Epic #4440 の最終受入での独立検証。case-close の実行指示〔監督の投入文〕の「case-file.md 参照の配布有無の確認」。Issue #4440)
status: unreviewed
---

# ローカル版の接続に含まれる Local 実装ツリー内の docs/designs 参照が、配布依存境界 Design の対象モデルの外にある

- **課題**: `src/common/tools/agentdev-gh/local/case-schema/case-file.md` は `docs/designs/` のパス参照を 3 行持つ (L3、L97、L102)。このファイルは通常版の同期・インストールの配布対象外 (REQ-009-016) だが、ローカル版の導入 (`install.ps1 -LocalMode`) では Custom Tool (`tools/agentdev-gh/`) の接続先が Local 実装ツリーになり (REQ-009-020、runtime-package-boundary Design)、このファイルも導入先から読める状態になる。配布依存境界 Design「配布テキスト成果物の対象モデル」は `tools/<name>/local/` 配下を 3 projection 共通で検査対象の除外領域にしているため、配布物本文の記述規則 (docs/ 内部パス参照を配布物へ残さない) と配布依存境界 checker のどちらもこの領域に適用されない。ローカル版で接続される領域を配布物として扱うかどうかは Design で確定していない
- **期待する処分**: ローカル版の接続に含まれる `tools/<name>/local/` 配下を配布物本文の記述規則の適用対象に含めるかどうかを Design で確定する。含める場合は既存の docs/designs 参照を一般名詞表現へ置換し、checker の除外規則を見直す。含めない場合は Design の除外根拠にローカル版の接続を明記する
- **出典**: Issue #4440 の case-close の最終受入での独立検証 (case-close の実行指示〔監督の投入文〕「case-file.md 参照の配布有無の確認結果も返す」)。Issue #4442 の工程記録（判断変更）コメント 7658067451 の条件の検証結果の補正
- **実証根拠**: HEAD `83fbefd4b` で確認した。(1) 正規情報源: `docs/requirements/REQ-009.md` L37 (REQ-009-016) と L41 (REQ-009-020)、`docs/designs/integrity/distribution-boundary.md` L43 と L54、`docs/designs/local/runtime-package-boundary.md` L116 と L118。(2) `scripts/install.ps1` L206 (`$LocalSourceDir` に `src\common\tools\agentdev-gh\local`)、L242 (`$LocalModeRedirectToolRel` に `tools\agentdev-gh`)、L1263 (Get-TargetSourcePath)、`scripts/consumer/install-sync-common.ps1` L578 (`$LocalMode` が真のときだけ接続先を差し替える)。`scripts/install.ps1` L578 と `scripts/self-sync.ps1` L201 の tools の列挙は `tools\agentdev-*` のディレクトリ単位で、`local/` を管理配置対象とする経路は通常版にない。(3) 配布依存境界 checker の走査対象述語 `isBoundaryScanTarget` (`src/common/skills/repo-agentdev-integrity/trusted-distribution-gate/boundary-scan-scope.ts` L41-L42) は `tests` を含むパスと `tools/<name>/local/` を false と評価する。checker は source profile (走査 487 件) と link profile (走査 947 件) ともに failures 0。(4) PR #4444 の変更は既存 3 行の名称置換のみで、参照の行数は変更前後で 3 → 3。Epic #4440 はこの状況を変更していない。(5) 通常版でも `tools/agentdev-gh` の junction はディレクトリ単位のため `.opencode/tools/agentdev-gh/local/case-schema/case-file.md` は物理的に解決できる
- **関連**: Issue #4440、Issue #4442、REQ-009-016、REQ-009-020、REQ-029 (配布依存境界)、learning inbox の `2026-12-13-distribution-exclusion-verdict-must-enumerate-install-forms.md`
