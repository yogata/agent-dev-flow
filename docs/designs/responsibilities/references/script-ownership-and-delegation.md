---
title: Script 所有権と委譲契約
status: accepted
created: "2026-12-03"
updated: "2026-12-03"
---

# Script 所有権と委譲契約

> 本ファイルは ../artifact-contracts.md（アーティファクト契約）から分離した Script 所有権・委譲契約の詳細である。契約の位置づけと適用範囲は親 Design を正とする。

## Script 所有権と委譲契約

リポジトリの `scripts/` 直下の公開入口は、利用先向けの `install.ps1`、本体の自己同期用の `self-sync.ps1`、開発環境セットアップ用の `setup-hooks.ts` に限る（REQ-050-001）。

各 script の正規所有者を文書種別ごとに定義する（REQ-002-040、REQ-002-035）。
同一 script または共有 lib を複数 skill へ複製せず、正規所有者を一つに定める。

| script 種別 | 正規所有者 skill | 対象 |
|---|---|---|
| REQ 番号採番、要件行 ID 採番、REQ 固有検証 | `agentdev-req-file-manager` | REQ 操作に固有の決定的処理 |
| Decision 番号採番、Decision 固有検証 | `agentdev-decision-file-manager` | Decision 操作に固有の決定的処理 |
| Design 固有処理（target_area 見出し検索、Design 固有整合性確認） | `agentdev-design-file-manager` | Design 操作に固有の決定的処理 |
| 文書種別横断の共通検証（frontmatter 整合性、エントリ存在確認、変更範囲検証）と共有 lib | `agentdev-artifact-validation` | 複数文書種別で共有する決定的検証と共有ライブラリ、対応 test |

**委譲規則**:

- 兄弟 skill と command は所有者 skill の内部 script パスを直接 import またはパス参照しない
- 利用側は所有者 skill の公開操作契約（操作名、入力、JSON 結果契約、エラー契約）へ委譲する
- 所有者 skill の Design または reference のみが内部 script の物理パスと I/O 詳細を保持する
- 同一 script または共有 lib を複製しない（REQ-002-006「Script は決定的: テスト可能、再現可能」の延長）
- 新規 script 追加時は所有者候補を文書種別で判定し、既存所有者との重複を確認する

本契約は Command → Skill → Script の依存方向を維持し、新規 Decision を作成せず v2:ADR-0107（Command/Skill/Template/Script 責任分界）の適用条件の精緻化として扱う。

## 委譲の詳細と原文の参照

長大な調査メモ、全ファイル一覧、生ログ、git diff 全文、詳細検査表は、既存権限に従い `.agentdev/` 配下の一時/成果物ファイルまたは追跡 Issue コメントへ退避し、返却サマリにはパスまたは URL のみを載せる。書込み禁止型では退避を親の許可された操作とし、子に権限を追加しない。

原文が必須の成果物とゲート証拠は、権威ある既存の受渡し経路から原文のまま取得できること。親は該当ゲートの確認に必要なファイルだけを読み、子の全文やセッション履歴を再読込しない。サマリや参照先の存在だけで必須証拠を満たしたことにしない。

## サブエージェント委譲契約

サブエージェント委譲は、Command の詳細手順を増やさず、探索、検査、分類、候補抽出を独立した文脈へ分離するために使用する。
親エージェントは最終判断と副作用を保持し、サブエージェントは判断材料だけを返す（v2:ADR-0112, REQ-003）。

委譲時最小契約（inputs、side_effect_boundary、output_contract、capture_handoff）、delegation_type 8 種、委譲制約、実行主体分類表、adversarial-review 接続、構造化文脈直列化契約の原本は [workflows/delegation-contracts.md](../../workflows/delegation-contracts.md) が所有する。本 Design は配布成果物種別の入出力・依存方向の参照導線に留まり、委譲契約の詳細を再掲しない。
