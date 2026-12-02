# 対論型レビューの詳細プロトコル

> **文脈**: 本ファイルは `agentdev-adversarial-review` の詳細プロトコルの入口であり、SKILL.md が要約する振る舞いプロトコル（状態遷移）、対称的相互反証、独立 stream、争点状態、finding lifecycle、審議状態の保存形式、呼出元との契約の実装詳細を定義する。
> 振る舞い契約の正典は `docs/designs/<skills/agentdev-adversarial-review>.md` であり、本ファイルは Design が委譲する実装詳細を所有する。
> 重複または不一致がある場合は Design を正とする。

## 分岐表（詳細の参照先）

| 詳細の種別 | 参照先 |
|---|---|
| 独立 stream、争点状態遷移、finding lifecycle、呼出元との契約 | 本ファイル |
| 動的レビュー戦略の構成、戦略メタ反証、候補探索、本質的争点と非本質的批判の判定 | [review-strategy.md](review-strategy.md) |
| 合意候補管理と convergence audit、完了条件、出力契約 | [consensus-and-output.md](consensus-and-output.md) |
| 自律審議とユーザー質問、サブエージェント利用と重複統合、semantic stagnation 制御 | [deliberation-operations.md](deliberation-operations.md) |

## 対称的反証プロトコル

### challenge（Reviewer の finding 提示）

Reviewer は対象案を正しいと仮定せず、未発見の破綻条件、欠落、矛盾、不成立な前提、問題のある設計判断、実装方針、トレードオフを探索する。
finding は可能な限り次の要素を明示する。
単なる懸念や指摘を finding としない。

| 要素 | 内容 |
|------|------|
| 判定 | 何が問題かの判定 |
| 根拠 | 判定の妥当性を支える証拠、参照先 |
| 前提 | finding が依存する前提条件 |
| 適用範囲 | 対象案のどの部分、要件、設計、判断に対するものか |
| 適用条件 | どのような条件の下で成立するか |
| 反証条件 | どのような条件が示されれば finding を撤回、限定、修正するか |

反証条件を持たない抽象的懸念は、原則として本質的争点とならない（[review-strategy.md](review-strategy.md)「本質的争点と非本質的批判の判定」参照）。

### counter-challenge（Reviewee の反証と Reviewer の再評価）

Reviewee は finding を未検証の主張として扱い、根拠の確認可能性、前提の妥当性、目的・制約・対象外との整合、充足済か、修正しない場合の影響、好み・理想論・過剰要求・スコープ外でないか、他の finding との重複を吟味し、反証する。

反証は finding の根拠、前提、対象理解、適用範囲、影響、方法論のいずれかを対象とする。

Reviewer は反論を再評価し、当該 finding を次のいずれかに遷移させる。
一方が恒常的な正解権限を持たないため、妥当な反論を受けて Reviewer も自身の finding を撤回、限定、修正する。

| 再評価状態 | 意味 |
|------------|------|
| 撤回 | 反論により finding が妥当でなかったと確認し、取り下げる |
| 維持 | 反論によっても finding が妥当であることを確認し、維持する |
| 限定 | 適用範囲を限定し、限定された範囲で finding を維持する |
| 修正 | 内容、前提、対象範囲を修正して再提示する |
| 部分合意 | 反論の一部を受容し、残る部分で finding を維持する |
| 解決不能 | 反論と finding のいずれも妥当と確定できず、自律審議では解決できない |

妥当な finding を対象案を守ることだけを目的として拒否しない。
妥当でない finding をレビュー結果であることだけを理由に受け入れない。

## 初期 challenge の独立 stream

初期 challenge は最低2系統の独立した論理 review stream で実施する。

### 独立性の定義

独立性は物理 agent 差やモデル差ではなく、初期 finding 生成時の兄弟 stream の finding 非共有によって定義する。
各 stream は初期 finding 生成完了前に兄弟 stream の finding を参照しない。

### 共有許容範囲

対象・目的・制約・確定済み review strategy は stream 間で共有を許容する。
共有対象は審議の入力条件であり、finding そのものではない。

### 初期 challenge 完了後の統合

初期 challenge 完了後に各 stream の finding を統合し、duplicate を整理して既存 counter-challenge / convergence へ進む。
duplicate 統合の詳細は [deliberation-operations.md](deliberation-operations.md)「サブエージェント利用と重複統合」節を参照。

### 独立性判定

| 観点 | 判定 |
|------|------|
| stream 数 | 最低2系統であること |
| finding 非共有 | 初期 finding 生成完了前に兄弟 stream の finding を参照しないこと |
| 共有範囲 | 対象・目的・制約・確定済み review strategy の共有は独立性を損なわない |
| 物理 agent 差・モデル差 | 独立性の要件ではない（論理的分離が要件） |

## 争点状態遷移

争点は次の状態を持つ。
状態遷移の物理的保存形式、スキーマは Design 所有対象外とし、配布スキル実装へ委譲する。

| 状態 | 意味 |
|------|------|
| 起原型 | 未検証の反証候補、初期 finding |
| 審議中 | Reviewer と Reviewee が反証と再評価を往復している状態 |
| 合意候補 | 相互反証が一時的に収束した暫定状態。convergence audit 待ち |
| 撤回 | 提起者が反証を取り下げた状態 |
| 限定合意 | 適用範囲を限定した上で合意した状態 |
| ユーザー質問中 | 自律解決不能でユーザーへエスカレーションした状態 |
| 完了 | convergence audit を経て最終的に閉じた状態 |

遷移の主流は `起原型 -> 審議中 -> 合意候補 -> convergence audit -> 完了` である。
審議中からは撤回、限定合意、ユーザー質問中へ分岐でき、ユーザー質問への回答後は影響を受ける争点から審議を再開する。

重複する反証は同一争点へ統合する。
解決済み争点は、新しい証拠、新しい前提、異なる具体的破綻条件、未評価の適用範囲が示されない限り再開しない。

## finding lifecycle

各 finding を個別に識別し、次の要素を意味的に区別して追跡する。

| 要素 | 内容 |
|------|------|
| 主張 | finding が主張する判定内容 |
| evidence | 判定を支える証拠、参照先 |
| assumptions | finding が依存する前提条件 |
| scope / applicability | 対象案のどの部分、要件、設計、判断に対するものか |
| falsification condition | どのような条件が示されれば finding を撤回、限定、修正するか |
| 現在状態 | 起原型、審議中、合意候補、撤回、限定合意、ユーザー質問中、完了のいずれか |
| 直近 disposition | Reviewer の再評価結果（撤回、維持、限定、修正、部分合意、解決不能） |
| 解決根拠 | finding が閉じた場合の成立根拠または撤回根拠 |
| duplicate 関係 | 他 finding との重複、統合元、統合先の関係 |

### 状態遷移の主流

finding の状態遷移の主流は `起原型 -> 審議中 -> 合意候補 -> convergence audit -> 完了` である。
審議中からは撤回、限定合意、ユーザー質問中へ分岐でき、ユーザー質問への回答後は影響を受ける争点から審議を再開する。

### 永続 schema 非導入

finding 状態は審議中の一時状態とし、新しい正規 artifact または永続 schema を導入しない。
具体的 field 名、保存形式、内部データ構造は配布スキルの実装詳細とする。

### finding 識別と duplicate 判定

複数 stream や複数 round で生成された finding について、同一実質の finding を duplicate として統合する。
duplicate 判定は主張、evidence、assumptions、scope の意味的照合で行う。
表面的に類似していても falsification condition または scope が異なる finding は独立した finding として扱う。

## 審議状態の保存形式（実装詳細）

審議状態の物理的保存形式、スキーマ、最大ラウンド数、並列数、タイムアウトは Design 所有対象外とし、配布スキル実装へ委譲する。

本プロトコルは次の実装詳細を規定しない:

- 審議状態の保存先（インメモリ、ファイル、データベース等）
- 争点、finding、反証、合意候補のデータスキーマ
- 審議の最大ラウンド数、最大争点数
- Reviewer、Reviewee の並列起動数
- 各手続きのタイムアウト

これらは配布スキルの実装が AGENTS.md、実行環境の制約に従い決定する。

## 呼出元との契約

本プロトコルは本 Skill が正規所有する caller integration 共通契約（SKILL.md「caller integration 共通契約」節）に従う。
共通契約の正規所有者は SKILL.md「caller integration 共通契約」節であり、本節は審議プロトコル実装の観点から手続きを所有する。

### 再 review の発動と停止

審議プロトコル内の争点再開条件（「争点状態遷移」節）と caller integration 側からの再 review 発動条件は同一基準に従う。
呼出元は finding 反映の結果、review 対象の意味内容が変更され、新たな本質的争点が生じ得る場合にのみ再発動する。
新証拠、新前提、異なる failure condition、未評価範囲のいずれも伴わない同一 finding の再起票をしない。

再 review の停止条件は次の4点とする。

1. 新しい本質的 finding がないこと
2. 新たに提示された finding が全て撤回、解決、限定合意のいずれかで処理済みであること
3. 残った争点がユーザー判断を必要とするため既存の HITL または blocker 扱いへ移行したこと
4. 変更後も候補の意味内容が変化しておらず、再 review の対象がないこと

### 呼出失敗時の取扱い

本プロトコルの実行前、実行中に起動異常、timeout、スキル不在が発生した場合は silent skip を禁止する。
審議プロトコルは結果を返せない旨を呼出元へ明示し、呼出元は従来フローと既存 QG/HITL を維持する。
プロトコル内部のリトライ、復旧は審議状態の物理的保存形式（「審議状態の保存形式（実装詳細）」節）に属し、本節の対象外とする。
