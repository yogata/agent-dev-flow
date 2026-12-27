---
id: 2026-12-28-case-close-4546-req-061-012-verification-correspondence-deferred-unmet
created_at: 2026-12-28T02:40:00+09:00
source: case-close capture (Epic #4546〔RU-0359〕の最終 case-close。後払いされた対応作成義務の引継ぎ)
status: unreviewed
---

# REQ-061-012 の verification 対応が 0 件のまま (後払いされた対応作成義務の未達引継ぎ)

- **課題**: 要件行 REQ-061-012 (case-ready は Epic 構成推論の根拠を Epic の実行構成へ記録し、case_open_hints との乖離理由を含める) の verification 対応 (恒久的な検証手段) が 0 件である。RU-0359 (Epic #4546) の case-ready 時点で作成不能と判定されて子 Issue #4550 へ後払いされたが、case-run でも作成できず、Epic の最終 close 時点で未達のまま残った。現状は traceability/policy.yaml の verification 軸 optional 登録により missing-verification の検出が抑止されているのみである (緩和は行っていない)。
- **期待する処分**: 恒久的な検証手段を作成するか、optional 登録のままとするかを正式に判断する。作成する場合は DEC-080 決定 1 (プロンプト本文の文言 pin 禁止) と AG-015 (case_open_hints を機械検査の対象としない) の制約下で、Epic Issue 本文の実行構成へ構成推論の根拠が記録されていることの構造的確認や review 時の意味確認の恒久化などを候補として検討する。判断は backlog-review に委ねる。
- **出典**: Epic #4546 (RU-0359) の最終 case-close。Epic 本文の実行構成「後払いされる対応作成義務」、Epic 完了条件 3、PR #4553 本文「REQ-061-012 verification 対応の未達記録」節。
- **実証根拠**: main 5b6ac99f1 (2026-12-28)。(1) traceability/policy.yaml 1039 行目 (REQ-061-012 は「任意維持」グループ)。同ファイルは e4f5dd271 (case-ready 時点) から変更なし (diff 0 行)。(2) traceability/agentdev-workflow-case-ready.yaml の verification 節 (139 行目以降) に REQ-061-012 の宣言なし (41 行目は implementation 節)。(3) agentdev-traceability check --req REQ-030-030,REQ-061-012 は 12 検査 pass (missing-verification の findings 0 件 = optional 登録による検出抑止)。(4) 作成不能の根拠 3 点 (DEC-080 決定 1 の prose-pin 禁止、AG-015 の機械検査対象外、RA-014 の所有範囲〔実現実体は case-ready の手順で script は介在しない〕) は PR #4553 本文に記録。
