---
title: "repo-local Plugin の配布除外と自己ホスト投影"
status: accepted
created: "2026-12-29"
updated: "2026-12-29"
---

<!-- 親: docs/designs/integrity/distribution-boundary.md から参照される詳細仕様（遅延読み込み）。 -->

# repo-local Plugin の配布除外と自己ホスト投影

## 自己ホスト投影対称性検査の機械検査契約（runtime-package-boundary.md から移管）

repo-local Plugin の自己ホスト投影対称性検査を機械検査契約として所有する。
- 検査対象: 原本（src/opencode/plugins/ 配下の repo-local Plugin 投影対象構造）と自己ホスト投影（.opencode/plugins/ 配下）の対称性（投影欠落・余剰・shim 内容不一致）
- 検出扱い: 対称性破れは [DIVERGENCE] 相当の検出として docs-check 系検査結果に報告する
- 対称性の契約参照: runtime-package-boundary.md の投影契約、plugin README の配布宣言、self-sync.ps1 の動的列挙の 3 点
- 投影の再同期（self-sync.ps1 再実行）は環境操作であり、検出時の対応は環境操作として完了報告等に実行指示を含める運用とする（検査自体は repo 内で完結する）

## repo-local Plugin の配布除外と自己ホスト投影（runtime-package-boundary.md から移管）

本節は runtime-package-boundary.md「Tools / Plugins の配布・投影」の repo-local Plugin 契約（REQ-002-045）を引き継ぐ。runtime-package-boundary.md は Custom Tool・Plugin / Hook を正規配布種別として扱う種別宣言（REQ-052）と公開入口を REQ-050-001 の定める4本に限定する規則（REQ-050-001、REQ-052-008）を維持する。

- 原本配置原則は `src/opencode/plugins/<agentdev-name>/` 配下。consumer 配布系全経路（install）は repo-local 配布除外を実装し、列挙条件を同期する義務を持つ。除外機構は明示的除外リスト等とし、REQ-002-011 の repo-* prefix 方式は plugin に採用しない
- `scripts/self-sync.ps1` は repo-local Plugin を除外しない（自己ホスト投影を維持）。自己ホスト投影は canonical チェックアウト内部の source → projection 構成であり配布ではないため、配布除外機構の適用対象外である。
- 配布除外規則の原本を1箇所に定め、各入口は原本の参照・導出で除外集合を決定し同一の除外集合に単一導出で一致することを検証する。検査側の監査期待値の独立性と検出パイプラインは本 Design「配布テキスト成果物の対象モデル」（監査期待の独立性予約 I-004）正規所有（REQ-029、DEC-014）
