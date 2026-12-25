---
id: 2026-12-26-case-ready-4518-issue-update-response-sha-differs-from-readback-sha
created_at: 2026-12-26T06:36:00+09:00
source: case-ready capture (Root Case #4518〔RU-0356〕の case-ready。Root Case と子 Issue の本文更新と完了記録コメントの投稿の確認から)
status: unreviewed
---

# agentdev_gh の書込み応答 (issue_update・comment_create) の bodySha256 は末尾の改行を除いた本文の hash であり、読み戻しの bodySha256 と一致しない

- **課題**: `agentdev_gh` の issue_update と comment_create は成功応答に `bodySha256` を返すが、同じ本文を issue_read (body_out_file 指定) で読み戻したときの `bodySha256` と一致しない。原因を特定した。書込み応答の hash は本文の末尾の改行を除いた内容の sha256、読み戻しの hash は LF に正規化した本文 (末尾の改行を含む) の sha256 である。本文ファイル (LF、BOM なし、末尾に改行 1 つ) から計算した sha256 は読み戻しの値と一致し、末尾の改行を除いて計算した sha256 は書込み応答の値と一致する。Tool の説明にこの意味は書かれていないため、書込み応答の hash を本文ファイルの hash と直接比較すると誤って不一致と判定する恐れがある。comment には hash つきの読み戻し操作がない (comment_list は本文のみを返す) ため、コメント投稿内容の hash による確認には、書込み応答の hash と「末尾の改行を除いた本文ファイル」の hash の比較を使える。
- **期待する処分**: 書込み応答の `bodySha256` の意味 (末尾の改行を除く) を操作契約へ明記するか、書込み応答には読み戻しと同じ計算 (LF 正規化、末尾の改行を含む) の hash を返すかを決める。comment についても読み戻しの hash を返すか、応答の hash の意味を明記する。
- **出典**: `agentdev_gh` の issue_update・comment_create と issue_read・comment_list の操作契約、`src/common/skills/agentdev-issue-management/references/update-and-reconcile.md` の前後比較と読み戻しの手順。
- **実証根拠**: Root Case #4518 の case-ready (2026-12-26)。4 件とも、書込み応答の hash は本文ファイルの末尾の改行を除いた sha256 と一致した (hash は先頭 12 桁)。(1) #4518 (open の本文、issue_update): 応答 118961fe5eef、読み戻し cdf0cac19107、本文ファイルのまま cdf0cac19107、末尾の改行を除くと 118961fe5eef。(2) #4523 (issue_update): 応答 9371a342d01c、読み戻し 3a6607aaf0dd、本文ファイルのまま 3a6607aaf0dd、末尾の改行を除くと 9371a342d01c。(3) #4518 (ready の本文、issue_update): 応答 af6f7bcecd1e、読み戻し e7979b757a89、本文ファイルのまま e7979b757a89、末尾の改行を除くと af6f7bcecd1e。(4) #4518 の完了記録コメント (comment_create、commentId 8077280985): 応答 557b35922cc5、本文ファイルのまま 6dd3eb42cbe7、末尾の改行を除くと 557b35922cc5。LF を CRLF へ変換した場合の hash は 4 件とも応答と一致しなかった。前後に空白がないため、末尾の改行だけを除く場合と trim する場合の区別はついていない。
