---
captured: 2026-12-15
source: Case #4461（索引類自動生成機構とその生成物の完全除去）case-open 機械工程の実行中の発見
kind: learning-capture
---

# case-open 機械工程の入力契約の現行差分（Definition 保存の gate spec・編集表現・--req 構成）

## 学び

case-open の Definition 保存機械工程（prepare_definition_pr.ts・整合性検査 CLI・traceability checker）で、契約と実装の間に次の差分を確認した。

1. check_integrity ゲートの引数契約: `--changed` と `--base-ref` の併用は拒否され、`--base-ref` は `--workflow`（targeted docs guard モード）を必須とする。case-open の正しい gate spec は `cli.ts --workflow case-run --base-ref origin/main` 形であり、commit 後実行（base...HEAD）が前提。
2. definitionEdit の行構造事前確認は「newText は oldText の行区切りを保全し行の追加のみ許す」ため、行の削除は oldText 1 行 + 末尾改行 → newText 空 のみ表現可能。連続複数行削除（宣言ブロックの除去等）を含む Definition 変更は、edit ツールによる前段手動適用 + definitionEdits 空配列の構成で機械工程を実行するのが現行の現実解である。
3. traceability checker の missing-design は non-deferrable 判定で stage gate を失敗させる。取り消した REQ 行 ID を --req に含めると REQ 行不在により missing-design が発生するため、traceabilityReqIds は「この Definition で確定した実在 REQ 行」のみを渡す（取り消し行の記録は欠番レジストリ numbering-and-validation.md が担う）。missing-implementation は deferrable（Definition 段階の新規 REQ で発生想定）。
4. generate_indexes は投影側（.opencode）の skill-projection-manifest.yaml のみを更新し、原本側（src/common/skills）は同期しない。IR-016（copy projection content mismatch）が pre-push 全量検査で物理ブロックするため、push 前に原本側への明示同期が必要（Case #4461 では generated_at 1 行差で検出）。

## 影響範囲

- prepare_definition_pr の scripts README 契約（check_integrity gate spec 例）と workflow skill の STEP 手順の現行化候補
- 複数行削除を含む Definition 変更の手順（前段手動適用の正規化）の検討候補
- learning-promote の評価で REQ 化・手順現行化するか判断する
