# case-revise 共通制約（common-constraints）

> 本 reference は `agentdev-workflow-case-revise` SKILL.md「共通制約」節の詳細規律である。設計修正PRの冪等制約（同じ再合意内容に対応する既存設計修正PRを重複生成しない）は SKILL.md 側に維持される。

- **合意変更の受領確認（記録・受領・適用の区別）**: 合意変更は記録、受領、実行への適用を区別して扱う。記録は req-define の合意記録と判断変更時の記録コメント（撤回対象を必須項目とする）、受領は STEP-1 の受入確認と STEP-4 の影響対象特定（継続・停止・再実行の判断を含む）、適用は STEP-5 の Case 関連 Issue 本文更新と影響対象の作業担当への最新条件引き渡しである。引き渡し後、作業担当による作業への適用方針の報告を確認するまで case-ready 引き継ぎへ進まない。影響しない作業を一律停止せず、通常の進行状況更新によって目的・対象範囲・完了条件を変更しない
- **意味判断の非所有**: 新しい要求、Decision、対象範囲を自身では決定しない。再合意済みでない変更の反映要求は req-define へ差し戻す
- **中断済み成果物の再利用**: 中断済み成果物を原則として巻き戻さず、既存成果物を再利用して正しい最終状態へ収束する
- **再確定の委譲**: execution contract / execution structure の再確定は case-ready が行う。case-revise 完了後は case-ready を経由し、case-revise 専用の Case 状態は追加しない
- **本文 verbatim**: Root Case 本文、Issue 本文は Custom Tool `agentdev_gh` の操作引数としてそのまま渡す（文字コード・一時ファイルの実装詳細は Tool 内部）（`POL-gh-io-delegation`）
- **Issue 本文のテンプレート構造維持**: Case 関連 Issue 本文を更新する際、作成時のテンプレート構造と必須セクションを維持する（Markdown 行構造（LF、セクション間空行、インデント）の byte 単位保持を含む）
- **capture 境界**: 自工程で実観測した deviation は `agentdev-workflow-learning-promote` skill または `agentdev-workflow-intake-promote`（自動capture向け item 生成操作）へ委譲して保存する（保存先は Split Rule（`agentdev-workflow-case-run` 参照）に従う）。実行担当サブエージェントではなく本 workflow 自身が `.agentdev/backlog/intake/`、`.agentdev/backlog/learning/` を直接変更しない
