---
id: case-ready-baseline-needs-file-level-ra-coverage-check
created_at: 2026-12-06
source: case-auto (Case #4383、stage 3 case-run の実装開始前 scope gate。停止記録コメント 7450933160)
status: 未処理
---

# 基準測定の件数一致だけでは実現方針の被覆は検証できない — 削除対象外の検出ファイルは file 単位で実現方針の編集対象と突合する

## 観測

Case #4383 (Phase 3a、RU-0342) の case-run を開始したところ、実装着手前の前置 gate で停止した。Issue 本文は「基準測定の検出ファイルのうち、削除対象ディレクトリ外にあり RA-001〜RA-012 の編集対象に該当しないものがあれば、実装を開始せず HITL 停止として報告する」と定めている。

読み取り専用の測定 (tool 呼出し 21 回、所要 7 分) で、主パターンは基準測定と件数が一致した (156 ファイル 638 件)。削除対象 8 パスの外にある検出 87 ファイルのうち、実現方針の編集対象に該当しないものが 4 つあった。

1. `scripts/consumer/common.ps1` L39 (削除対象ディレクトリを挙げるコメント)
2. `scripts/self/release/stale-cleanup-behavior.Tests.ps1` L418〜442 (廃止 plugin の junction を使う fixture)
3. `traceability/reports-historical-declarations.yaml` L7 (docs/reports の履歴レポートの宣言キー)
4. `docs/requirements/REQ-124.md` L23 (対象 REQ 外の要件行)

停止時点で worktree は作成済み、commit は 0 件だった。

## 原因

- case-ready は TS-003 の基準測定を件数の集計と削除行 ID パターンの検出箇所として Issue 本文に記録した。主パターンの検出ファイルを実現方針の編集対象と file 単位で突合する工程がなかった。
- 4 のみが case-open の残課題として case-ready の引き継ぎに予告されていた。1〜3 は予告されないまま case-run の開始後に判明した。
- 件数は一致していたため、基準測定の記載だけからは被覆の不足を読み取れない。

## 再発防止

- case-ready の横断検査で、基準測定の検出ファイル (削除対象外) を実現方針の編集対象と file 単位で突合する。未該当のファイルは case-ready の段階で利用者判断 (conflict resolution) として解消しておく。
- Issue 本文の基準測定には件数だけでなく、削除対象外の検出ファイルがすべて実現方針の編集対象に割り当て済みであることを確認した結果を記す。
- 子の要約する「実質的な候補」は親が原文で確認してから停止報告に採用する。今回は子が中核候補として挙げた 2 件 (存続系統への言及、設計PR で置換済みの行) が原文の確認により除外された。
