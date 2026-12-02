# Design 三層構造の整合性検出と acceptance-criteria 順位検証

REQ 構造レビュー（req-structure-review.md）から分割した Design 三層構造の整合性検出（検出シグナル、判定ルール）と HOW 除去後の acceptance-criteria 順位検証（検証手順、残余 violation の高頻度パターン）である。

## Design 三層構造の整合性検出

Design は 3 層構造（commands、skills、workflows）を持ち、横断 Design（workflows）は個別 command/skill の現在動作を含まない。
これに違反する配置を検出する。

### 検出シグナル

| 観点 | 検出対象 | 推奨アクション |
|------|----------|----------------|
| 横断 Design 中の個別動作 | workflows Design に個別 command または skill のみに適用される手順、ステップ、判定表が含まれる | 該当 command/skill Design へ移送（`MOVE`） |
| 個別 Design 中の横断契約 | command Design または skill Design に複数 command/skill をまたぐ契約が含まれる | 横断 Design へ移送（`MOVE`） |
| 旧 grab-bag Design 残存 | docs 配下の Design 文書（基盤Designドメイン直下）に複数関心事が混在 | 関心事別 Design へ分割（`SPLIT`） |

### 判定ルール

- 個別 Design は1コマンドまたは1スキルの現在動作のみを記述する。
- 複数コマンド/スキル間の契約（委譲、キャプチャ境界、Wave モデル等）は `workflows/` に配置する。
- `docs/designs/{foundations,responsibilities,quality,integrity,local,authoring}/*.md` 直下の Design は基盤 Design（system/document-type-responsibilities/patterns/design-principles 等）のみとし、command/skill 固有の動作は含まない。

## HOW 除去後の acceptance-criteria 順位検証

機械的（単パス）な HOW 除去を実施した後、完了条件（acceptance criteria）順位で再検証を行う。
前工程で機械的に HOW を除去しても残余 violation が残る場合がある（Wave 4 学習: 8件の残余 violation を検出）。

### 検証手順

1. **完了条件の展開**: Issue の完了条件、REQ の必達要件を受け入れ基準単位に展開し、優先順位をつける
2. **順位順の検証**: 高優先度の完了条件から順に、REQ ファイル、配布物、Design を照合し、HOW 残存、ID 残留、責務混入がないか確認する
3. **残余検出時**: 機械的除去で見逃されたパターン（複数行にまたがる HOW 記述、文脈依存の ID 参照、間接的なスキル名直参照等）を検出事項候補として出す

### 残余 violation の高頻度パターン

| パターン | 例 | 検出観点 |
|----------|----|----------|
| 複数行にまたがる HOW 記述 | ステップ番号参照が別段落に分散 | `MOVE` |
| 文脈依存の ID 参照 | 「当該 REQ」等の代名詞的参照 | `MOVE` |
| 間接的なスキル名直参照 | `agentdev-xxx` を要件文中に埋め込み | `MOVE` |
| 旧名称の残存 | diagnostics → inspect 改名前の名称 | `DRIFT` |
| CLI 詳細の抽象化漏れ | コマンドライン引数、フラグ詳細 | `MOVE` |
| ファイルパスの直接参照 | source path 等の実装パス | `MOVE` |

機械的除去の単パスでこれらを完全に捕えられないため、acceptance criteria 順位による再検証を必ず実施する。
