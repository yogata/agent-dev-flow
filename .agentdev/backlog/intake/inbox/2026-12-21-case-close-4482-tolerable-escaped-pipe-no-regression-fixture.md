---
id: 2026-12-21-case-close-4482-tolerable-escaped-pipe-no-regression-fixture
created_at: 2026-12-21T08:19:00+09:00
source: case-close capture (Root Case #4480 Wave-1 #4482 の case-close、QG-4 での許容例の確認)
status: unreviewed
---

# IR-076 の許容例「表セル内のエスケープ付きパイプを含む括弧」に回帰テストの fixture がない

- **課題**: 新規ルール IR-076（markdown-bracket-quote-pairing）は配布対象 Markdown の本文と表セルの括弧の対応を検査する。実装（`rules/distribution-md-core.ts` の表セル解析）は表セル内のエスケープ付きパイプを含む括弧を誤検出しない。しかし `scripts/rules/rules.test.ts` にはこの許容例を固定する入力がなく（`\|` を含む入力と「エスケープ」の語がいずれもない）、表セルの検査は L720「境界系: 表セルと見出しを独立単位で検査する」のみである。実装が変わって誤検出が再発しても検出する回帰テストがない
- **期待する処分**: 許容例（全角と ASCII の各 1 件）を rules.test.ts の非検出の入力として追加する。新規検査クラスごとに許容例を含む回帰テストを求める REQ-010-068（REQ-010-088 が準拠）の充足であり、新規の検査クラスではない
- **出典**: case-close capture（Root Case #4480 Wave-1 #4482 の case-close、QG-4 での許容例の確認）
- **実証根拠**: QG-4 で PR #4488 の merge 直前 HEAD の実装へ許容例 7 件と違反の対照 3 件を直接入力し、すべて期待どおり（allOk true。証跡 `.agentdev/tmp/0352-case-close/v3-4482/p4482-tolerable-check.out.txt`、入力は同ディレクトリの `tolerable-check.ts`）。`src/common/skills/repo-agentdev-integrity/scripts/rules/rules.test.ts` に `\|` と「エスケープ」を含む記述はない（main `da0645172` で確認）。関連: REQ-010-068、REQ-010-088、REQ-133-001
