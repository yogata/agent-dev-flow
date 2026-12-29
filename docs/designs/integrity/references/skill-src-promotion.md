---
title: "配布物依存スキルの src 昇格（REQ-002-001/002、v2:ADR-0134）"
status: accepted
created: "2026-12-29"
updated: "2026-12-29"
---

<!-- 親: docs/designs/integrity/distribution-boundary.md から参照される詳細仕様（遅延読み込み）。 -->

# 配布物依存スキルの src 昇格（REQ-002-001/002、v2:ADR-0134）

本節は runtime-package-boundary.md から移管した。
`.opencode/skills/` 配下は既定で git 管理対象外である。配布物が依存するスキルは `src/common/skills/` へ昇格し、配布物の自己完結性（self-contained）を維持する（v2:ADR-0134）。

## 昇格基準

| 区分 | 配置 | git 管理 | 配布 | 根拠 |
|------|------|----------|------|------|
| 配布物依存スキル | `src/common/skills/<name>/` | `src/` 配下で通常トラック | `agentdev-*` グロブ対象外の場合は install script で個別 junction 対象に追加 | v2:ADR-0134 / REQ-002-001 |
| repo-local 専用スキル | `.opencode/skills/repo-*/` | `.gitignore` `repo-*` ホワイトリストでトラック | 配布対象外（REQ-001） | REQ-001 / REQ-002-002 |

昇格判定は「配布物が当該スキルを参照するか否か」で機械的に行い、IR-058 が `git ls-files` 突合とテキスト参照走査で検出する。昇格手順: (1) 配布物から参照を確認、(2) `git mv` で `src/common/skills/<name>/` へ移動、(3) 個別 `.gitignore` トラック行を削除、(4) グロブ対象外の場合は両入口の junction 対象関数に個別追加、(5) consumer 向け推奨 `.gitignore` へ追加、(6) docs-check で IR-016 と IR-058 の NG 0 件を確認。

## 現行の境界

| スキル | 区分 | 備考 |
|--------|------|------|
| `agentdev-*` 配下全件 | 配布物依存 | `src/common/skills/` 配下、`agentdev-*` グロブで自動 junction |
| `repo-agentdev-integrity` | repo-local 専用 | `/repo/docs-check` 実行スキル。REQ-001 の `repo-*` carve-out 対象。cli.ts の原本は `src/common/skills/repo-agentdev-integrity/` 配下、`.opencode/skills/` 側は copy 投影として git 管理（DEC-065 決定3、REQ-002-020 の限定例外。IR-016 copy 投影整合、IR-068 copy_projections 登録突合で検査）。checker を呼び出す command は DEC-006 により repo-local command（`docs-check` 等）へ正規化済み |
