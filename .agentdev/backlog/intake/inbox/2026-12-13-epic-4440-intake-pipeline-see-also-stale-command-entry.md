---
id: 2026-12-13-epic-4440-intake-pipeline-see-also-stale-command-entry
created_at: 2026-12-13T06:48:00+09:00
source: case-close capture (Epic #4440 の最終受入。Issue #4443 の case-close からの申し送り。Issue #4440)
status: unreviewed
---

# intake-pipeline Design の See Also に廃止した `commands/intake-from-github.md` の項目が残る

- **課題**: `docs/designs/commands/intake-promote/references/intake-pipeline.md` の See Also (L111) に、廃止した `commands/intake-from-github.md` を案内する項目が説明だけ残っている。Issue #4443 のリンク修復では、後継が自分自身だったため相対リンクを外して説明だけを残す修正の方針 (AG-002) を適用した。廃止した command を案内したままの説明は将来的な整理候補
- **期待する処分**: 当該項目を現行の所有先 (同ファイル内の抽出知識、または intake-promote の command 定義) を案内する説明へ整理するか、項目ごと削除する
- **出典**: PR #4446 本文「Findings/ Capture候補」(Issue #4443 の case-run)、Issue #4443 の完了記録コメント 7659767533 から Issue #4440 の最終受入への申し送り、Issue #4440 の case-close の Capture
- **実証根拠**: HEAD `83fbefd4b` で当該ファイル L111 の記述 `- commands/intake-from-github.md` を確認した。当該ファイルの相対リンクは解決済み (Epic #4440 の最終受入で docs/designs 配下は 469 リンク・未解決 0 件)
- **関連**: Issue #4443、Issue #4440、REQ-127-001
