---
id: 2026-11-30-link-profile-json-absolute-path-required
created_at: 2026-11-30T09:01:00+09:00
source: case-close capture (Epic #4244 Wave-2 #4251/#4252/#4257 の case-close、PR #4283/#4282/#4281/#4284。PR #4282 本文 Findings/learning)
status: unreviewed
---

# checker の link profile は --json <hostRoot> に絶対パスを渡すことが前提

- **問題事象**: checker の link profile 検証は、起動形式の `--json <hostRoot>` に絶対パスを渡すことが前提である。相対パスを渡すと realpath 解決結果の絶対パスが root prefix 剥がしに失敗し、除外判定が原本パス判定に届かない。
- **発生局面**: 検証 (link profile 実行)
- **検知方法**: PR #4282 での実装観測
- **根本原因**: root prefix 剥がしが絶対パスを前提とする実装
- **自律対応内容**: 絶対パスを渡す形態に統一して実行した
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: checker の起動形式には絶対パスを渡す
- **再発条件**: link profile に相対パスを渡した場合
- **予防策候補**: link profile の起動形式を絶対パス固定に pin する試験の追加候補
- **想定反映先**: 配布依存境界 checker の実行契約
- **関連**: なし
- **タグ**: `#checker` `#link-profile` `#絶対パス`
