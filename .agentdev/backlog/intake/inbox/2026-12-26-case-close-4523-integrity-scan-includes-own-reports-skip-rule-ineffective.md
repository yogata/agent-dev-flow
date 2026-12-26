---
id: 2026-12-26-case-close-4523-integrity-scan-includes-own-reports-skip-rule-ineffective
created_at: 2026-12-26T12:52:00+09:00
source: case-close capture (子 Issue #4522・#4523〔Epic #4518 / RU-0356〕の case-close。実行担当と親の検証記録の走査件数の差の由来を親が確認した観測から)
status: unreviewed
---

# 全量整合性チェックの走査対象から `.agentdev/integrity/` を除く規則が効いていない。engine 自身のレポート出力が走査される

- **課題**: 検証エンジン (repo-agentdev-integrity の engine/context.ts) の `shouldSkipDir` は、スキップ対象の接頭辞 (`.agentdev/integrity/`) を判定対象の子 directory ではなく親 directory の相対パス (`relDir`) で比較している。接頭辞は末尾に `/` を含むため親のパスが一致することはなく、`.agentdev/integrity` と `.agentdev/integrity/reports` は走査される (reports 配下のさらに下の階層だけが除かれる)。その結果、engine が実行のたびに書くレポート出力 (`.agentdev/integrity/reports/<日付>-integrity-report.md`) が次回の走査対象になる。契約所有は docs/designs/integrity/integrity-engine-plugin-architecture.md。
- **影響**: (1) 作業ツリーでは初回実行のあとにレポートが 1 つでき、2 回目以降の走査件数が 1 件増える (同日のレポートは上書きされるため 1 件のまま)。これまでの作業ツリーでの検証記録では、初回実行が 993 件、2 回目以降が 994 件となる差が観測され、実行担当の記録と親・独立検証の記録の走査件数が一見不一致になっていた。(2) main の root では過去のレポート 975 件が走査対象に含まれ、走査件数が 1981 件 (report 出力を除くと 1006 件) になる。走査件数は環境ごとに比較できない値になっている。違反の件数 (OK 24 / NG 0) と終了コードには影響していない。
- **期待する処分**: `shouldSkipDir` を判定対象の子 directory の相対パス (`relPath`) で判定する (親の `relDir` ではない)。修正後、main の root の走査件数が 1006 件前後に戻ることを確認する。`.agentdev/integrity/reports/x.md` が走査対象に含まれないことを固定する test を追加する。
- **出典**: 親の確認 (2026-12-26 12:48 JST)。子 Issue #4523 と #4522 の完了記録コメントには「直前の実行が生成する検証レポート出力 (git 管理対象外) が次回の走査に含まれるため」と記載してある (観測した事実の説明としては正しい)。
- **実証根拠**: engine/context.ts の 96〜100 行目 (`shouldSkipDir`) と 118〜135 行目 (`collectDir`) の読み取り。engine の `walkScanFiles` を main の root で実行した結果 (2026-12-26 12:48 JST): 総数 1981 件、うち `.agentdev/integrity/` 配下 975 件 (例: `.agentdev/integrity/reports/2026-09-17-integrity-report-52.md`)、ルート別は .agentdev 1176 件、docs 413 件、src 289 件、traceability 83 件、.opencode 20 件。main の root での全量整合性チェックの実行レポート (2026-12-26T01:25:39Z) は走査ファイル 1980 件。作業ツリー (4523-feature) での機械工程の実行は 3 回とも走査 994 件。
