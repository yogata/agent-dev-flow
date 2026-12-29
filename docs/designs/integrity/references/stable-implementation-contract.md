---
title: "安定実装契約"
status: accepted
created: "2026-12-29"
updated: "2026-12-29"
---

<!-- 親: docs/designs/integrity/distribution-boundary.md から参照される詳細仕様（遅延読み込み）。 -->

# 安定実装契約

ユーザーが本 Design 候補へ配置を確定した安定実装契約。
Epic 実装はこれに従う。
関数署名、実装コード、内部データ表現は実装詳細として本節に含めない。

- 共有 module: 副作用なし（side-effect-free）の canonical detector module は repo-agentdev-integrity 配下が所有する。モジュールパスは `trusted-distribution-gate/distribution-boundary.ts`（src/common/skills/repo-agentdev-integrity/trusted-distribution-gate/distribution-boundary.ts）。既存の checker はこの共有 module への adapter となる。
- 配布 manifest の対象: 公開前検査の監査期待値（manifest）の対象は「配布テキスト成果物の対象モデル」節の領域表の検査対象の領域をすべて含み、公開入口（bootstrap）と、公開入口が実行時に読む配布版マーカー（`src/common/VERSION`）を含む（REQ-050-011）。source の対象の prefix と source から link への配置写像は同じ変更単位で更新する。写像のない runtime path は manifest の構築が失敗する。installer の配置列挙、checker の走査列挙、manifest は互いを import せず、領域表との一致は領域単位の突合試験（`scripts/self/release/` 配下）で確かめる。
- 旧名称・旧パス（distribution-boundary-guard、`.opencode/plugins/distribution-boundary-guard.ts`）の残存は IR-055（runtime-unresolved-reference）の検出対象であり、 旧パス対照表（obsolete-vocabulary-map.yaml、削除済み）への登録運用は撤廃済みである。並存禁止は IR-055 の検出と case-close の最終検証で担保する。
- 公開前検査の呼び出し点: release 経路が Release 草稿（release_create）作成後、公開操作（release_publish）の前に、公開対象版の Git OID 指定で `scripts/self/release/trusted-distribution-gate.ps1` を実行し、release projection を検証する。検査が失敗した場合は公開に進まない。
- trust root / protected path と配布 manifest の対象パス: スクリプトパスを契約として保持する検証処理・テストは新構造（scripts/install.ps1、scripts/self-sync.ps1、scripts/consumer/ 配下、scripts/self/ 配下）へ追従させる。trust root / protected path は新しい信頼対象パスを保護し、移動後の旧パスのみを保護する状態にしない。公開入口の実行依存集合（scripts/consumer/common.ps1 等）が配布 manifest 対象に完全に含まれることを検証対象とする。
- trusted-distribution-gate CLI（`trusted-distribution-gate/cli.ts`）の引数構文解析は `node:util.parseArgs` へ移行する。オプション間依存（`--profile release` 時の検査対象指定必須等）の意味検証は ADF 側に残留し、CLI の終了コード・stdout・stderr 契約は変更しない。移行契約の詳細は checker 共通実行契約 Design「再帰ファイル探索と CLI 引数解析の標準API移行」が定める。
