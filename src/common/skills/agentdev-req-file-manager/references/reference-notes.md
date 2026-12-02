# 参考文献

## 参考文献


SKILL.md 本文から遅延読み込みされる詳細資料である。
各ファイルの冒頭に本文への文脈宣言を備える。

| ファイル | 内容 |
|----------|------|
| [references/numbering-and-validation.md](numbering-and-validation.md) | REQ番号採番、要件行ID、REQ-ID 安定ID、ファイル配置、frontmatterバリデーション、分類ゲート、HOW 除去後の acceptance criteria 順位検証、移行・統合時の番号空間衝突チェック（前置） |
| [references/create-append-update-flow.md](create-append-update-flow.md) | CREATE/APPEND/UPDATE 操作モード、状況判定、APPEND/UPDATE判定フロー、廃止宣言 APPEND の precedent 利用、機械置換手順の3段階適用と参照検査観点（参照実在確認、変動値分離） |
| [references/matching-and-merge.md](matching-and-merge.md) | 既存REQ照合方法論、整合性チェック、関連情報管理、マージ競合対応パターン |
| [references/restructure-operations.md](restructure-operations.md) | 構造再編（分割・統合・項目移動）の許可条件、再編操作の種類と既存モード構成、要件行移動の識別子規則、適用前検証（識別子衝突・移動先不明・項目重複）、適用後検証（内容保全・参照整合・インデックス整合）、部分失敗からの再開 |
| [references/save-procedure.md](save-procedure.md) | 保存内部責務の詳細手順（分類ゲート検査、文書分類適合確認、REQファイル操作、Decision ファイル操作と related_reqs 初期保存、インデックス/ハブ更新、リモート同期と hash 検証、RU パス保存禁止） |
