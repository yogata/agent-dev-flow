---
id: 2026-12-25-case-close-4502-issue-completion-condition-verification-method-gaps
created_at: 2026-12-25T08:30:00+09:00
source: case-close capture (Issue #4502〔Epic #4500 Wave 1〕の case-close。PR #4505 本文の Findings / Capture候補 の intake から回収)
status: unreviewed
---

# Issue #4502 の完了条件の検証方法が合格条件の要素を評価に含めていなかった

- **課題**: Issue #4502 の完了条件 1 の検証方法は (c) 要素（恒久証跡の記録先の明文化が case-close の references にあること）を評価に含めていなかった（独立検証で未達を検出し、PR #4505 の follow-up fix で解消）。完了条件 8 は traceability check の findings が空であることだけを合格条件としており、登録された検証手段が恒常的かは証明できない。検証方法が合格条件の全要素を被覆しない Issue 定義は、独立検証で初めて検出される達成漏れを生む。
- **期待する処分**: 完了条件の検証方法が合格条件の全要素（(a)(b)(c) 等の列挙要素）を被覆していることの確認手順の導入候補（req-define / case-ready のチェックボックス品質基準への追加）。選択は intake pipeline の判断対象であり、本 item は課題の列挙のみを行う。
- **出典**: PR #4505 本文 `## Findings / Capture候補` の intake（取りまとめ（case-run）記載）。Issue #4502 完了条件 1・8、PR #4505 の follow-up fix（HEAD 76de2c0d8）。
- **実証根拠**: Issue #4502 完了条件 1 の独立検証（工程記録コメント 8035203504）第 1 回で部分未達と判定された (c) 要素欠落。follow-up fix（close-acceptance-evidence.md への明文化追加）で解消済み。
