---
name: agentdev-inspect-skills
description: Diagnoses Command to Skill reference validity, Skill structure, execution subject classification, and semantic integrity across Command/Skill definitions without changing files. USE FOR: reference validity diagnosis, granularity/structure review, execution subject misclassification detection, semantic duplication/contradiction/contract-missing detection, stale references in distributions. DO NOT USE FOR: modifying files, creating issues, executing fixes.
---

# Inspect Skills

Command→Skill 参照妥当性、Skill 粒度、Skill 構造、実行主体分類を検査対象とし、Command/Skill 定義ファイルを直接修正せずに診断する。
修正は実行せず、検出事項、分類、根拠、推奨経路を提示する。

## 検査対象を直接修正しない制約

- ファイル変更（canonical docs、REQ/Decision/Design、Command/Skill/Template/Script）、Issue 作成、PR 作成、RU 保存、branch/ worktree 操作を行わない。許可される副作用は `.agentdev/backlog/inspect/inbox/inspect-skills-finding-{topic}.md` の生成、および `.agentdev/backlog/inspect/` 配下の git 永続化（commit/ push）のみ
- 診断結果はセッション内テキストで提示する
- 修正案は経路として提示し、実装、保存、自動整形は行わない

## 検出事項のエクスポート

診断結果を `inspect-promote` に引き継ぐ必要がある場合、`.agentdev/backlog/inspect/inbox/inspect-skills-finding-{topic}.md` に検出事項を書き出すことができる。
この検出事項は inspect ライフサイクル（`.agentdev/backlog/inspect/` inbox/promoted）の対象であり、`inspect-promote` への参照専用中間成果物である。

検出事項には以下を含める:
- 概要（Summary）
- 対象範囲（Scope）
- 検出事項（Findings: id, target, classification, evidence, recommended_route, confidence, unresolved_questions）
- 初期是正方針（Initial Remediation Direction）
- 対象外（Out of Scope）
- 推奨 intake/ learning route

## cleanup モデルへの適用経路

document-model Design（extension 経由）「恒久基準と非規範情報の整理」は、非規範情報を整理する cleanup モデル（6処置: KEEP、MERGE、REFERENCE、MOVE、RETIRE、INFERENCE）を所有し、処置の実行を inspect-docs / inspect-skills / 専用の cleanup 作業へ割り当てる。
本スキルは配布物（Command/Skill 定義）の診断において、この適用経路に組み込まれる。
配布物に cleanup モデルの対象カテゴリ（規範または非規範の地位が未宣言の references、移行証跡、リリース証跡等）に該当する記述を検出した場合は、6処置の候補を検出事項の推奨 route に併記して提示する。
処置に伴うファイル変更は行わない（検査対象を直接修正しない制約に従う）。
cleanup モデルと処置契約の SSoT は document-model Design であり、本スキルは再定義しない。


## 診断観点の分割先

診断観点の全項目（USE FOR 照合、Skill 分割候補、実行主体分類の誤認、gh 直接記述の委譲漏れ、Custom Tool 操作契約整合、廃止 REQ/Design 由来の記述残置、意味的診断、文章品質、決定的破損等）の一覧は references/diagnostic-perspectives-catalog.md を参照する。

## NG 分類

配布物整合性検査（docs-spec-rebuild-integrity Design 準拠）で検出した事項には以下の NG 分類を付ける。各分類の定義、後続対象は同 Design の NG 分類表に従う:

| 分類 | 意味 |
|------|------|
| false positive | 検査ルールの誤検知 |
| pre-existing | 今回の変更以前から存在する既知の問題 |
| 今回修正対象 | 今回の変更で導入、残存した問題 |

## 診断分類

| ラベル | 意味 |
|--------|------|
| full-skill-needed | Command から Skill 全体への参照が妥当 |
| reference-disclosure-needed | Skill 本文から references/* への抽出が必要 |
| split-skill-candidate | Skill 分割を検討すべき責務混在がある |
| command-local-responsibility | Command 固有手順として Command 側に置くべき |
| template-local-responsibility | 固定文言、出力構造として template 側に置くべき |
| script-candidate | 決定的検査として script 化を検討すべき |
| operation-skill-reference | git、gh、worktree など operation Skill 参照が妥当 |
| wrong-skill-reference | 参照先 Skill が用途に合っていない |
| do-not-use-for-conflict | 参照用途が参照 Skill の除外条件に衝突している |
| canonical-name-violation | canonical Skill name ではない参照がある |
| skill-internal-reference-leak | Command が Skill 内部構造に依存している |
| execution-subject-misclassification | 実行主体（command / skill / subagent / harness）の分類が誤っている（command を skill と呼ぶ、`load_skills` に command 名を指定、harness を skill と呼ぶ、subagent を skill と呼ぶ等） |
| gh-direct-invocation-leak | command/skill が Custom Tool `agentdev_gh` 経由であるべき箇所に gh 直接記述（`gh (issue|pr) (create|edit|view|comment|merge|close|list|status)`）を保持している（REQ） |
| spec-operation-contract-consistency | Design custom-tool-contracts.md と Tool の contracts.ts の操作集合、操作名、入力、出力が過不足なく一致していない（REQ / inspect-skills 診断観点の Design 操作契約テーブル整合要件）。判定基準の詳細は [spec-operation-contract-consistency.md](references/spec-operation-contract-consistency.md) 参照 |
| skill-frontmatter-name-backtick | SKILL.md frontmatter `name:` 行がバッククォートで囲まれており、YAML スカラー値として不正（REQ 準拠、PR #1334 事例）。バッククォート付き name はディレクトリ名と不一致となるため整合性ルールカタログの skill-name-dir-match ルール違反と併発する可能性が高い。判定基準の詳細は [skill-frontmatter-name-backtick.md](references/skill-frontmatter-name-backtick.md) 参照 |
| semantic-duplication | 同一の契約、手順、判定基準が複数の配布物で再定義されている（同一契約再定義抑止の原則違反）。artifact-responsibilities Design の重複許容基準に合致し正の情報源が明示された場合は対象外。判定基準の詳細は [semantic-diagnostic-perspectives.md](references/semantic-diagnostic-perspectives.md) 参照 |
| semantic-contradiction | Command と Skill 間で工程、状態、責務、停止条件の意味が矛盾している（正規な定義元の原則、同一契約再定義抑止の原則の違反）。判定基準の詳細は [semantic-diagnostic-perspectives.md](references/semantic-diagnostic-perspectives.md) 参照 |
| canonical-definition-deviation | 各責務が正規な定義元（配布 Command / Skill / references / script / harness 側文書 / REQ-Decision-SPEC）に置かれておらず、責務越境が発生している（正規な定義元の原則違反）。判定基準の詳細は [semantic-diagnostic-perspectives.md](references/semantic-diagnostic-perspectives.md) 参照 |
| semantic-contract-missing | 疎結合化、抽象化、縮約により、意味・条件・成果物契約（入力、前提、停止条件、適用境界、出力等）が欠落している（同一契約再定義抑止の原則違反）。判定基準の詳細は [semantic-diagnostic-perspectives.md](references/semantic-diagnostic-perspectives.md) 参照 |

## 判定ルール

1. Command は公開 API、入力、出力、ガードレール、高レベル導線を保持する
2. Skill は複数 Command で再利用できる判断基準、分類、プロトコルを保持する
3. Template は固定文言、出力構造、プレースホルダーを保持する
4. Script は決定的でテスト可能な検査や変換を保持する
5. references/* は Skill 本文を軽くするための必要時参照に限定する
6. Command から Skill を参照する場合は Skill 名までに留め、内部見出しや Step 名を参照しない
7. `USE FOR` に合致し、`DO NOT USE FOR` に衝突しない参照のみ妥当とする

## 初期確認候補

初期レビューでは次の既知候補を優先的に確認する。
候補は確定した検出事項ではなく、実ファイル読込後に判定する。

| 対象 | 参照先 | 初期分類候補 |
|------|--------|--------------|
| case-open | `agentdev-workflow-lifecycle` | full-skill-needed |
| intake-from-github | `agentdev-intake-pipeline` | full-skill-needed |
| intake-promote | `agentdev-intake-pipeline` | full-skill-needed |
| req-define | `agentdev-req-file-manager` | reference-disclosure-needed |
| case-run | `agentdev-workflow-orchestration` | full-skill-needed |
| learning-promote | `agentdev-learning-pipeline` | full-skill-needed |

## 出力形式

検出事項の報告形式は次の3要素（診断レポート: セッション内テキスト、検出事項リスト: 対象・観点・分類・根拠・推奨経路、検出事項ファイル: `.agentdev/backlog/inspect/inbox/inspect-skills-finding-{topic}.md`）に適合させる。
セッション内テキストによる診断レポートは本セクション形式で提示し、検出事項ファイルへのエクスポートは「検出事項のエクスポート」セクションに従う。

各検出事項は次の形で報告する（「検出事項リスト」形式: 対象・観点・分類・根拠・推奨経路）。

```markdown
- Finding: [短い説明]
- Target: [Command または Skill]
- Perspective: [診断観点名（例: 意味的重複、実行主体分類の誤認、Skill frontmatter 整合 等）]
- Classification: [診断分類ラベル]
- Evidence: [根拠となる参照・本文要約]
- Recommended route: [command / skill / references / template / script / operation skill]
```

## See Also

- **agentdev-skill-authoring**: スキルオーサリングの品質基準
- **agentdev-command-authoring**: コマンド定義の規約
- **document-type-responsibilities Design**: 実行主体分類の査読基準（原本。本スキルの診断観点「実行主体分類の誤認」が参照）
- **integrity-rule-catalog Design**: 機械判定可能な境界違反ルール（実行主体分類誤認系の機械検出ルール〔load_skills command 誤指定検出、実行主体の skill 表記誤認検出〕、REQ 準拠）
