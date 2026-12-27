---
id: 2026-12-27-case-open-4536-design-artifact-action-content-written-as-edit-instructions
created_at: 2026-12-27T14:45:00+09:00
source: case-open capture (Root Case #4536〔RU-0358〕の case-open。STEP-3 の artifact_actions 適用前検証と STEP-4 の verbatim 包含突合の実施時に検出)
status: unreviewed
---

# Design 向け artifact_actions.content が「適用後の本文」ではなく編集指示として書かれているため、verbatim 包含突合を字義どおりに適用できない

- **課題**: req-define の draft-data の artifact_actions のうち Design を対象とする 2 件の content は、適用後の Design 本文ではなく、case-open への編集指示として書かれていた。ACT-DESIGN-001（append）は前半が規範文、後半が「併せて本 Design の inline declaration 形式定義に、…を追記し、」という編集指示であり、ACT-DESIGN-002（update）は「…に…を追記する（…）。併せて…に…を整合させる。…は変更しない。」という指示文である。case-open の手順 4（`references/script-invocation.md`「artifact_actions 適用後の verbatim 包含突合」）は合意済み content の各段落・各行が適用後ファイルに逐語含まれることを要求するが、指示文をそのまま Design に書き込むと Design 本文が手順書化し（AGENTS.md の「Working Tree ＝ 現在の姿」に反する）、書き込まなければ突合が字義どおりには成立しない。REQ 向けの content（ACT-REQ-001・002）は完全な置換本文であり、この問題は Design 向けに限定して起きる。影響は、実行者が content のどの部分を逐語で、どの部分を投影するかを判断することになり、判断が実行者ごとに揺れ得ることである。
- **期待する処分**: req-define 側で Design 向け artifact_actions.content を「適用後の本文（追記なら追記する段落・bullet の全文、更新なら置換後のセクション全文）」で書くことを要件doc 出力構造（artifact-contracts Design の参照文書 req-draft-output.md）または req-define の workflow 手順に明記する。編集指示は content ではなく別欄（メモ・根拠）へ置く。当面の運用は learning inbox `2026-12-27-case-open-4536-projecting-instruction-form-design-content.md` の手順で吸収できる。選択は intake pipeline の判断対象であり、本 item は候補の列挙のみを行う。
- **出典**: Root Case #4536（RU-0358）の case-open。ドラフト `.agentdev/drafts/req-draft-traceability-declaration-policy.md`（commit 6d602d423）の ACT-DESIGN-001（72 行付近）・ACT-DESIGN-002（94 行付近）。設計PR（branch `definition/issue-4536`、commit 561eb57a03ba6b388dd172f89fe2efbf79da4ab0）。
- **実証根拠**: baseline main 6d602d423243632b4a086a2d0ac481b18345546f0（2026-12-27）。(1) ACT-DESIGN-001.content の後半「併せて本 Design の inline declaration 形式定義に、ID 列挙の後ろに全角かっこで始まり対になるかっこで閉じる注記を置ける旨、…を追記し、本 Design を注記様式の原本とする」、ACT-DESIGN-002.content 全体「「### 新規採番」節の採番スクリプトの列挙（…）に、…を追記する（…）。併せて「## 正規所有者と参照関係」の…を整合させる。…は変更しない。」。(2) 今回の適用は ACT-DESIGN-001 を節末尾 bullet として content 全文を逐語追加（突合成立）、ACT-DESIGN-002 は規範ペイロードを「### 新規採番」（列挙への IR 追加と IR 規則段落）・「## 正規所有者と参照関係」・「## 関連情報」の 4 編集へ投影（キー語 8 項目の包含を機械確認）。(3) `src/common/skills/agentdev-workflow-case-open/references/root-case-and-definition-package.md` の手順 1.5 の content 完全性検証は update 系の content が「対象セクション・対象行の全文を含む完全な content」であることを求めるが、ACT-DESIGN-002 はこれを満たさない。
