# Design 固有 script の実行方法と保存責務からの呼び出し

> **文脈**: 本ファイルは `agentdev-design-file-manager` の Design 固有 script（`search-target-area.ts`）の実行方法と、Design 保存内部責務からの呼び出し契約、書込み時引用識別子実在検証の適用規律を定義する。
> スクリプト一覧と I/O 契約は [../SKILL.md](../SKILL.md)「Scripts（決定的処理）」を参照する。

## 実行方法

```bash
# bun 経由で直接実行（REQ: LLM は bash 経由で呼び出し）
bun src/common/skills/agentdev-design-file-manager/scripts/src/search-target-area.ts "target_area文字列" `docs/designs/`{domain}/<existing-design>.md

# stdin JSON 入力
echo '{"target_area":"パターン","files":["`docs/designs/`{domain}/<existing-design>.md"]}' | bun src/common/skills/agentdev-design-file-manager/scripts/src/search-target-area.ts

# テスト実行
cd src/common/skills/agentdev-design-file-manager/scripts && bun test
```

## Design 保存内部責務からの呼び出し

Design 保存内部責務は本スクリプト群を bash 経由で呼び出し、JSON 結果を parse して意味判断（複数マッチ時の warning、未検出時のスキップ判定等）を行う。
これにより target_area 見出し検索を LLM 推論ではなく機械的に実行する（design-principles.md 第5節「決定的処理の Script 委譲原則」）。

Design の初回作成・増分更新の保存では、書込み直前の適用後本文に対して、`agentdev-artifact-validation` の公開検証契約（書込み時引用識別子実在検証、`check-req-row-existence`）を実行する。

- 検証対象は書込み本文（適用後の Design 本文）である。本文・表中に引用する要件行 ID（桁数を固定しない許容書式）が docs/requirements の要件行テーブルに実在することを検査する
- 同じ変更で REQ の要件行テーブルを作成・更新する場合は、その REQ ファイルの適用後本文を `files` に併せて渡す。検査は同じ変更で作成される参照先を含む適用後状態で評価され、参照先の保存順序だけを理由に不合格にならない
- `ok: false` の場合は保存を完了扱いにしない。`missing` の内容（実在しない要件行 ID と箇所）を修正対象として報告し、修正後に再検証する
- 検証の実行結果は保存操作の報告に含める
