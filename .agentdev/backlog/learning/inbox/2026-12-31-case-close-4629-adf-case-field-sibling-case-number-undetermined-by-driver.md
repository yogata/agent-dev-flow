---
id: 2026-12-31-case-close-4629-adf-case-field-sibling-case-number-undetermined-by-driver
created_at: 2026-12-31T03:15:00+09:00
source: case-close capture (Epic #4629 の case-close 共通指示 §8 の追加 learning 候補。QG-4 独立検証の指摘〔PR 本文 adf_case に兄弟 Case 番号 6 PR 中 3 件〕に基づく)
status: inbox
---

## 2026-12-31: PR 本文の実行識別情報 `adf_case` に兄弟 Case の番号が記載される（6 PR 中 3 件）。driver 共通指示が `adf_case` の値を規定していないことが要因候補

- **問題事象**: 同一 Wave の並行 case-close で PR 本文を正規化したところ、#4639・#4643・#4644 の 3 件で `adf_case: #4628`（正は Epic #4629）という兄弟 Case 番号が記載されていた（#4643 は独立検証で修正済み、#4639・#4644 は case-close の PR 本文正規化で修正）。
- **発生局面**: Epic #4629 Wave-1 の case-run（case-auto driver の委譲）で各実行担当が PR 本文を初版作成したとき。
- **検知方法**: QG-4 独立検証（読取専用サブエージェント）の PR 本文証拠照合で `adf_case` の値と親の対応を突合。
- **根本原因**: driver 共通指示が `adf_case` に書く値（Root Case / Epic 番号の指定規則）を規定していないため、実行担当が自身の Case 文脈（兄弟 Case を含む Wave 全体）から値を選んでいる可能性。
- **自律対応内容**: case-close が PR 本文正規化（§6）で `adf_case` を正（Epic 番号）へ修正し、sha256 照合まで完了。
- **ユーザー確認有無**: なし。
- **REQ・Decision・Design影響**: なし。
- **横展開観点**: 並行 Wave 実行では PR 本文の実行識別情報（adf_case 等）の値の決定規則を driver 側の委譲プロンプトへ明示するか、case-run の PR 本文テンプレート側で値の例示を固定する。
- **再発条件**: 同一 Wave に複数 Case / 親 Epic が存在する並行実行で PR 本文を初版作成する場合。
- **予防策候補**: driver 共通指示の PR テンプレート記入欄に `adf_case` の値の決定規則（親 Epic / Root Case 番号）を 1 行で明記する。
- **想定反映先**: `agentdev-workflow-case-auto` の driver 共通指示、`agentdev-workflow-templates` の PR 本文テンプレート。
- **関連**: Epic #4629 stage-3 記録コメント（QG-4 独立検証 警告級判断事項 4）、case-close 共通指示 §6〔PR 本文正規化〕。
- **タグ**: `#pr本文` `#adf_case` `#並行実行` `#case-auto`
