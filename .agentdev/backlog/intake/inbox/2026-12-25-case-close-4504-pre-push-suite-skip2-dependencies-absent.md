---
id: 2026-12-25-case-close-4504-pre-push-suite-skip2-dependencies-absent
created_at: 2026-12-25T02:52:03+09:00
source: case-close capture (Issue #4504〔Epic #4500 Wave 2〕の case-close。PR #4507 本文の Findings / Capture候補 の intake から回収)
status: unreviewed
---

# pre-push の suite の skip 2 件が devDependencies 不在で skip し依存の有無で実行される検査が変わる

- **課題**: pre-push の suite の skip 2 件（case_run_scripts_typecheck.test.ts、local_package_typecheck.test.ts）は devDependencies 不在で skip する。失敗は隠していないが、依存の有無で実行される検査が変わる。
- **期待する処分**: typecheck テストの依存解決の前置（bun install 等）の要否判断と、skip の理由の実行記録への明示の継続確認。選択は intake pipeline の判断対象であり、本 item は現状の列挙のみを行う。
- **出典**: PR #4507 本文 `## Findings / Capture候補` の intake（取りまとめ（case-run）記載）。pre-push gate（scripts/git-hooks/pre-push）Step 2 の suite、case_run_scripts_typecheck.test.ts、local_package_typecheck.test.ts。
- **実証根拠**: pre-push 2 回（HEAD cec69dab7・369ce96cf）の suite 実行で 1003 pass / 2 skip / 0 fail の実測。独立検証が devDependencies 導入時に 2 テスト各 1 pass となることを実測（Issue #4504 の工程記録（検証証拠）コメント）。
