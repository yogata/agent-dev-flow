---
id: 2026-12-07-ts003-git-grep-replacement-without-rg-vocabulary-scan-gap
created_at: 2026-12-07T21:50:00+09:00
source: case-close capture (PR #4386 の Findings/learning。Root Case #4383)
status: unreviewed
---

# rg 不在環境の TS-003 代替走査はパターン外の廃止語を別途の語彙走査で補う

- **問題事象**: `rg` 不在環境では TS-003 を `git grep -E` と node による走査で代替できるが、パターン外の廃止語 (「plugins 系 gate」など) は TS-003 の走査では検出されず、別途の語彙走査で補う必要がある
- **発生局面**: 検証（case-run の TS-003 残存検査と TS-011 語彙走査）
- **検知方法**: PR 本文の記載範囲では未記録
- **根本原因**: TS-003 の走査パターン (`patterns/main.e`、`patterns/id.e`) に廃止語の全語彙が含まれず、パターン外の廃止語が走査から漏れるため
- **自律対応内容**: TS-003 を `git grep -E -f patterns/main.e` / `patterns/id.e` と node による走査スクリプト (`verify/ts003.cjs`、case-run #2 では `units/V-D-TS003/ts003.cjs`) で代替し、「plugins 系 gate」は TS-011 の `git grep -n -F "plugins 系 gate"` による別途の語彙走査で残存 0 行を確認した
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: `rg` 不在環境のパターン走査は `git grep -E` と node による走査で代替でき、パターン外の廃止語は別途の語彙走査で補う
- **再発条件**: `rg` 不在環境で TS-003 系の残存検査を実行し、パターンファイルに含まれない廃止語が対象語彙に存在する場合
- **予防策候補**: 廃止語の語彙走査をパターン走査とは別の検査 (TS-011 形式の `git grep -n -F` 直接照合) として併せて実施する
- **想定反映先**: PR 本文の記載範囲では未記録
- **関連**: PR #4386、Issue #4383、TS-003、TS-011、`verify/ts003.cjs`、`units/V-D-TS003/ts003.cjs`、`patterns/main.e`、`patterns/id.e`
- **タグ**: `#ts003` `#git-grep` `#residue-scan`
