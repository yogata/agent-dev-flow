---
title: 恒久基準と非規範情報の整理
status: accepted
created: "2026-12-03"
updated: "2026-12-03"
---

# 恒久基準と非規範情報の整理

契約の位置づけと適用範囲は親 Design を正とする。

## 恒久基準と非規範情報の整理

恒久基準（Decision、REQ、Design）と非規範情報（移行情報、内部実装方式、fixture、regex、未宣言 reference、draft Design、移行証跡、リリース証跡）を整理するための 6 処置モデルを定義する。処置の実行は inspect-docs / inspect-skills / 専用の cleanup 作業で行い、本節はモデルと契約を所有する。採用済み成果物の恒久契約適格性判定にも本モデルの 6 処置を適用し、昇格前判定の変更種別分類は [classification-propagation.md](../../responsibilities/references/classification-propagation.md)「分類根拠伝播契約」（配置判断は [req-writing-criteria.md](../../responsibilities/references/req-writing-criteria.md)「learning/intake 由来変更の分類と REQ 拡張の判定」）が所有する。

### 対象カテゴリと識別子

走査対象は6カテゴリ: (1) Decision 内の移行時情報、(2) REQ 内の内部実装方式、(3) Design 内の fixture・regex・内部関数・テスト構成、(4) 未宣言の references、(5) 未決着の draft Design、(6) 移行結果またはリリース証跡。
各 inventory item は `artifact_path`・`target_area`（見出し、field、rule row の識別子）・`statement_key`（stable hash）で識別し、重複 key を許可しない。

### 6 処置モデル

各 inventory item へ次のいずれか一つを割り当てる。同一項目へ複数処置を割り当てない。

| 処置 | 内容 |
|---|---|
| KEEP | 現位置で保持する |
| MERGE | 同一関心の他記述へ統合する |
| REFERENCE | 他文書へ参照を張る |
| MOVE | 別の正規所有者へ移動する |
| RETIRE | 廃止し履歴保持先へ記録する |
| INFERENCE | 推論により正規所有者を補完する |

必須記録事項: KEEP は正規所有者、MERGE は統合先と根拠、REFERENCE は参照先、MOVE は移動先と正規所有者、RETIRE は廃止理由と履歴保持先、INFERENCE は推論根拠と補完先。MOVE/REFERENCE には解決可能な移動先・参照先が存在すること。

### 処置後の記録と再検証

- 処置後は記録事項を残し、処置の影響レーンだけを再検証する（影響レーン局限）
- 現行 Decision、REQ、Design に移行結果・リリース証跡が規範内容として残らないこと。非規範の Report（Release Report 等）へ移す
- draft Design ごとに accepted 化、統合、retire のいずれかを確定する。放置は designs/INDEX.md status 列追跡と case-close の Design 確定工程で管理する
- accepted Decision の意味変更は後継 Decision を必須とし、履歴証拠を削除して追跡不能にしない
