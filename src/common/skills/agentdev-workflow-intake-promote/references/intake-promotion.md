# Intake Promote 詳細手順

intake-promote が `.agentdev/backlog/intake/inbox/` 内の item を review、分類、整形、振り分けする際の詳細手順を定義する。
親エージェントは分類確定、保存、移動、commit、push、完了報告を担当する。
サブエージェントへ委譲する場合は item 読解、分類候補、根拠、capture 候補の抽出のみを依頼する。

## Inbox 確認

1. `.agentdev/backlog/intake/inbox/` 内のファイル一覧を取得する。
2. item 数をカウントする。
3. inbox が空の場合はその旨を報告して終了する。
4. 各 intake item を読み込み、内容を把握する。

## Review 観点

各 item を以下の観点で評価する。

- 観測内容の妥当性、重要性
- 影響の程度
- 対応の緊急度、優先度
- 既存要件、仕様との関連
- 対応方針の方向性
- intake ではなく learning に分けるべきか

評価は固定軸・点数採点を設けず、評価根拠を意味記述する。上記の観点は意味評価で考慮する観点の例であり、対象に応じて動的に選択する。点数付けを行わず、観点の全項目実行を評価の成立条件としない。

## 昇格の入口フィルタ（Anti-Bloat Gate）

intake item の採用・昇格では、LLM の確率的な見落とし・手順抜け・単発の環境揺らぎを、プロンプトを変更する昇格の根拠から棄却する。プロンプトを変更する昇格には、構造的欠陥または複数回の再現の証拠を必須とする。
プロンプトへ統制を追加する提案は、決定論的なコード・スクリプト・型・テストによる機械強制、ハーネス設定への委譲、不可逆リスクに限ったプロンプト記述の順で対策を比較し、プロンプトへの注意書きの追加だけを対策とする提案は棄却する。
プロンプトへ制約を追加する提案には、既存記述の簡素化・置換によってコンテキストの増大を抑える検討を必須とする。
Delta-Only の昇格フィルタ: 世の中の標準仕様、公式ガイド、モデルが既に保持する一般論の再記述や翻訳コピーをプロンプトやスキルへ追加する提案を、採用・昇格の対象から棄却し、ADF 固有の契約と境界の差分のみを採用対象とする。該当する item は「却下」に分類し、却下理由に Delta-Only への該当を記録する。注意書きの追加だけを対策とする提案の棄却と同じ入口フィルタとして適用する。

learning 分岐は `agentdev-workflow-case-run` の intake/learning 境界判定を参照する。
具体的な修正対象がなく再発防止知見のみの場合は learning に委ねる。

## 分類提示形式

分類結果は採用/ 保留/ 却下で提示する。

```markdown
## Findings / Capture候補

| # | タイトル | 分類 | 後続 | 備考 |
|---|----------|------|------|------|
| 1 | ... | 採用 | backlog-review | ... |
| 2 | ... | 保留 | - | ... |
| 3 | ... | 却下 | - | ... |
```

## ユーザー確認

1. 各 item の分類と理由を提示する。
2. ユーザーの追加コンテキストを受け付ける。
3. 分類の修正指示を受け付ける。
4. ユーザーの明示的な承認なしに保存、移動へ進まない。
5. 全 item の分類が確定するまで対話を継続する。

## 採用 item 整形

1. 観測内容、影響、課題を整理する。
2. backlog-review が分析しやすい形式に構造化する。
3. 既存要件との関連、差分を明記する。
4. 複数 item を束ねる場合は統合内容を整理する。
5. 成果物は `.agentdev/backlog/intake/promoted/` 直下にフラット配置する。
6. 成果物の frontmatter に route や status を記録しない。

## 保存と振り分け

1. `.agentdev/backlog/intake/promoted/` が存在しない場合は作成する。
2. ファイル名は `YYYY-MM-DD-{topic-slug}.md` とする。
元 item 名を維持するか、束ねた内容に応じた名前にする。
3. 採用 item の元 inbox item は削除する（`.agentdev/backlog/intake/archive/promoted/` への移動は行わない）。
4. 保留 item は `.agentdev/backlog/intake/inbox/` に残す。
5. 却下 item は即時削除する（`.agentdev/backlog/intake/archive/rejected/` への移動は行わない）。
reject 時の commit message に却下理由を含める（監査証跡の補強）。

## Git 永続化

1. `git pull --ff-only` を実行する。
2. pull が失敗した場合は構造化エラーメッセージを表示して停止し、自動解消しない。
3. `git diff --name-only` で `.agentdev/backlog/intake/` 配下の変更ファイルを確認する。
4. 変更なしの場合は commit/push せず、完了報告で「変更なし」と報告する。
5. 変更ありの場合、`git add` は `.agentdev/backlog/intake/` 配下の変更ファイルのみを対象とする。
6. commit message は採用・保留のみの場合 `chore(agentdev): review and promote intake items` とする。
reject item を含む場合は当該 item の却下理由を commit message に含める（監査証跡の補強）。
7. `git push` を実行する。
8. push が失敗した場合は構造化エラーメッセージを表示し、完了扱いにしない。

## adversarial-review 候補判断と内部手続き（intake-promote）

本節は intake-promote における adversarial-review 候補判断と内部手続きの参照実装を提供する。
正典は `intake-pipeline` Design「adversarial-review 候補判断と内部挿入」節であり、本ファイルは Design を補完する実行手続きのみを保持する。

### 候補判断基準

候補判断は STEP-1（classification）で暫定分類表を生成した直後に行う。
判断基準は Design「候補判断基準」節が正である。

- 暫定分類の意味的完成度: 各 item の採用/保留/却下、変更種別、根拠が STEP-1 の暫定分類表で提示済みであること
- review 対象の存在: 暫定分類結果のうち、意味的争点（分類の妥当性、変更種別の適合、優先度、後続ルートの適切さ）を持ち得る item が少なくとも1件存在すること

### 内部手続き

| 項目 | 内容 |
|---|---|
| 候補確定位置 | STEP-1（classification）で暫定分類表を生成した直後。暫定分類表が生成された時点 |
| 呼出タイミング | STEP-2（review）で実施し、STEP-3（HITL）開始前に完了する。暫定分類をユーザへ提示する前 |
| 結果反映先 | intake-promote 本体。accepted finding を暫定分類表へ反映し、反映後の分類を STEP-3 へ渡す |

### 呼出失敗時の扱い

adversarial-review の呼出失敗時（スキル不在、起動異常、timeout 等）は silent skip を禁止する。
intake-promote は利用不能を報告した上で従来フローと既存 QG/HITL を維持する。
呼出失敗を理由に暫定分類を自動承認、自動棄却、または既存 QG を飛ばしてはならない。

### 参照契約

挿入境界、発動条件、戻り先は intake-promote command Design「adversarial-review 挿入境界（intake-promote）」節が正であり、共通契約（任意性、副作用禁止、accepted finding 反映責務、再 review 条件、停止条件、呼出失敗時取扱い）は共通配布 Skill `agentdev-adversarial-review`「caller integration 共通契約」節が正とする。
本ファイルはこれらを再定義しない。

