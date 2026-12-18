---
id: 2026-12-18-epic-hint-dependency-consistency-check-candidate
created_at: 2026-12-18T15:49:27+09:00
source: case-ready (Root Case #4467 の case-ready STEP-5 実行構造確定)
status: unreviewed
---

# case_open_hints の依存宣言と Issue 構成案の整合検査の追加候補

- **課題**: case_open_hints の Issue 構成案（単独根判定・Epic 化判定）が依存宣言との整合検査を持たないため、依存エッジのある Case を Standard flow として提案しうる（Root Case #4467 で実観測。ヒントは「OU-002 は OU-001 に必須依存」を宣言した直後に「各 OU は単独根」と宣言した）
- **期待する処分**: req-define の case_open_hints 生成（または case-open の構成案取り込み時）に、依存宣言と Issue 構成案の整合検査（矛盾検出時は構成案を外し依存宣言を優先して構成を再判定）を追加する修正の要否判断
- **出典**: Root Case #4467 の case-ready STEP-5（2026-12-18。合意済み draft の case_open_hints の自己矛盾観測。learning にも分割保存: `.agentdev/backlog/learning/inbox/2026-12-18-epic-structure-hint-dependency-contradiction.md`）
- **実証根拠**: case-ready STEP-5 は Design 規律（必須依存 DAG・連結成分・単独根判定）から Epic flow へ修正済み（#4467 本文の「構成判断の根拠」。子 #4469 Wave 1・#4470 Wave 2）
