---
id: 2026-12-21-case-close-4480-gh-api-in-command-substitution-blocked
created_at: 2026-12-21T20:27:00+09:00
source: case-close capture (Root Case #4480 の case-close〔Epic クローズ〕、この工程の学び)
status: unreviewed
---

## 2026-12-21: `echo "...$(gh api ...)"` の形の gh api はコマンド置換の中で method を判定できず gh api ambiguous として write guard にブロックされる。gh api は単独の行で書き、出力はファイルへ保存する

- **問題事象**: コマンド置換 `$(gh api ...)` を `echo` の引数の中に埋め込んだ形を実行すると、harness の write guard に gh api ambiguous としてブロックされ、コマンドが実行されなかった
- **発生局面**: Root Case #4480 の case-close（Issue の状態を示す複数の値を 1 行にまとめて表示しようとしたとき）
- **検知方法**: bash ツールのエラー出力（ブロックされたコマンドは何も実行しない）
- **根本原因**: gh の書き込み検出は、副コマンドの位置から method を判定できない呼び出しを block する。コマンド置換の中の gh api は method が未指定として扱われる（機構の説明は learning `2026-12-21-case-close-4483-gh-api-blocked-by-write-guard` の解析による。この工程で guard のコードは読んでいない）
- **自律対応内容**: gh api は単独の行で実行し（`gh api <endpoint> --jq .body` など）、出力をファイルへリダイレクトしてから node で解析した。複数の値をまとめて表示するときも、gh api はそれぞれ単独の行にした
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし（guard の仕様どおりの動作）
- **横展開観点**: 値の合成はリダイレクト先のファイルを使って node で行い、コマンド置換の中に gh api を入れない。この工程では単独の行の `gh api <endpoint> --jq .field` の形式はブロックされずに読み取れた（4483 の記録とは異なる結果。guard 側の変化の有無は確認していない）
- **再発条件**: `$(gh api ...)` を含むコマンドを実行するとき
- **予防策候補**: なし
- **想定反映先**: なし
- **関連**: learning の `2026-12-21-case-close-4483-gh-api-blocked-by-write-guard`
- **タグ**: `#gh` `#guard` `#bash`

---
