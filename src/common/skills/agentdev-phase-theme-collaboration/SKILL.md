---
name: agentdev-phase-theme-collaboration
description: 工程駆動コラボレーションの Capability Skill。テーマ原本の管理と外部検討の持出し・戻り受理の機械的処理を所有する。工程の特定・再開や戻り入力の受理時に参照する。
---

# agentdev-phase-theme-collaboration

工程駆動経路（`/agentdev/phase-*`）で、テーマ原本の管理と外部検討の持出し・戻り受理の機械的処理を所有する Capability Skill である。

## 責務と境界

- **テーマ原本管理**: 工程ごとのテーマ追加・具体化・分割・統合・廃止を一意な原本で扱う。候補を正式な要求へ自動昇格しない。
- **外部検討の持出し・戻り受理**: 持出し資材の構成と戻り入力の機械的照合を行い、未決事項を後継テーマへ引き継ぐ。
- **独立性**: 変更駆動経路（`/agentdev/case-fast`・`/agentdev/case-define`）とは別経路として併存し、相互に強制前置しない。
- **補助資材**: `scripts/` 配下の CLI と `templates/project-readme.md` を利用する。
