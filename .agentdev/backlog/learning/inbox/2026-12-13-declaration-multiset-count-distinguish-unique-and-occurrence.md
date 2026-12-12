---
id: 2026-12-13-declaration-multiset-count-distinguish-unique-and-occurrence
created_at: 2026-12-13T06:48:00+09:00
source: case-close capture (Epic #4440 の最終受入で回収。Issue #4442、Issue #4440)
status: unreviewed
---

# 対応宣言の多重集合の件数は、一意の (役割, 要件行) の数と宣言の出現回数を区別して報告する

- **問題事象**: Design 文書 14 件の改名・移動に伴う対応宣言の継承の確認で、case-ready 時点の基準測定は 115、case-close での再導出は 127 となり、数値が一致しなかった。Epic #4440 の case-close の実行指示（監督の投入文）で差の根拠の確認が求められた。差は集計単位の違いで、宣言の過不足ではなかった
- **発生局面**: 検証（case-ready の基準測定と case-close の完了条件 TS-004 (1) の照合。Issue #4442、Epic #4440）
- **検知方法**: case-close での独立再導出 (正規 parser による旧 14 文書と後継 14 文書の ADF-COVERS 宣言の多重集合比較) と、case-close の実行指示（監督の投入文）での差の根拠の確認要求
- **根本原因**: 115 は 14 文書を通じた一意の (役割, 要件行) の数 (design 14 + verification 5 + implementation 96) で、127 は文書ごとの宣言の出現回数の和 (design 14 + verification 5 + implementation 108) だった。implementation の 12 行 (REQ-021-021、REQ-036-004・017〜021・023、REQ-038-001、REQ-039-001〜003) は 2 文書ずつで宣言されている。基準測定の記録に集計単位が明記されていなかった
- **自律対応内容**: 正規 parser で両方の値を再現し (一意の要件行 ID の和 14 + 5 + 96 = 115、出現回数の和 14 + 5 + 108 = 127)、改名・移動の前後で後継文書ごとの多重集合が一致すること (127 → 127、文書別の差分 0/14) を確認した
- **ユーザー確認有無**: なし（case-close の実行指示〔監督の投入文〕による再確認）
- **REQ・Decision・Design影響**: なし
- **横展開観点**: 集合の一致を条件とする検証 (対応宣言の継承、参照の同期、ルールの登録など) では、基準値と実測値に集計単位 (一意キー数か出現回数か、集合の範囲) を併記する
- **再発条件**: 複数の文書にまたがる宣言や参照を数えるとき、集計単位を条件文や基準測定の記録に書かない場合
- **予防策候補**: 基準測定の記録様式に集計単位を明記する。完了条件に件数を書くときは「一意」「出現回数」「文書別」のいずれかを示す
- **想定反映先**: agentdev-workflow-case-ready の基準測定の記録様式、agentdev-workflow-case-run の test strategy の記述基準
- **関連**: Issue #4440、Issue #4442、Issue #4442 の完了記録コメント 7658282667、Epic #4440 の case-close の検証記録 (`.agentdev/integrity/reports/case-close-4440-v3b-multiset-reconciliation.json`)
- **タグ**: `#traceability` `#集計単位` `#基準測定`
