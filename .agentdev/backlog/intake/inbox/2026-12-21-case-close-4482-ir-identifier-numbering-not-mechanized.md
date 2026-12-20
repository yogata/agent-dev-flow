---
id: 2026-12-21-case-close-4482-ir-identifier-numbering-not-mechanized
created_at: 2026-12-21T03:56:00+09:00
source: case-close capture (Root Case #4480 Wave-1 #4482 の case-close、Issue #4482 の停止記録コメント)
status: unreviewed
---

# IR 識別子の採番が機械化されておらず、廃止済み識別子の再利用を検出する検査がない

- **課題**: 採番管理 Design（docs/designs/foundations/numbering-policy.md）は IR の識別子にも「採番対象集合（現行実定義の番号と到達可能な Git 履歴の使用済み番号の和集合）の最大番号 + 1」（L45）と「廃止した識別子は再利用しない」（L54）を適用する。しかし決定的採番スクリプトは REQ・Decision・複合 ID の分しかなく（L47）、IR の採番は実行者の判断に委ねられている。全量整合性検査にも廃止済み識別子の再利用を検出する規則がない。PR #4487 が廃止済みの `IR-072`〜`IR-074` を新規ルールへ再利用したことを、case-run の検証も case-close の QG-4（マージ前）も全量整合性検査（OK 24 / 違反 0）も検出せず、squash merge 後に判明した
- **期待する処分**: IR の採番の機械化（決定的採番スクリプトの対象への IR の追加、または新規 IR 登録時に使用済み番号を確認する手順の Design への記載）と、再利用検出の要否の判断。検査の新設は新規 hard control であるため DEC-001 決定4 の 7 条件の立証を要する
- **出典**: case-close capture（Root Case #4480 Wave-1 #4482 の case-close、Issue #4482 の停止記録コメント）
- **実証根拠**: main の取り込み commit `9063de55a0cafdd37a27cfc611e51e839f0bb7bc`（2026-12-21）に含まれる `docs/designs/integrity/rules/IR-072-markdown-bracket-quote-pairing.md`、`IR-073-distributed-markdown-path-reference.md`、`IR-074-named-reference-resolution.md` と `src/common/skills/repo-agentdev-integrity/rules/ir-072.ts`〜`ir-074.ts`。旧 `IR-072`（req-updated-freshness）、`IR-073`（untracked-residue）、`IR-074`（ir-rule-classification-traceability）は commit `abe27dd60`（2026-11-18）で削除済み、`IR-075`（ir-file-size）は commit `54de97b0d`（2026-12-04）で廃止済み。`git log --all` のルールファイル名の追加履歴に現れた最大番号は 075。全量整合性検査は取り込み後の main で OK 24 / 違反 0（rulesRun 23）。DEC-065 L22〜L23 と REQ-117-004 の検証方法は旧識別子を指したままで、同じ識別子が別の有効なルールを指す状態にある。関連: 採番管理 Design、docs/designs/integrity/integrity-rule-catalog.md L43、REQ-110-024
- **経過（2026-12-21 の case-close 再開時に追記）**: 是正の方法は契約に定めがないため監督の判断事項となり、利用者から委任を受けた監督が代理で回答した（取り込み commit を revert せず main への修正 PR で改番する）。修正 PR #4488 が採番対象集合（現行実定義と履歴の使用済み番号の和集合）の最大 075 の次から IR-076・IR-077・IR-078 を採番した。識別子の再利用は修正 PR の取り込みで解消される。採番の非機械化と再利用を検出する検査の不在という課題は変わらず残る
