---
title: "IR-077: distributed-markdown-path-reference"
status: accepted
created: 2026-12-20
updated: "2027-01-01"
detection_method_class: machine-check
implementation_path: [src/common/skills/repo-agentdev-integrity/rules/ir-077.ts, src/common/skills/repo-agentdev-integrity/rules/distribution-md-core.ts]
verification_path: src/common/skills/repo-agentdev-integrity/scripts/rules/rules.test.ts
---

# IR-077: distributed-markdown-path-reference

| Field | Value |
|-------|-------|
| rule_id | IR-077 |
| description | 配布対象 Markdown から張られた backtick 内パス（`` `references/foo.md` ``、`` `scripts/lib/x.ts` `` 等）と Markdown リンク（`[text](path)`）が実在することを検証する。参照元の配置位置からの相対解決を第一とし、配布単位ルート、投影対応写像の順で解決し、解決先が参照元と異なる skill の `references/` 配下である参照を cross-skill-references として検出する |
| severity | strict |
| category | broken-reference |
| detection_method | `checkPathReferences`（`src/common/skills/repo-agentdev-integrity/rules/distribution-md-core.ts`、`rules/ir-077.ts` から呼び出し）。抽出は backtick パスと md リンク href。解決順: (1) 参照元文書の配置ディレクトリ相対 (2) 配布単位ルート（`src/{common,<host>}/{commands,skills,tools,plugins}` 単位、`src/opencode/tools/agentdev-gh` 等 host tool 単位を含む） (3) 投影対応写像（`.opencode/skills/repo-<rest>` → `src/common/skills/repo-<rest>`（self-host copy 投影。旧配置 `.opencode/skills/agentdev-*`・`.senpi/skills/agentdev-*` は配置対象外のため写像しない）、`.agents/skills/<name>` → `src/common/skills/<name>`、`.agents/agentdev/<host>/<rest>` → `src/<host>/<rest>`、`.opencode/commands/agentdev/<rest>` → `src/common/commands/agentdev/<rest>`、`.opencode/tools/agentdev-<rest>` → `src/common/tools/agentdev-<rest>`、`.opencode/plugins/<rest>` → `src/opencode/plugins/<rest>`）。複数候補に解決される場合は曖昧（ambiguous）として検出する |
| affected_artifacts | [src/common/{commands,skills,tools,guards}/**/*.md, src/{opencode,senpi,codex,antigravity}/**/*.md] |
| related_req | [REQ-010-089, REQ-002] |
| related_design | [../integrity-rule-catalog.md, ../distribution-boundary.md] |
| gate_level | full-audit |
| false_positive_risk | 低。`src/` から始まる原本位置の案内（IR-062 の検出対象）、`{...}`/`<...>`/`*` を含むプレースホルダー、NG 見本としての表例示行、`Design` 後押し表記（文書名引用は IR-078 の対象）はパス候補から除外する。複数解決先がある参照は未解決ではなく曖昧として別種別で報告し、解決先が参照元と同じ skill の `references/` である参照と、他 skill の `scripts/`・`templates/` 配下への参照は cross-skill-references の対象外とする |
| regression_test | `scripts/rules/rules.test.ts` describe `IR-077: distributed-markdown-path-reference（REQ-010-089）`。正常系（相対パス・投影対応写像 `.agents/skills/`・`.opencode/skills/repo-*` 写像先原本実在）・違反系（backtick パス未解決・md リンク未解決・`.opencode/skills/repo-*` 写像先原本不在・旧配置 `.opencode/skills/agentdev-*`・`.senpi/skills/agentdev-*` 写像されず未解決・他 skill の `references/` 配下へ解決される投影パス）・境界系（複数解決先の曖昧）・許容系（原本位置案内・Design 後押し・NG 見本行・プレースホルダー・自 skill の `references/` への参照）・再現系（skill 内 `scripts/lib/` 相対解決）を同一ケースで保持 |
| finding_route | intake |
| triage_action | 参照先のパスを実在する位置へ修正する（相対解決・配布単位ルート・投影対応写像のいずれかで 1 つに解決される形）。曖昧検出時は参照元の配置を正とする相対パスへ明示し、cross-skill-references 検出時には他 skill の `references/` 内部へのパスを skill 名と責務名による参照へ修正する |
| last_verified | 2026-12-21 |

## 検査項目

| # | 検査項目 | 失敗時 |
|---|----------|--------|
| 1 | backtick 内パスが参照元配置ディレクトリ相対・配布単位ルート・投影対応写像のいずれかでちょうど 1 つの実在ファイルに解決すること | strict fail |
| 2 | Markdown リンク href が同一の解決順でちょうど 1 つの実在ファイルに解決すること（backtick パスとしての抽出はしない） | strict fail |
| 3 | 解決先が 1 つに確定しない参照（複数配布単位ルートで同形ヒット）を曖昧として報告すること | strict fail |

### cross-skill-references の検査項目
| # | 検査項目 | 失敗時 |
|---|----------|--------|
| 4 | 解決先が参照元の配置単位と異なる skill の `references/` 配下である参照を cross-skill-references として報告すること | strict fail |

## IR-062 との分離

IR-062（reference-path-existence）は command 定義・SKILL.md・references/ の repo-native スコープ（リポジトリルート相対と自 skill 相対）を所有する。本ルール（IR-077）は配布 Markdown 全体を対象に、配布単位ルート相対と `.agents/`・`.opencode/`・`.senpi/`・`.codex/`・`.antigravity/` から `src/` 原本への投影対応写像による解決を所有する。両者の抽出・解決は独立し、相互に包含しないが、他 skill の `references/` 配下への参照の検出（種別名 cross-skill-references で共通）は、bare 参照の文脈解決を IR-008（skill スコープ）と IR-062（command スコープ）が、明示パス・投影パスの解決を本ルールが分担する。`src/` から始まるパス記述は本ルールのパス候補外であり、検出を主張しない

## exemption（許容条件）

| 対象 | 理由 |
|------|------|
| `src/` から始まるパス記述 | 原本位置の案内であり、配布物の実行参照ではない（IR-058 の検出対象。IR-062・IR-008 は `src/` 始まりのパスを抽出しない） |
| `{...}`/`<...>`/`*` を含む表記 | プレースホルダー・glob 表記は具体パスではない |
| NG 見本の表例示行（❌ 等の判定列を持つ行） | 違反例の文書化は実参照ではない |
| `` `Design 名` Design `` の後押し表記 | 文書名の名前解決参照であり IR-078 の対象 |
| コードブロック内部 | 検証エンジン共通の走査除外 |

### cross-skill-references に関する許容条件
| 対象 | 理由 |
|------|------|
| 参照元と同じ skill の `references/` 配下への参照 | 自 skill の内部参照であり、cross-skill-references の対象外 |
| 他 skill の `scripts/`・`templates/` 配下への参照 | `references/` 内部への参照のみを cross-skill-references の対象とする（SKILL.md からの bare 参照は IR-008 の従来検出による） |

## hard governance 追加 gate の充足（DEC-001 決定4 の7条件）

1. 既存統制と重複しない: IR-062（command スコープ）と IR-008（skill スコープ）は bare 参照の文脈解決を、本ルールは明示パス・投影パスの解決を担い、他 skill の `references/` 配下への参照の検出（cross-skill-references）をスコープ別に分担する（「IR-062 との分離」節）
2. 既存統制を置換しない: 既存 IR の廃止・変更を伴わない新設である
3. 削除/統合/interface 縮小との関係: IR-076 / IR-078 と配布 Markdown 収集基盤を共有するが、パス解決ロジックは独立であり既存 interface を縮小しない
4. 実機能上の制約: 参照元配置からの相対パスが実在しない状態、および他 skill の `references/` 内部へのパス参照（参照先の skill が内部構造を変更した時点で参照切れとして現れる内部構造依存）は、配布・投影後の参照切れ（機能障害）に直結する
5. 機械的検証可能: パス正規化と候補列挙・存在確認のみで意味判断を要しない
6. 運用コスト: 検証エンジンの既存実行経路に乗り、追加の実行基盤を要しない
7. 例外条件と false positive 抑制方式: 本ファイル「exemption（許容条件）」と「検査項目」に文書化済み

## See Also

- [integrity-rule-catalog.md](../integrity-rule-catalog.md)
- [rule-ownership.md](../rule-ownership.md)
- [IR-062-reference-path-existence.md](IR-062-reference-path-existence.md)（repo-native スコープのパス参照実在）
- [../distribution-boundary.md](../distribution-boundary.md)（配布依存境界と投影対応写像）
