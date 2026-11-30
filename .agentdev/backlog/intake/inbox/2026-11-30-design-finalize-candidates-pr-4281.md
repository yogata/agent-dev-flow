---
id: 2026-11-30-design-finalize-candidates-pr-4281
created_at: 2026-11-30T09:01:00+09:00
source: case-close capture (Epic #4244 Wave-2 #4251/#4252/#4257 の case-close、PR #4283/#4282/#4281/#4284。PR #4281 本文「Design確定候補」、Issue #4257 検証証拠コメント 7264801401 の Design 棚卸し)
status: unreviewed
---

# PR #4281 本文の Design 確定候補 3 件 (採否は req-define と phase-artifacts-update の正規経路)

- **課題**: PR #4281 本文に Design 確定候補 3 件が未保存のまま記録されている。case-close の Design 棚卸しでは「PR 本文の Design 確定候補（履歴走査の実装詳細、コミット不在の扱い、共有採番の直列化）は未保存で、採否は req-define と phase-artifacts-update の正規経路で判断する」と記録された。候補の原文は PR 本文:
  1. 履歴走査の実装詳細: `git log --all --format= --name-only --no-renames` をリポジトリ全体走査 (配置ディレクトリで絞らない) とし、basename 正規表現マッチで REQ/DEC ファイル名番号を収集。行番号は親ファイル限定の `git log --all -p --format= -- <file>` から複合 ID を収集 (移動・改名前の履歴欠落による非再利用の崩れ防止)
  2. コミット不在 (HEAD 不在・履歴空) は「履歴の取得不能」ではなく「取得可能な空の履歴」として空の番号空間 (最小番号 1) から採番
  3. 共有採番の直列化: 採番管理 Design に直列化の規定は存在しない。本 PR では新規に設計せず現状 (採番スクリプトは冪等読み取りの決定的計算) を記録。後続の設計判断が必要な場合は別途正規経路で扱う
- **期待する処分**: req-define と phase-artifacts-update の正規経路での採否判断 (候補 3 は Issue #4257 判断変更コメント 7259982719 で「新規に設計しない判断を維持」と確認済み)
- **出典**: PR #4281 本文「Design確定候補」、Issue #4257 検証証拠コメント 7264801401 (Design の棚卸し)
- **実証根拠**: 候補の原文は PR #4281 本文。候補 1・2 は対論型レビュー (challenge stream B) で確定した方針の記録
