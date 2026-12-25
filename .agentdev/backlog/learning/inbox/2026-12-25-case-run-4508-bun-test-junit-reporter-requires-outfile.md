---
id: 2026-12-25-case-run-4508-bun-test-junit-reporter-requires-outfile
created_at: 2026-12-25T20:25:00+09:00
source: case-run capture (Root Case #4508〔RU-0355〕の Wave 1 の子 Issue #4510 の PR 本文「Findings/ Capture候補」の learning 候補を親が登録)
status: inbox
---

## 2026-12-25: bun test の junit reporter は --reporter-outfile の指定が必須である（bun 1.3.6）

- **問題事象**: `bun test` に `--reporter=junit` だけを指定すると起動せず、`requires --reporter-outfile` のエラーで終了する。変更前実測の採取のため試験結果を junit 形式で保存しようとした子 Issue #4510 の実行で発生した。
- **発生局面**: case-run の子実行（変更前実測の採取）。
- **検知方法**: bun test の終了コードとエラーメッセージ。
- **根本原因**: bun の junit reporter は出力先ファイルの指定を必須とする（エラー文言 `requires --reporter-outfile`）。
- **自律対応内容**: `--reporter-outfile` を併記して再実行した。失敗メッセージから原因を確認したうえでの単独再実行であり、試験内容の変更はしていない。
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: bun test の結果をファイルへ退避するときは junit reporter を使わず、stdout と stderr の分離退避（QG-4 の証跡の stdout・stderr 分離併退避）を使う。junit 形式が必要な場合は `--reporter-outfile` を指定する。
- **再発条件**: bun 1.3.6 で `--reporter=junit` を単独で指定したとき。
- **予防策候補**: なし（bun の仕様。退避は stdout と stderr の分離退避で足りる）
- **想定反映先**: 該当なし（知識としての登録。必要なら docs/knowledge の bun test 関連文書）
- **関連**: Root Case #4508、子 Issue #4510
- **タグ**: `#case-run` `#bun-test`

---
