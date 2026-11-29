id: 2026-11-29-bun-test-counts-on-stderr
created_at: 2026-11-29T17:05:00+09:00
source: case-close capture（PR #4279 本文 Findings/learning・case-run DEL-4256-3 記録の回収。委譲 DEL-4244-W2-CLOSE-2）
status: unreviewed
---
bun test の pass/fail 件数サマリーは stderr 側に出力される。証跡退避は stdout/stderr 両方が必須
**問題事象**: `bun test` の「N pass / M fail」件数サマリーは stderr へ出力され、stdout には bun test の version 行（およびテスト進行出力）のみが来る。stdout だけを退避すると件数突合（「Ran N tests across M files」の N/M 突合・機械受理基準）の根拠が失われる。機械工程（close_mechanical_steps）の gate 結果は stdout のみを報告 JSON に保持するため、件数の証跡は機械工程報告には残らない。
- **発生局面**: QG-4 checker 実測の件数突合（worktree / host root・2026-11-29）
**検知方法**: gate 実行の stderr 分離退避ファイルの内容（件数行）と stdout の対照
**根本原因**: bun test の出力設計（サマリーが stderr）。
- **自律対応内容**: node spawnSync + fs.writeFileSync（UTF-8）による stdout/stderr 分離退避ランナーを常時使用し、件数突合の根拠を stderr 側退避ファイルに置いた。機械工程 gate が exit 0 のみで件数を保持しない場合は、同一 HEAD で証跡退避付きの再実行（正当理由: 証跡欠落）により件数を取得して突合した。
- **ユーザー確認有無**: なし
**Decision/REQ/spec影響**: なし（既存契約「stderr リダイレクト常時付与」の運用追認）
- **横展開観点**: bun test を gate として起動する機械工程・スクリプトは、件数突合義務を満たすために stderr 退避を併設する必要がある。
- **再発条件**: stdout のみの退避で bun test を実行し、後工程で件数突合を要求された場合。
- **予防策候補**: 機械工程の IntegrityGateResult に stderr 保持を追加する改善候補（対応要否は別途判断）。
- **想定反映先**: checker 実行契約（stdout 証跡退避形式）の手順接続、機械工程 gate の証跡契約
**関連**: なし
**タグ**: `#bun-test` `#stderr` `#証跡` `#件数突合`
