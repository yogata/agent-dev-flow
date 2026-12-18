---
id: 2026-12-18-case-ready-design-skill-step4-contract-listing-mismatch
created_at: 2026-12-18T15:49:27+09:00
source: case-ready (Root Case #4467 の case-ready STEP-4 execution contract 確定)
status: unreviewed
---

# case-ready Design と workflow SKILL.md STEP-4 の work_type / scale / Issue 構成の契約列挙の文言不整合の是正候補

- **課題**: docs/designs/commands/case-ready.md の内部構成「実行契約の確定」は work_type・scale・Issue 構成分類を Issue-body 契約として固定しない旨を規定する一方、src/common/skills/agentdev-workflow-case-ready/SKILL.md STEP-4 は work_type / scale / Issue structure を Root Case 本文へ確定する要素として列挙しており、両者の文言が整合していない
- **期待する処分**: 両者の文言整合の是正の要否判断（Design が正のため SKILL.md STEP-4 側の列挙表現を Design の規定へ整合させる修正、または Design 側の規定文言の精緻化のいずれか）
- **出典**: Root Case #4467 の case-ready STEP-4（2026-12-18。Epic 本文から work_type / scale / Issue 構成行を除去した処置時に観測）
- **実証根拠**: case-ready は Design 側の規定に従い Epic 本文から該当行を除去済み（#4467 本文は Design 規律どおり work_type・scale・Issue 構成分類を本文契約として保持しない）。SKILL.md STEP-4 の列挙は現行のまま残存しており修正対象として残る
