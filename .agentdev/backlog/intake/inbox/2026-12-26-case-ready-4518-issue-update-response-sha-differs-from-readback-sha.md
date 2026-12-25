---
id: 2026-12-26-case-ready-4518-issue-update-response-sha-differs-from-readback-sha
created_at: 2026-12-26T06:36:00+09:00
source: case-ready capture (Root Case #4518〔RU-0356〕の case-ready。Root Case と子 Issue の本文更新の読み戻し確認から)
status: unreviewed
---

# agentdev_gh の issue_update 応答の bodySha256 が同一内容の issue_read 読み戻しの bodySha256 と一致しない

- **課題**: `agentdev_gh` の issue_update は成功応答に `bodySha256` を返すが、同じ本文を直後に issue_read (body_out_file 指定) で読み戻したときの `bodySha256` と一致しない。本文ファイル (LF、BOM なし) から計算した sha256 は読み戻しの値と一致する。更新応答の hash が何を対象に何の正規化で計算されるかは Tool の説明に書かれていないため、更新応答の hash を本文ファイルと比較すると誤って不一致と判定する恐れがある。
- **期待する処分**: 更新応答の `bodySha256` の意味 (対象と正規化) を操作契約へ明記するか、更新応答には読み戻しと同じ計算の hash を返すかを決める。それまでの運用では、VERIFY は issue_read の読み戻しの hash と本文ファイルの hash の比較で行う。
- **出典**: `agentdev_gh` の issue_update と issue_read の操作契約、`src/common/skills/agentdev-issue-management/references/update-and-reconcile.md` の前後比較と読み戻しの手順。
- **実証根拠**: Root Case #4518 の case-ready (2026-12-26)。3 回の更新でいずれも不一致だった (hash は先頭 12 桁)。(1) #4518 (open の本文): 更新応答 118961fe5eef、読み戻し cdf0cac19107、本文ファイル cdf0cac19107。(2) #4523: 更新応答 9371a342d01c、読み戻し 3a6607aaf0dd、本文ファイル 3a6607aaf0dd。(3) #4518 (ready の本文): 更新応答 af6f7bcecd1e、読み戻し e7979b757a89、本文ファイル e7979b757a89。
