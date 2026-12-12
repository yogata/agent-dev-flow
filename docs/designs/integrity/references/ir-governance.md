---
title: IR 存在条件と governance gate
status: accepted
created: "2026-12-03"
updated: "2026-12-03"
---

# IR 存在条件と governance gate

> 本ファイルは ../integrity-contracts.md（整合性契約）から分離した単一トピックの詳細である。契約の位置づけと適用範囲は親 Design を正とする。

## IR 存在条件モデル（DEC-013）

DEC-013（AG-008 tombstone 廃止、AG-009 lifecycle/enforcement/baseline_status 簡素化）を適用し、IR の状態モデルを「現存 IR = 現行 = executable detector」へ統一した。
IR は実行可能な統制に限り、履歴のみを残すファイルは保持しない（DEC-013）。
識別子の再利用禁止は `foundations/numbering-policy.md` が保持し、履歴性は Git で担保する。

### 8 項目存在条件

現存 IR は次の8項目存在条件をすべて満たす場合にのみ現行成果物として存在できる。
detector 関数の専有は必須ではなく、invariant ごとの到達性が追跡可能で回帰証拠が存在すれば他 IR との detector 共有を許容する。
既存であることのみを KEEP の根拠としない。

1. canonical basis（REQ/Decision/Design のいずれか）
2. invariant（検出すべき不変条件）
3. executable detector（専有または共有）
4. regression test
5. execution route（docs-check / CI / 保存工程の正規実行経路から到達可能）
6. finding route（検出事項の対応経路）
7. 他 IR 非包含（独立 invariant を持つ）
8. severity / gate_level 実行可能性（AG-009 決定7、実行中の IR に対する独立軸として維持）

`severity` と `gate_level` は独立した属性とする（REQ-036-022）。

### 非実効 IR の禁止

detector 不在、部分実装、test 不在、到達不能、finding 未接続の IR を恒久的な現行 IR として許容しない。
必要な invariant は IMPLEMENT、不要な場合は DELETE/MERGE とする。

### 関連 Design

- `integrity-rule-catalog.md`: IR スキーマ（DEC-013 適用後の12 field）
- `rule-ownership.md`: 所有権マトリックス
- `foundations/numbering-policy.md`: 欠番管理、識別子再利用禁止
- `foundations/document-model.md`: IR frontmatter フィールド定義

## baseline 分類・免除機構の撤廃（REQ-010-074/079、Epic #4126 Phase 4）

baseline による既知/新規分類（旧 finding-baseline 分類）、恒久免除レジストリ（baselines/exemptions.json）、NG baseline・IR-055 baseline による免除管理・delta 運用は撤廃済みである。
検出違反は全件を新規扱いで報告し、免除せず対象ファイル側の直接修正で即時解消する（REQ-010-079、REQ-010-082、REQ-010-084）。
IR-055・IR-059 の検出器自体は存続する（baseline 運用のみ撤廃済み）。

## 新規 IR 登録 gate（TS-020）

新規 IR 登録時に次の2種 gate を適用する。
区別は `enforcement_mode` 非依存、blocking/non-blocking で判定する。

### (a) IR 存在資格 gate（全新規 IR 対象、hard）

全新規 IR は次の5要素の同時成立を必須とする。

1. canonical basis（REQ/Decision/Design のいずれか）が存在する
2. invariant（検出すべき不変条件）が明文化されている
3. executable detector（専有または共有）が実装されている
4. regression test が存在する
5. execution route（docs-check / CI / 保存工程の正規実行経路）から到達可能である

いずれか1要素でも欠ける場合は新規 IR 登録を認めない。
既存 IR に対しても8項目存在条件（前述）が要求されるため、(a) は新規登録時の初期 gate として機能する。

### (b) hard governance 追加 gate（blocking hard-control IR 対象、hard）

blocking hard-control IR（command 完了をブロックし得る strict severity の IR）は、(a) に加えて DEC-001 決定4「新規統制追加原則」の7条件立証を必須とする。
非 blocking IR（heuristic / observation、または blocking しない strict）は (b) を不要とする。

DEC-001 決定4 の7条件:
1. 新規統制が既存統制と重複しないこと
2. 新規統制が既存統制を置換しないこと（置換の場合は元統制の廃止手続きを伴う）
3. 削除/統合/interface 縮小を優先すること
4. ユーザー安全性に関わる必須の制約であること
5. 機械的検証可能であること（意味判断を要しない）
6. 運用コストが便益を上回らないこと
7. 例外条件、false positive 抑制方式が文書化されていること

### gate 実施手順

新規 IR 登録時に `integrity-rule-catalog.md`「新規カテゴリ追加判定フロー（REQ-010-005）」へ従い gate を実施する。
catalog エントリ追加前に (a) を、blocking IR の場合は (b) も確認する。
gate 不合格の場合は新規 IR 登録を取り下げ、必要なら別途 backlog で提起する。





## 一時検査 registry

一時移行検査（migration residual 等）は原則として恒久 IR とせず、期限/終了条件を持つ別種検査として扱う。
別種検査の所在は対象 Design または migration plan 配下とし、終了条件監視機構（期限超過警告、または docs-check 等の既存鮮度監視経路の拡張）を規定する。

### 別種検査の要件

| 項目 | 内容 |
|---|---|
| 配置先 | 対象 Design の `## Migration checks` 等の独立セクション、または `.agentdev/migration-plans/` 配下 |
| 終了条件 | 期限（例: ドメイン再編完了後2四半期）、または状態条件（例: 対象参照の新規発生件数が閾値以下） |
| 監視機構 | docs-check、または対象 Design での定期確認手順 |
| 廃止手順 | 終了条件達成後、別種検査を廃止し catalog/実装から除去する |

継続的再発防止価値がある場合のみ恒久 IR へ昇格する。
昇格時は新規 IR 登録 gate（前述）を適用する。

### 旧 obsolete-spec-path ルール（削除済み）

旧 obsolete-spec-path ルール（obsolete-spec-path-after-domain-split）は Epic #4126 Phase 4（OU-004）で削除された。一時移行検査 registry の Phase 3 §7.2 判定（現状維持＝恒久 IR 扱い）は撤廃後の実態に従うものではない。


## catalog ↔ 実装双方向同期運用（REQ-010-003/004）

[integrity-rule-catalog.md](../integrity-rule-catalog.md) と `検証エンジン cli.ts（旧 check_integrity.ts は rules レジストリへ分割統合、DEC-065 決定3）` 実装は双方向同期運用を行う。同期ルール:

| イベント | catalog 側の処理 | 実装側の処理 |
|---|---|---|
| 整合性ルール削除 | 該当 IR エントリを catalog から削除する | 実装と現行参照も削除する |
| 実装削除 | 該当 IR エントリを catalog から削除する | - |
| 実装復活 | 復活時は新規 IR 登録 gate を再適用する | - |
| 新規ルール追加 | 新規 IR エントリを追加。新規 IR 登録 gate（(a)/(b)）を必須とする | 実装追加 |

docs-check 項目役割範囲（バックエンド対象 vs skill 定義対象）、対象ファイル設計（`.md` のみ、正当使用例外）、NG ルール間依存関係マップの詳細は [integrity-rule-catalog.md](../integrity-rule-catalog.md) 参照。

