---
id: 2026-11-30-docs-guard-profile-files-scope
created_at: 2026-11-30T14:55:00+09:00
source: case-close capture (Epic #4244 Wave-3 #4253/#4254/#4268 の case-close、PR #4286/#4287/#4285。qg4-4253/00-verification-report.md 所見 7、qg4-4254/00-verification-report.md 所見 5・targeted docs guard の照合、Issue #4254 検証証拠コメント 7269532468)
status: unreviewed
---

# targeted docs guard の files_checked は渡す files と profile で変わる (PR 変更ファイル全体から取得し、profile と files の組み合わせを確認する)

- **問題事象**: 実行担当と独立検証で targeted docs guard の files_checked に差異が出た。#4253 では実行担当申告 files_checked 2 に対し独立検証は PR 変更 75 件を渡して files_checked 75 (failures 0)。#4254 では実行担当が case-run profile で実行し README-INSTALL.md が out-of-profile で files_checked 空・TARGET-EMPTY となり、独立検証が case-close profile では 18 件全件が対象 (failures 0)。両者とも違反 0 の結論は同一だったが、検査の母集団が違っていた
- **発生局面**: case-close (QG-4 独立検証の checker 突合)
- **検知方法**: 独立検証と実行担当の files_checked の突合
- **根本原因**: files の取得方法 (docs 配下のみ vs PR 変更ファイル全体) と profile の選択が手順として固定されていない
- **自律対応内容**: 共通指示どおり PR 変更ファイル全体を git diff --name-only origin/main...HEAD から取得して渡した。TARGET-EMPTY は対象不在の明示であり検査見逃しでないことを unchecked_reasons の機械判定で確認した
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: targeted docs guard は PR 変更ファイル全体を渡す。profile (case-run / case-close) による対象差があることを確認してから判定する。TARGET-EMPTY は unchecked_reasons の確認を伴う
- **再発条件**: docs 配下のみを渡す、または工程と異なる profile で docs guard を実行した場合
- **予防策候補**: docs guard 実行手順に「files は git diff --name-only origin/main...HEAD で取得、profile は工程に対応するもの」を明記する
- **想定反映先**: case-run / case-close workflow (docs guard 実行手順)
- **関連**: qg4-4253/00-verification-report.md 所見 7、qg4-4254/00-verification-report.md 所見 5
- **タグ**: `#docs-guard` `#profile` `#files_checked`
