# QG-1 検査観点 6〜12

QG-1 Definition Integrity Gate の検査観点 6〜12 の判定基準である。親文書は qg-1-definition-integrity.md である。

### 6. REQ/Design 配置判定

要件行候補が REQ に記述すべき外部契約、状態要件であるか、Design、rule catalog、command reference 等に配置すべき詳細、内部パラメータであるかを判定する。
判定基準は `agentdev-workflow-req-define` の REQ/Design 境界判定基準（-069, -055）に従う。

- **fail**: REQ に記述すべき外部契約、状態要件（公開 command 名、ドメイン状態の位置づけ、接続契約、安全境界等）が Design 等にしか配置されていない。または Design 等に配置すべき詳細、内部パラメータ（schema field、enum 値一覧、判定表、内部アルゴリズム等）が REQ 要件行を専有している。
- **warn**: 安定契約例外の適用境界が曖昧な候補がある。REQ/Design 両方に要約と詳細を分割すべき候補が未整理。
- **pass**: 各要件行が REQ/Design 境界判定基準に適合し、安定契約例外が必要な箇所は REQ に要約、Design 等に詳細が分割されている。

### 7. Design 候補分離の妥当性

Design 等に配置すべきと判定された要件行候補が、ドラフトの `## Design候補` 補助セクションと `draft-meta.spec-candidates`（SC-ID、content、intended_spec、classification、source）に分離されているか。
各 Design 候補に想定配置先 Design と分離根拠（該当種別）が記録されているか。

- **fail**: Design 等に配置すべき要件行候補が REQ 要件行に残留している（Design 残留）。または Design 候補に想定配置先 Design、分離根拠が未記録。
- **warn**: 安定契約例外の適用境界が曖昧で、Design 候補と REQ 要件行の振り分けが判断余地のある候補がある。
- **pass**: Design 候補が全て `draft-meta.spec-candidates` に分離され、各候補に想定配置先 Design と分離根拠が記録されている。安定契約例外は REQ に要約として残されている。

### 8. SPLIT 予兆の記録

既存 REQ を APPEND/UPDATE 対象とする場合、または生成ドラフトで SPLIT 候補を評価した場合、`draft-meta.split-forecast`（target、metrics〔補助情報〕、signals〔意味的根拠〕、assessment、proposal）が記録されているか。
SPLIT 要否の判断は担当エージェントの自律的意味評価で行い、機械的な点数・閾値・合計点による判定を行わない。

- **fail**: 検出したシグナルの累積または深刻な単一シグナルから SPLIT 候補と評価すべき状況があるのに `draft-meta.split-forecast` が未記録。
- **warn**: split-forecast は記録されているが proposal に基づくユーザー提示への応答が未確認。
- **pass**: SPLIT 予兆がない、または split-forecast が記録され SPLIT 要否の提案がユーザーに提示されている。

### 9. auto_gate完全性

要件doc draft の `auto_gate` フィールドが、req-define の完了条件として妥当に設定されているか。
`auto_ready:false` の場合は `stop_reasons` が記録され、かつユーザー承認（合意による解消、または明示的な false 選択）が得られているか。
未確定内容抑止（決定的マーカー検査 + 意味判定の組み合わせ）が `agreed_items`/ `artifact_actions` へ適用済みか。

未確定内容抑止適用時の検査内容:
- **決定的マーカー検査**: `agreed_items`/ `artifact_actions` 各 `content` に `TBD`/`TODO`/`未定`/`後続工程で確定`/`case-run で確定` の5マーカーが含まれないか。引用・禁止事例（例: 「TBD を残さないこと」）としての言及は検出対象外とする
- **意味判定の併用**: 必須フィールド欠落、曖昧要件、測定不能条件に該当するエントリがないか
- **stop_reasons 記録**: 抑止時に該当 AG-ID または ACT-ID と理由が `auto_gate.stop_reasons` へ記録されているか

- **fail**: `auto_gate` フィールドが不在、または `auto_ready:false` で `stop_reasons` が空。未確定内容抑止対象（未確定マーカー、必須フィールド欠落等）が `agreed_items`/ `artifact_actions` に残るのに `auto_ready: true` となっている。
- **warn**: `auto_ready:false` で `stop_reasons` が記載されているが、ユーザー承認（合意による解消、または明示的 false 選択の `conflict_resolutions` 記録）が未確認。
- **pass**: `auto_ready:true`（未確定内容抑止の決定的マーカー検査と意味判定をいずれも通過）、または `auto_ready:false` で `stop_reasons` がユーザー承認済み（`conflict_resolutions` 記録済み）。

### 10. test_strategy 3要素完全性

要件doc draft の `test_strategy` セクションに含まれる各項目が、verification（検証手順）、pass_criteria（合格基準）、on_failure（不合格時の処置）の3要素を完全に保持しているか。

- **fail**: test strategy 項目のいずれかが3要素のいずれかを欠落している。on_failure（不合格時の処置）を持たない検証項目が test_strategy に含まれている。
- **pass**: `test_strategy` セクションが不在（test strategy を定義しない要件）、または全項目が3要素を完全に保持している。

### 11. 受け入れ条件存在

要件doc draft が受け入れ条件（acceptance criteria）を少なくとも1件含むか。
受け入れ条件は `test_strategy` セクションの各項目、または要件doc 内の明示的な合格基準として記載される。

- **fail**: 受け入れ条件が0件（要件doc に受け入れ条件が一切記載されていない）。
- **pass**: 受け入れ条件が1件以上存在する。

### 12. リスク→test strategy 投影完全性

変更誘発境界リスク分析（dependency boundary、client/server boundary、execution boundary、build/runtime boundary、environment propagation boundary の 5観点境界）が導出した case-specific risk が test strategy へ投影されていること（change → risk → verification obligation → test strategy の変換経路の完全性）を検証する。
新規ゲートは作らず、本 Gate の検査観点の拡張として実施する。

- **fail**: 5観点境界の確認記録が不在。または導出済み case-specific risk に対応する test strategy 項目が存在しない（変換経路の連鎖が途切れている）。
- **warn**: case-specific risk は test strategy へ投影されているが、観点名と検証手順の対応づけが曖昧な項目がある。
- **pass**: 5観点境界の確認が記録されており、case-specific risk が不在の場合は5観点確認の記録のみで充足、存在する場合は各 case-specific risk に対応する test strategy 項目が存在する。
