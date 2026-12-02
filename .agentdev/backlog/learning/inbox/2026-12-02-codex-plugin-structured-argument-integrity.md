---
id: 2026-12-02-codex-plugin-structured-argument-integrity
created_at: 2026-12-02T01:48:58+09:00
source: case-open の GitHub プラグイン仲介、Issue 4302
status: unreviewed
---

## Codex プラグイン仲介時の構造化引数の完全性

- **問題事象**: Root Case の Issue 4302 は作成されたが、作成要求と実際の本文に空行 1 箇所の差があり、agentdev_gh の書込み後照合が `verification-incomplete` となった。
- **発生局面**: case-open の Root Case 作成時、Codex が adapter の要求を GitHub プラグインへ仲介する局面。
- **検知方法**: adapter の VERIFY 失敗後、Issue の実本文を作成要求 JSON と比較し差分を特定した。
- **根本原因**: エージェントが plugin_call の構造化引数をそのまま渡さず、本文を手で再入力した際に空行を落とした。プラグインが本文を変更したという証拠はない。
- **自律対応内容**: Issue を再作成せず既存 Issue 4302 に要求 JSON 原文の本文を issue_update で適用し、agentdev_gh の読戻し照合が成功したことを確認した。
- **ユーザー確認有無**: なし（修正対象と再作成禁止は親エージェントの指示で確認した）。
- **Decision/REQ/spec影響**: 既存の本文完全保持と VERIFY に関わる。正規契約の変更要否は未評価。
- **横展開観点**: Issue 本文に限らず、PR 本文、コメント、その他の構造化された長文引数にも同様の差分が生じ得る。
- **再発条件**: adapter の出力値をプラグインの入力へ手動で再生成し、改行・空白やエスケープを変えてしまう場合。
- **予防策候補**: plugin_call の構造化引数を解析し、文字列を再生成せずその値を対象プラグインの引数へ渡す。結果不明時は再作成せず実在確認と照合を行う。
- **想定反映先**: Codex の GitHub 接続と仲介方法の案内、関連検証。
- **関連**: Issue #4302、設計 PR #4303、agentdev_gh の issue_create・issue_update。
- **タグ**: `#codex` `#github` `#verify` `#文字列完全性`
