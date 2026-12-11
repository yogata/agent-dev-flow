---
id: 2026-12-12-policy-yaml-req-126-001-comment-orphaned-from-entry
created_at: 2026-12-12T04:32:15+09:00
source: case-open capture (Root Case #4430 / RU-0345 の Definition PR #4431 作業中の観測)
status: unreviewed
---

# traceability/policy.yaml の REQ-126(001) コメントがエントリから分離して配置されている（コメントとエントリの対が崩れている）

- **課題**: `traceability/policy.yaml` で `# REQ-126(001): 任意維持 — 恒続的な検証手段の宣言なし（現行 corpus 実測）...` のコメントが、対応するエントリ `- REQ-126-001` から分離して置かれている。コメントの直後に REQ-125(002、004、009・015・024〜026) のブロック群が挟まれ、エントリ `- REQ-126-001` は `- REQ-125-026` の直後に現れる。ファイル冒頭の記録規約（「各 optional ブロックのコメントは REQ 単位の行範囲と処置と根拠を記録する。同一 REQ 内で根拠が変わる位置でブロックを分ける」）に照らすと、コメントとエントリの対が崩れた配置である。観測時点の行番号はコメント 1315 行目・エントリ 1328 行目（追記前の実測）。Case #4430 の Definition PR #4431 は REQ-125-026 ブロックの直後に REQ-125-027〜030 を追記したものであり、この不整合は本 Case の対象外のため修復していない。機械検査（traceability check の policy-invalid 等）では検出されない種類の整形不整合
- **期待する処分**: コメントを `- REQ-126-001` の直前へ移動する（ブロック分割に意図がある場合はその根拠の記録）かの判断
- **出典**: Case #4430（Root Case Issue #4430、Phase 4・RU-0345）case-open STEP-6 で観測。`traceability/policy.yaml` の REQ-125(026) ブロックを anchor に REQ-125-027〜030 の任意維持登録を追記した際に前後を実読して確認
