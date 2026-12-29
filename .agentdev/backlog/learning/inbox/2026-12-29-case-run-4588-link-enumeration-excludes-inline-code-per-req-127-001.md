---
id: 2026-12-29-case-run-4588-link-enumeration-excludes-inline-code-per-req-127-001
created_at: 2026-12-29T21:20:00+09:00
source: case-close capture (Epic #4588〔RU-0363〕の最終 case-close。子 #4597・#4598 の case-run 検証で docs/designs 配下の相対リンクの列挙について case-run の統括が記録した観察を監督指示により登録)
status: inbox
---

## 2026-12-29: docs/designs 配下の相対リンクの列挙は REQ-127-001 の定義どおりコードブロックとインラインコードの外を対象にする。フェンスだけを除くと IR-077 のルール定義表内のインラインコード例 `[text](path)` を誤検出する

- **問題事象**: 子 #4597 と #4598 の case-run 検証で `docs/designs/**/*.md` の相対リンクを node script で列挙した際、フェンス（コードブロック）だけを除外する基準では `docs/designs/integrity/rules/IR-077-distributed-markdown-path-reference.md` の説明文中のインラインコード例示 `` `[text](path)` `` を未解決リンクとして 1 件検出した（186 ファイル 564 リンク・未解決 1 件）。インラインコード区間も除外した基準では 562 リンク・未解決 0 件となった。
- **発生局面**: case-run（子 #4597・#4598 の検証。CC-4 相対リンク解決）
- **検知方法**: 未解決リンクの検出箇所を確認し、(i) Markdown のレンダリング上リンクにならない、(ii) `git show f7078bb39:<当該ファイル>` で同一記述が存在し `git diff f7078bb39 2a93d234d -- <当該ファイル>` が空、(iii) 分離で移動した節に係らない、を機械確認した。
- **根本原因**: REQ-127-001 の検査対象の定義は「コードブロックとインラインコードの外」であり、自作の列挙 script がフェンスのみを除外してインラインコードを除外しなかった。
- **自律対応内容**: インラインコード区間（backtick 囲み）を除外して再実行し 0 件となったことを確認し、両基準の実測値（564 リンク・未解決 1 件 / 562 リンク・未解決 0 件）を検証証拠コメントに併記した。検査を弱めて pass にしたのではなく、定義どおりの適用であることを記録した。
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: Markdown のリンク列挙を自作する場合は REQ-127-001 の検査対象の定義（コードブロックとインラインコードの外）を採用し、既存の checker（IR-077 など）と同じ除外規則を使う。未解決を検出した場合は起因（既存か本変更か）を git diff で機械確認してから併記する。
- **再発条件**: フェンスのみを除外してリンクを列挙する場合。IR-077 のようなルール定義表にリンクの例示をインラインコードで持つ文書を含む範囲を検査する場合。
- **予防策候補**: case-close と case-run の references のリンク検査の記載例へ「コードブロックとインラインコードの外を対象（REQ-127-001 と同一）」を明記する。
- **想定反映先**: `agentdev-workflow-case-close` references、`agentdev-workflow-case-run`（検証手順）
- **関連**: Epic #4588、子 #4597（検証証拠コメント 8182864466・case-close 評価記録コメント 8183415551）、子 #4598（検証証拠コメント 8182876408・case-close 評価記録コメント 8183813620）、REQ-127-001、`docs/designs/integrity/rules/IR-077-distributed-markdown-path-reference.md`、intake `2026-12-13-epic-4440-designs-inline-code-paths-not-existing.md`
- **タグ**: `#markdown-links` `#req-127-001` `#ir-077` `#case-run`
