---
title: detector 検出仕様と既知許容
status: accepted
created: "2026-12-03"
updated: "2026-12-03"
---

# detector 検出仕様と既知許容

> 本ファイルは ../integrity-contracts.md（整合性契約）から分離した単一トピックの詳細である。契約の位置づけと適用範囲は親 Design を正とする。

## reference-path-existence 検出における backtick 囲みパスの扱い（REQ-010-009）

`checkScriptTemplateReferencePaths`（`検証エンジン cli.ts（旧 check_integrity.ts は rules レジストリへ分割統合、DEC-065 決定3）`）は command 定義と SKILL.md から抽出したパス参照（`.opencode/**`、`scripts/*.ts`、`templates/*.md`、`references/*.md`）の実在確認を行う。
このとき Markdown backtick で囲まれたパス成分はインラインコード修飾（code formatting）と解釈し、パス解決前に backtick を除去する（例: `.opencode/commands/agentdev/templates/case-close/\`agentdev-push-failed\`.md` → `.opencode/commands/agentdev/templates/case-close/agentdev-push-failed.md`）。
backtick 囲みのパス成分を実在確認する既存契約は維持する。

パス成分に `<...>` 形式の placeholder を含む参照は置換前のパラメータ表現として扱い、実在確認の対象外とする。
placeholder を含まない具体パスには実在確認を行い、未解決の場合は NG を報告する。

| 取扱い | 根拠 |
|--------|------|
| backtick 囲み成分をパス参照として解釈する | 読者は当該箇所をナビゲーション先とみなし得る。実在確認を行うことでリンク切れを防止する |
| パス解決前に backtick を除去する | backtick は Markdown の修飾記号であり、ファイルシステム上のパス成分ではない。修飾起因で実在確認が偽陰性となることを防ぐ |
| `<...>` 形式の placeholder を含む参照を実在確認の対象外とする | placeholder は具体パスではなく置換対象のパラメータ表現である。実在確認を行うと必ず偽陰性となるため対象外とする |
| 報告時の evidence は backtick 含む原文を保持する | 著者が修正箇所を特定しやすくするため |

本扱いは backtick 囲みをインラインコード表現として検出対象から除外する運用（パス参照として解釈しない運用）と対比した上で、実在確認の価値を維持するためパス参照として解釈する運用を採用した。
検出ロジック（`検証エンジン cli.ts（旧 check_integrity.ts は rules レジストリへ分割統合、DEC-065 決定3）`）と本節の記述は整合している。

PR #2152（merge 4bf264b7）で実装された検出拡張4点を本節の正規契約として反映する。

1. ネストサブディレクトリ参照の検出: `references/xxx/yyy.md` 等の多階層パス参照も抽出対象とする
2. skill `references/*.md` の走査: command 定義に加え skill の references 配下ファイルを検出対象へ含める
3. reference ファイルの文脈解決: reference ファイル本文中のパス参照は当該 reference ファイルの配置位置を基準に相対解決する
4. CJK 句読点隣接の誤延長防止: パス直後に句読点（、。）等の CJK 文字が隣接する場合、パス境界を誤って延長しない

実装は main 入り済みであり、本節は文面の追従として機能する。

## IR-055 検出責務境界と現行運用（REQ-010-007/079）

IR-055（runtime-unresolved-reference）の検出器は存続し、検出した違反は全件を厳格度どおりに報告する（strict は NG、heuristic は warning）。
baseline による既知/新規の区別・`warning_total_cap` ratchet・恒久免除レジストリ・NG baseline による免除管理は撤廃済みである。
検出違反は免除せず、対象ファイル側の直接修正で即時解消する。検出器の正規パターン定義は docs/designs/integrity/rules/IR-055-runtime-unresolved-reference.md が所有する。

## docs-check delta 検出における除外設定方針（REQ-010-007, REQ-010-009 準拠）

docs-check は path exemption（`IR055_EXEMPT_PATH_PATTERNS`）で検出対象を絞る（baseline 運用は撤廃済み）。
両者とも「正当な除外」と「NG 隠蔽」を区別して運用する（REQ-010-007）。

### 正当な除外（legitimate exclusions）

| 除外種別 | 対象 | 根拠 |
|----------|------|------|
| ルール自己参照 | `integrity-rule-catalog.md`、`integrity-contracts.md`、`rules/IR-*.md`（全IRルールファイル、REQ-010-009） | 検出ルール自体の記述、正規語彙の対照表はルールを説明するためにパターンを列挙する。これを検出するとルール自身が NG となるため自己参照除外とする。個別 IR ルールファイル（`rules/IR-*.md`）は検出ルールの説明文であり、例示用 ID、廃止 skill 例、廃止 ADR 番号帯例示は自己参照的な説明資料であるため、全検出関数（broken-reference, abolished-skill-references, obsolete-spec-path 等）の検出スコープから除外する（REQ-010-009） |
| コードブロック内部 | ` ``` ` で囲まれた範囲 | 例示、パターン説明は検出対象外（integrity-rule-catalog.md references/docs-check-scope.md「対象ファイル設計」準拠） |
| template placeholder | `{xxx}` 形式のプレースホルダーを含む行 | プレースホルダーは実参照ではない |

### NG 隠蔽（禁止）

| 隠蔽種別 | 例 | 対処 |
|----------|----|------|
| 広域 exemption || 広域 exemption | 対象を絞らない glob（`docs/**` 等）で検出を回避する | 許容しない。exemption は対象ファイル単位、かつ根拠文書化を必須とする |
| 検出無効化 | 検出関数をコメントアウト、条件付きで回避 | 許容しない。廃止時はルールと実装を削除する（REQ-010-003） |

### 除外設定の文書化要件

新規 exemption pattern を `IR055_EXEMPT_PATH_PATTERNS` へ追加する場合、当該コミットは以下のいずれかを満たす根拠を PR 本文に記載する。

1. 当該パスがルール自己参照であること（ファイルパスとルール ID の対応）
2. 当該パスが履歴参照領域（retired 等）であること
3. 当該パスが検出原理上の技術的除外であること（テスト fixture 等、検出すると恒久的に false となる場合）

根拠なしの exemption 追加は NG 隠蔽（REQ-010-009 違反）として扱い、レビューで却下する。

## IR-053 検出器仕様と既知許容（否定文文脈許容、Case #4081）

IR-053（gh 直接記述検出）の正規検出条件と既知許容を本節に集約する（導入経緯: RU-0288・inspect D-1 false positive 確定〔confidence high〕の継承）。ルール単位の15フィールド詳細は [rules/IR-053-gh-direct-invocation-detection.md](../rules/IR-053-gh-direct-invocation-detection.md)、スキャン対象と除外対象の境界は [responsibilities/custom-tool-contracts.md](../../responsibilities/custom-tool-contracts.md)「迂回防止」節が所有する。

### 正規検出条件（検出器仕様）

| 要素 | 契約 |
|---|---|
| スキャン対象 | `src/common/commands/agentdev/*.md`、`src/common/skills/agentdev-*/**/*.md` |
| 検出パターン | `gh (issue|pr) (create|edit|view|comment|merge|close|list|status)`（大小文字無視） |
| コードブロック除外 | fence 内部の記述は検出対象外（例示・パターン説明、v2:REQ-0108-254） |
| ファイル単位例外 | IR053_EXEMPT_PATHS（読取系 contingency 2ファイル。登録は「迂回防止」節の宣言に従う） |
| 否定文文脈許容（既知許容） | マッチ位置から次の文境界（。！？!? または行末）までの同一文中に否定述語（〜しない／しません／せず）が後続する記述は、gh 直接起動を行わない旨の行動契約の説明であり検出対象外とする |
| severity | heuristic（warning） |

### 否定文文脈許容の構造条件

- 許容単位は文である。マッチ位置より後方・同一文中の否定述語のみを許容し、文をまたぐ否定（「`gh pr view` で mergeable を確認する。ラベルは付与しない。」の後半文など）とマッチ前方の否定は許容しない。肯定形の使用指示が別文の否定表現で隠れない構造を維持する
- 否定述語は「する」の否定一般形（〜しない／しません／せず）とし、出現箇所個別の語彙列挙は行わない。`agentdev-workflow-case-close/scripts/README.md` の「`gh pr view` を発行しない」記述は文言を維持したまま本許容で解消する（inspect D-1 false positive 確定、Case #4081）

### area-based 除外宣言方式との整合

本許容は、検出語彙の引用・記録領域を領域ベースの構造的除外として宣言・管理し、個別出現箇所の許容条件列挙で代替しない area-based 除外宣言方式の原則と次の点で整合する。

- 本許容の正当性の所在は引用・記録領域（領域スコープ）ではなく、否定述語が同一文中に後続するという文ローカルの構造条件である。このためファイル単位・領域単位の除外は採らず、当該領域内の真の violation を隠蔽しない
- 個別出現箇所の許容（baseline / exemptions への当該 warning 登録）も行わない（正の検出器仕様を迂回しない。両機構は撤廃済み）。許容条件は検出器仕様として本節が宣言・管理する
- 既存の例外経路（読取系 contingency のファイル単位例外、コードブロック除外）は本許容と独立に維持し、相互に置換しない

