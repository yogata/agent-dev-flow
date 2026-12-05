# REQ 関連カテゴリの詳細（廃止残置・境界違反・粒度過小）

> **文脈**: 本ファイルは docs 横断診断（`agentdev-workflow-inspect-docs` の公開知識節）のカテゴリのうち、REQ 体系に関わる 3 カテゴリ（廃止 REQ/Design 由来記述残置、REQ/Design 境界違反、REQ 粒度過小）の横断スキャン詳細を定義する。
> カテゴリ一覧とルーティングの入口は [diagnostic-categories.md](diagnostic-categories.md) である。

## 廃止 REQ/Design 由来記述残置

活性文書（現行 docs/、配布物）に retired REQ/Design ID をソースとした記述が残置していないかを横断的にスキャンする。
活性 REQ/Design（現行セット）への言及は対象外とする。

### 横断スキャン対象

| 対象 | 理由 |
|------|------|
| `docs/requirements/<**/*>.md`（retired/ 配下は除く） | 現行要件の参照整合性保持 |
| `docs/decisions/<**/*>.md` | 現行 Decision の参照整合性保持 |
| Design ファイル群 | 現行 Design の参照整合性保持 |
| ガイドファイル群 | ガイドの参照整合性保持 |
| agentdev command 群 | 配布物の ID 汚染検出（利用者向け） |
| agentdev skill 群 | 配布物の ID 汚染検出（利用者向け） |

`docs/requirements/retired/` 配下、要件マッピング表は履歴保持のため対象外とする。

### 横断スキャン観点

- retired REQ/Design ID の一覧を `retired REQ ディレクトリ`、`retired Design ディレクトリ` 等から収集する
- 収集した ID をキーに活性文書を横断検索する
- 「現行判断の根拠」として使われている言及を high severity 候補としてルーティングする
- 履歴参照、移行履歴説明目的の言及は対象外とする（文脈で判定）

詳細な検出パターン、配布物 ID 汚染の判定ルール、配布物統合性検査は REQ 構造診断（`agentdev-workflow-inspect-docs` の公開知識節、references/req-structure-review.md）が所有する。
docs 横断診断の横断スキャンはルーティング対象の特定のみを行う。

## REQ/Design 境界違反

現行 REQ の要件行に Design 分離基準違反（HOW 詳細、内部パラメータ）が残留していないかを横断的にスキャンする（document-model Design Separation Criteria 準拠）。

### 横断スキャン観点

- 現行 REQ の要件テーブル行を優先して確認する
- 要件行が Design、rule catalog、command reference、skill reference、test docs に置くべき詳細（HOW）を主たる文意としているかを判定する
- 具体名・パス・値の存在だけを根拠に違反と判定しない。公開入口、対応対象、安全境界、安定外部契約に該当する具体名を含む要約は REQ に残すことを認める
- 安定契約例外候補（公開 command 名、公開入口、ドメイン状態の位置づけ、外部接続契約、安全境界、停止条件の大枠）に該当する可能性がある場合は確信度を下げる

### 安定契約例外候補

次の要素は安定契約（外部公開が必要）に該当する可能性があり、例外として扱う。
確信度を medium/low に下げ、根拠に例外候補を明記する。

- 公開 command 名（`/agentdev/*`）
- ドメイン状態の位置づけ（`.agentdev/` 配下の構造要素）
- 外部接続契約（委譲、入出力、ライフサイクル境界）
- 安全境界、停止条件の大枠

例外判定の SSoT は document-model Design（extension 経由で参照）。
REQ 構造診断は例外候補の抽出と確信度調整のみを行う。

### ルーティング先

検出シグナルの詳細カタログ（schema field、enum 値一覧、route 判定表、file pattern、template variant、report format、内部アルゴリズム、作業履歴、実装パラメータ等）、判定ルール、出力 schema は REQ 構造診断（`agentdev-workflow-inspect-docs` の公開知識節、references/req-structure-review.md）の MOVE 観点が所有する。
docs 横断診断の横断スキャンはシグナル候補を抽出し、ルーティングする。

## REQ 粒度過小

1 つの現行 REQ に複数の独立した関心が混在し、分割が適切かを横断的に診断する（SPLIT 観点の横断適用）。

### 横断スキャン観点

- 複数 REQ を横断比較し、関心の重複、境界の曖昧さを検出する
- 1 REQ に複数の関心対象、複数成果物種別、複数 command family、複数 lifecycle 段階が混在していないかを走査する
- 要件行数、関心分類数、成果物種別数の定量化は補助情報として計上し、SPLIT 要否の判断は REQ 構造診断（`agentdev-workflow-inspect-docs` の公開知識節）が正規所有する意味評価で行う

### ルーティング先

SPLIT 観点の判定ロジック、シグナルの意味評価、出力 schema（7フィールド）は REQ 構造診断（`agentdev-workflow-inspect-docs` の公開知識節、references/req-structure-review.md）が所有する。
docs 横断診断の横断比較はシグナル候補抽出とルーティングのみを行う。
