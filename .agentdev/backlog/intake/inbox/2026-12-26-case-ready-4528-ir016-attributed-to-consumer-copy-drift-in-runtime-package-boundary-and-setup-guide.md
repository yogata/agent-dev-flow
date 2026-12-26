---
id: 2026-12-26-case-ready-4528-ir016-attributed-to-consumer-copy-drift-in-runtime-package-boundary-and-setup-guide
created_at: 2026-12-26T21:16:00+09:00
source: case-ready capture (Root Case #4528〔RU-0357〕の case-ready。設計PR #4529 の受入前の独立レビュー (読取専用サブエージェント) の所見のうち、この Case の対象外の残存として指摘されたもの)
status: unreviewed
---

# IR-016 が consumer の直接コピー (Copy 導入) の乖離の検査として記載されている箇所が runtime-package-boundary Design と consumer-project-setup ガイドに残る

- **課題**: IR-016 (Source/projection 整合性) の Design は、検査対象を skill-projection-manifest の copy 投影登録 (現行は repo-agentdev-integrity の 1 件) の原本と copy 投影のファイル集合・内容の一致に限定して記載している (Root Case #4528 の設計PR #4529 で記載を現行実装に合わせて更新。実装は PR 前からこの限定であった)。一方、`docs/designs/local/runtime-package-boundary.md` の 2 箇所と `docs/guides/consumer-project-setup.md` の 1 箇所は、IR-016 を別の検査の検出者として記載している。(1) runtime-package-boundary.md の Consumer 種別の表の `consumer-local` 行の「検出時は docs-check（IR-016）が NG 報告」(名前空間の違反の検出)。(2) 同文書の導入方式ポリシーの表の Copy 行の「非推奨（乖離リスク。docs-check〔IR-016〕が検出）」(consumer が直接コピーした配布物の乖離の検出)。(3) consumer-project-setup.md の「直接コピーによるインストール（非推奨）」節の「docs-check で乖離を検出可能（IR-016）」。この Case の変更が起因ではなく、PR 前から実装と Design の記載が乖離していたものである。
- **期待する処分**: 3 箇所について、IR-016 による検出の記載を現行の検査対象 (manifest に登録された copy 投影のみ) に合わせる。consumer の直接コピーの乖離を検査する規則があるかどうかを確認し、あればその規則へ付け替え、なければ「docs-check では検出しない」旨へ訂正する。名前空間の違反 (consumer-local) の検出者は、該当する規則 (配布境界・名前空間の検査) を確認して記載する。この Case の対象外のため、処理先は backlog の判断に委ねる。
- **出典**: `docs/designs/integrity/rules/IR-016-source-projection-integrity.md` の description と detection_method、`src/common/skills/repo-agentdev-integrity/rules/ir-016.ts` (manifest の copy_projections 登録のみを比較)、`docs/designs/local/runtime-package-boundary.md`、`docs/guides/consumer-project-setup.md`。
- **実証根拠**: 2026-12-26 の main (設計PR #4529 の受入時点) の `docs/designs/local/runtime-package-boundary.md` の 65 行目と 87 行目、`docs/guides/consumer-project-setup.md` の 315 行目に上記の記載がある (語 `IR-016` で検索)。独立レビューの所見「範囲外の残存 (今回の PR が起因ではない)」として指摘された。
