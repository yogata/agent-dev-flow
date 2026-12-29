---
title: ローカル版実装差し替え
status: accepted
created: "2026-12-29"
updated: "2026-12-29"
---

<!-- 親: docs/designs/responsibilities/custom-tool-contracts.md から参照される詳細仕様（遅延読み込み）。 -->

# ローカル版実装差し替え

ローカル版は同一の操作契約で Case ファイル読み書きを実装した Local 実装を提供する（REQ-011-006、DEC-004）。
Workflow は GitHub 版と Local 版の差を認識しない。

ローカル版の正規原本は `src/common/tools/agentdev-gh/local/` とし、通常版 `src/common/tools/agentdev-gh/` と同一の `agentdev-gh` 名で対応させる。
GitHub I/O の操作契約、VERIFY、失敗時動作、環境依存隠蔽、ローカル版実装差し替えの正規所有は本 Design が一元的に担う。
操作契約表と拡大手続き（PR 変更ファイル一覧取得、PR mergeable 状態取得）は「対象操作の境界（初期セット）」が所有する。gh 直接記述の検出スコープは IR-053（gh 直接記述検出）が所有する。Windows 環境依存の実装詳細（コンソールエンコーディング初期化、一時ファイル運用等）は Tool 内部に隠蔽し、Design では正規所有しない。本文のファイル入力（body_file）と読取操作の本文ファイル出力は「対象操作の境界（初期セット）」の「本文のファイル入出力と sha256 照合」節が正規所有する。
GitHub I/O 操作契約の implementation 対応（REQ-011-001、REQ-011-002、REQ-011-003、REQ-011-005、REQ-011-008、REQ-011-009、REQ-011-013、REQ-011-014、REQ-011-015）は本 Design の実装対応宣言が所有する。
