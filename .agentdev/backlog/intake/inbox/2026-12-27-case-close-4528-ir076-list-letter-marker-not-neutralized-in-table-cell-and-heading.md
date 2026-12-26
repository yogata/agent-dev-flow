---
id: 2026-12-27-case-close-4528-ir076-list-letter-marker-not-neutralized-in-table-cell-and-heading
created_at: 2026-12-27T01:28:00+09:00
source: case-close capture (Root Case #4528〔RU-0357〕の最終 case-close。Design 確定 PR #4534 の Findings/ Capture候補と、Design 確定の突合での検出器への直接入力から)
status: unreviewed
---

# IR-076 の英字箇条書きマーカーの中立化は段落内だけであり、表セルと見出しでは違反として検出される

- **課題**: IR-076 (括弧・引用符対応) の実装は、英字の箇条書き記号 (`a)` や `b)` 形式) を段落の行でのみ中立化する (`neutralizeListMarkers`)。表のセル内と見出し内では中立化されないため、セルの内容が英字マーカーで始まると、その閉じ括弧が開きのない閉じ括弧として違反になる。Design 確定で IR-076 Design の exemption 表の該当行を実装に合わせて「段落内」に限定した (PR #4535)。これにより Design と実装の不一致は解消したが、表セルや見出しで英字マーカーを使う文書では誤検出 (または exemption 表への手動登録の負担) が残る。表セルと見出しでも英字マーカーを中立化すべきか、検出のままとすべきかは決まっていない。
- **期待する処分**: 表セルと見出しで英字箇条書きマーカー (`a)` 形式) を中立化するかどうかを決める。中立化する場合は `neutralizeListMarkers` の適用範囲を広げ、回帰試験を追加し、IR-076 Design の detection_method と exemption 表を更新する。検出のままとする場合は、IR-076 Design の false_positive_risk に表セルと見出しで英字マーカーが検出されることと、回避方法 (マーカーを `a.` 形式にする、exemption 表への登録など) を明記する。選択は intake pipeline の判断に委ねる。
- **出典**: Design 確定 PR #4534 の本文の「Findings/ Capture候補」の intake。実装は `src/common/skills/repo-agentdev-integrity/rules/distribution-md-core.ts` の 98〜104 行目。Design は `docs/designs/integrity/rules/IR-076-markdown-bracket-quote-pairing.md`。
- **実証根拠**: 最終 main (commit e6acc3e263090930de6a6cb6f5b38611e07cb9e6) で、IR-076 の検出器 (`checkBracketPairing`) へ直接入力を与えた (2026-12-27 00:49 JST)。表セルの 1 行 `| a) item | 値 |` は違反 1 件 (開きのない閉じ括弧)、見出しの 1 行 `## a) 見出し` は違反 1 件 (同)、箇条書きの段落の 1 行 `- a) item` は違反 0 件であった。
