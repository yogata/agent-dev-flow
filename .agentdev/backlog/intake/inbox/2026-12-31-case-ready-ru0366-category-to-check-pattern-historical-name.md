---
id: 2026-12-31-case-ready-ru0366-category-to-check-pattern-historical-name
created_at: 2026-12-31T00:30:00+09:00
source: case-ready capture (Root Case #4629〔RU-0366〕の QG-2 独立検証で実観測した phantom 対象。本 Case 内で Issue 本文からは除去済みであり、機構の恒久修正の処理は backlog-auto に委ねる)
status: unreviewed
---

# RA-005 ownership_hints の categoryToCheckPattern map はコード上に存在しない歴史名

- **課題**: RU-0366 の draft `realization_actions` RA-005 の `ownership_hints` に「検証エンジンの categoryToCheckPattern map への登録（docs-check-scope「新規カテゴリ追加判定フロー」6）」があるが、`categoryToCheckPattern` という識別子は src/・scripts/ 配下のコードに 0 ヒットで存在しない（歴史名）。docs-check-scope.md:73 のフロー 6 本文は「検証エンジン rules レジストリへ新規ルールを登録する（plugin 型アーキテクチャ）」であり、実体は rules/index.ts へのレジストリ登録である。
- **実証根拠**: grep による src/・scripts/ 配下の `categoryToCheckPattern` 0 ヒット実測（QG-2 独立検証 round 1 finding 5）。docs/designs/integrity/references/docs-check-scope.md:73・:90 の本文（Design 側の用語としてのみ現存）。
- **検知方法**: ownership_hints の対象パス・識別子の実在確認（phantom 対象検出）。
- **根本原因**: docs-check-scope.md の文言が plugin 型アーキテクチャ移行前の実装名（categoryToCheckPattern map）を引用し続けており、draft が Design 用語を実装名として転記した。
- **自律対応内容**: Epic #4629 本文の RA-005 行から categoryToCheckPattern map をファイル列挙から除外し、「フロー 6 の登録先は rules/index.ts〔rules レジストリ 23 → 24 件〕」と明記済み。child-4 #4635 の列挙は元から Design と整合〔3 ファイル〕。
- **ユーザー確認有無**: なし（orchestrator 処置決定〔findings 1〜8 採用・R1〜R3 採用〕に基づく Issue 本文の機械的修正のみ）
- **REQ・Decision・Design影響**: なし（docs-check-scope.md の Design 本文は本 Case では変更しない。恒久修正は backlog-auto で判断）
- **横展開観点**: Design 文書に残る旧実装名を ownership_hints が転記する場合、実在確認（grep）を draft 組立時に行うべき。実装名と Design 用語の不一致は RA の実装対象特定を誤らせる。
- **再発条件**: ownership_hints が Design 文書の用語をそのまま実装対象として記載し、実在確認を省略する場合。
- **予防策候補**: req-define の realization_actions 組立時に ownership_hints のパス・識別子実在検査（grep / Test-Path）を前置する手順の検討。
- **想定反映先**: req-define Design（realization_actions 組立契約）または agentdev-workflow-req-define references。
- **関連**: docs/designs/integrity/references/docs-check-scope.md、src/common/skills/repo-agentdev-integrity/rules/index.ts、Root Case #4629、.agentdev/tmp/case-ready-4629/qg2-independent-verification.md。
- **タグ**: `#ownership-hints` `#phantom-target` `#case-ready`
