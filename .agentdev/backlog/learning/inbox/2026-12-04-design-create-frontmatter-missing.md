---
id: 2026-12-04-design-create-frontmatter-missing
created_at: 2026-12-04T22:10:00+09:00
source: case-open STEP-6 capture (Case #4368 / PR #4369)
status: unreviewed
---

# Design create の合意 content に frontmatter が無く前置作成直後に IR-070 が検出された

- **問題事象**: 合意済み artifact_actions（ACT-DESIGN-018、artifact: design / operation: create）の content に frontmatter が無く、前置作成直後の check_integrity で IR-070（frontmatter 必須）が NG
- **発生局面**: case-open STEP-4 機械工程（Design 新規作成）
- **検知方法**: check_integrity（--changed）の IR-070 NG
- **根本原因**: 合意 content の形状（frontmatter を含まない Design 本文）と design-file-manager CREATE 操作の必須形式（title、status: draft、created、updated）の不整合。前置作成手順が frontmatter 付与を明示していない
- **自律対応内容**: CREATE 不変条件に従い frontmatter（title: `agentdev-authoring` Design、status: draft、created/updated: 2026-12-04）を前置追加し補正 commit（809b6f111）。合意 body は byte 等価で維持
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: req-define が Design create を合意する場合の content 組立規則に影響し得る（frontmatter を req-define 側で含めるか case-open 側で付与するかの契約明確化）
- **再発条件**: artifact_actions の design create が frontmatter を含まない場合は常に発生
- **予防策候補**: 前置作成手順への frontmatter 付与の明示、または req-define の content 組立時に frontmatter を含める契約
- **想定反映先**: agentdev-workflow-case-open の definition-pr-adjacent-procedures reference / req-define の artifact_actions 組立契約
- **関連**: Case #4368（PR #4369）
- **タグ**: `#IR-070` `#frontmatter` `#Design作成` `#case-open`
