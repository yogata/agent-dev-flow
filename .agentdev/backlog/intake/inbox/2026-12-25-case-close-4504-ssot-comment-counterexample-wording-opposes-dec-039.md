---
id: 2026-12-25-case-close-4504-ssot-comment-counterexample-wording-opposes-dec-039
created_at: 2026-12-25T02:52:03+09:00
source: case-close capture (Issue #4504〔Epic #4500 Wave 2〕の case-close。PR #4507 本文の Findings / Capture候補 の intake から回収)
status: unreviewed
---

# verify-only closure の SSoT コメントの反例条件と DEC-039 の再試行時の既存ヘッダ更新が文言逆方向で読み分けの明示箇所がない

- **課題**: verify-only closure の SSoT コメントについて、完了条件 1 の反例条件「SSoT コメントへ経過を追記する手順が残る」と DEC-039 の「再試行時は既存ヘッダを更新」（事実上の冪等キー）は文言が逆方向。配布物にはどちらの手順も書かれておらず、「同じ委譲の再試行は同じ記録単位の訂正、別の実行は新しいコメント」という読み分けを SSoT コメントへ明示した箇所はない。
- **期待する処分**: SSoT コメントにおける同じ委譲の再試行と別の実行の読み分けの明示の要否判断。Decision の記述変更は承認済み Decision の扱いの判断対象であり、本 item は現状の列挙のみを行う。
- **出典**: PR #4507 本文 `## Findings / Capture候補` の intake（取りまとめ（case-run）記載）。Issue #4504 完了条件 1 の反例条件、DEC-039、case-run の references/delegation-and-result.md「verify-only closure の検証実行と SSoT コメント記録」節。
- **実証根拠**: 独立検証と取りまとめが反例条件と DEC-039 の文言方向を照合し、配布物にどちらの手順も書かれていないことを確認した記録（Issue #4504 の工程記録（検証証拠）コメントの理由・根拠節）。
