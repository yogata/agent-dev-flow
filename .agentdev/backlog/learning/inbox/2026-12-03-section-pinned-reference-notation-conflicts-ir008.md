---
id: 2026-12-03-section-pinned-reference-notation-conflicts-ir008
created_at: 2026-12-03T03:55:00+09:00
source: case-close capture (CC-4273-A: Issue #4273 / Epic #4271 Wave-1 の case-close、PR #4342 本文「Findings/ Capture候補」learning B-1〔修正記録 1 の知見〕)
status: unreviewed
---

# skill 側から docs 側 Design への参照は裸 `references/<name>.md` 表記では IR-008 の解決規則と衝突する（Design 名と節名のみの正規表記が安全）

- **問題事象**: Design の references/ 分割に伴い、skill 側文書から分割後の sub-file への参照を裸 `references/<name>.md`（section-pinned 参照）で追記すると、IR-008 の参照解決規則と衝突して 12 箇所の違反が検出された（PR #4342 の初回 cli.ts 全量で IR-008 違反 12 件）
- **発生局面**: case-run（DEL-4273-3 回収 B。Issue #4273 / PR #4342 検証差分 修正記録 1）
- **検知方法**: cli.ts 全量の IR-008 検査（初回 fail → 修正後 pass、`b-cli-full` → `b2-ir008-post`）
- **根本原因**: 裸 `references/...` 表記は IR-008 の解決規則（Design 名・節名からの参照解決）と解釈が競合する。分割後の参照は Design 名と節名のみで指定するのが正規で、ファイルパスを書くと解決器の期待とずれる
- **自律対応内容**: 裸参照の削除のみで 12 箇所を修正（Design 名・節名保持・意味不変）し、再検証で 0 違反を確認。同表記の雛形内残留 1 箇所は intake（2026-12-03-ir008-section-pinned-ref-residual-in-adapter-template.md）へ切り出し
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし（参照表記の運用知見の記録まで）
- **横展開観点**: docs の構造変更（ファイル分割・移動）時に他文書へ追記する参照は、解決器の正規表記（Design 名・節名）で書く。分割対象の Design を参照する雛形・テンプレートは、実体化先で IR-008 が検査するため雛形側の表記も正規形に寄せる
- **再発条件**: Design の references/ 分割・移動時に、skill や雛形側から分割後 sub-file への参照をファイルパス表記で追記する場合
- **予防策候補**: 参照表記の正規形（Design 名・節名のみ）を雛形の注記へ明記する。IR-008 のエラーメッセージに正規表記の案内があると初回検出時の修正が速い
- **想定反映先**: IR-008（解決規則の案内）、agentdev-workflow-templates（雛形の参照表記注記）、design-file-manager（分割時の参照更新手順）
- **関連**: intake: 2026-12-03-ir008-section-pinned-ref-residual-in-adapter-template.md（.agentdev/backlog/intake/inbox/、残留 1 箇所）、Issue #4273 完了記録コメント 7354599025
- **タグ**: `#IR-008` `#参照表記` `#designs分割` `#section-pinned`
