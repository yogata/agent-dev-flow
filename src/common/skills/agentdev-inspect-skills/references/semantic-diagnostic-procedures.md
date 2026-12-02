# 意味的診断の手順と誤認パターン

意味的診断観点の判定基準（semantic-diagnostic-perspectives.md）から分割した診断手順と誤認パターンの対照である。

## 診断手順

### 1. 対象配布物の特定

`.opencode/commands/agentdev/`、`.agents/skills/agentdev-*/` 配下の配布物を対象とする。
関連する template / reference / script も必要に応じて含める。
`src/common/tools/agentdev-gh/local/`（ローカル版 Local 実装 Tool）は別系統として扱うが、標準版との契約一致性を確認する場合は対象に含める。

### 2. 意味的重複の検出

複数配布物を横断し、同一の契約・手順・判定基準の重複を探す。検出時は以下を確認する:

- 重複している契約・手順・判定基準の特定（入力、出力、エラー扱い、前提、後続等）
- 正規な定義元の候補の特定
- artifact-responsibilities Design の重複許容基準への合致性（後述「重複許容例外」）
- 合致する場合、正の情報源が明示されているか

### 3. 意味的矛盾の検出

Command と参照先 Skill の対応箇所を突き合わせ、工程・状態・責務・停止条件の意味差異を検出する。
委譲契約記述の一致性、結果状態の定義一致性、失敗時の扱いの一貫性を確認する。

### 4. 正規な定義元からの逸脱の検出

各配布物の記述が artifact-responsibilities Design のマッピングに照らして正規な定義元に置かれているかを確認する。
責務越境（Command に Skill 要素、Skill に Command 固有手順、Template / Script の責務越境等）を検出する。

### 5. セマンティクス欠落の検出

参照・委譲・抽象化の箇所で、必要な契約要素（入力・前提・停止条件・適用境界・出力等）が欠落していないかを確認する。
公開契約の網羅性を確認する。

### 6. 検出事項の報告

検出した事項を各診断分類で報告する。
Recommended route は対象配布物の種別（`command` / `skill` / `references` / `template` / `script`）と修正方向（正規な定義元への移送、差分への置換、欠落契約の補充等）による。

## 誤認パターンと診断分類

| 検出パターン | 例 | 診断分類 |
|---|---|---|
| 手続き契約の重複定義 | 複数 Skill で「Issue 作成」手続きの入力・出力・エラー扱いが重複し、正の情報源が明示されていない | semantic-duplication |
| 判定基準の重複 | 複数ファイルで同一の名前付け規則、分類閾値が再定義されている | semantic-duplication |
| 操作手順の重複 | 複数 Skill で同一の git / gh 安全手順が再記述されている（operation Skill への参照で足りる） | semantic-duplication |
| 状態名の意味矛盾 | Command の `completed` 状態と Skill の `completed` 状態が異なる結果を意味する | semantic-contradiction |
| 委譲境界の食い違い | Command が委譲すると主張する処理を Skill 側が受け持っていない、あるいはその逆 | semantic-contradiction |
| 停止条件の矛盾 | Command は `failed` で即停止するが、Skill は `failed` 後のリカバリを前提とする | semantic-contradiction |
| Command に Skill 要素越境 | 配布 Command に複数 Command で再利用される判断基準・分類が埋め込まれている | canonical-definition-deviation |
| Skill に Command 固有手順越境 | Skill 本文に特定 Command の Phase 名・Step 番号が記述されている | canonical-definition-deviation |
| Template にロジック越境 | Template に分岐・判定が含まれ、Script または Skill の責務を越境している | canonical-definition-deviation |
| Script に宣言ルール越境 | Script に再利用可能な宣言的ルール・判断基準が含まれ、Skill の責務を越境している | canonical-definition-deviation |
| REQ/Decision/Design 内容の配布物再定義 | REQ で正規化されるべき契約・分類が配布物に再定義されている | canonical-definition-deviation |
| 参照の前提欠落 | references への参照があるが参照元で前提文脈が記述されない | semantic-contract-missing |
| 適用境界不明確 | Skill が `USE FOR` / `DO NOT USE FOR` を持たず、適用境界が不明確 | semantic-contract-missing |
| 結果状態の定義欠落 | 委譲契約で success / blocked / failed 等の結果状態が定義されていない | semantic-contract-missing |
| 公開契約の一部欠落 | 公開目的、入力、出力、停止条件、永続成果物、委譲接続点のいずれかが欠落 | semantic-contract-missing |
