---
id: 2026-12-27-case-close-4528-ir076-does-not-pair-corner-brackets
created_at: 2026-12-27T01:28:00+09:00
source: case-close capture (Root Case #4528〔RU-0357〕の最終 case-close。Design 確定 PR #4534・PR #4535 の Findings/ Capture候補と、Design 確定の突合での検出器への直接入力から)
status: unreviewed
---

# IR-076 は `【` と `】` を括弧として対照しない (対にならない `【` は検出されない)

- **課題**: IR-076 (括弧・引用符対応) の実装 `rules/distribution-md-core.ts` の対応表 (PAIRS) は `（` と `）`、`(` と `)`、`[` と `]`、`{` と `}`、`「` と `」`、`『` と `』`、`“` と `”` の 7 組であり、`【` と `】` (および `〔` `〕`、`〈` `〉` など) は含まない。そのため、閉じのない `【` を含む段落は違反 0 件になる。Design 確定 (case-close) で IR-076 Design の Field 表を実装と突合したとき、この挙動が仕様として意図的なものかどうかを Design から確認できなかった (未確認のまま)。Design の Field 表は実装どおりに記載してあり、Design と実装の不一致ではない。
- **期待する処分**: `【` と `】` を IR-076 の対象に含めるかどうかを決める。含める場合は PAIRS への追加、対応する回帰試験の追加、IR-076 Design の detection_method と regression_test の更新を行う。含めない場合は、IR-076 Design の detection_method または false_positive_risk に対象外の括弧を明記する (対にならない `【` は検出しないことが利用者に分かるようにする)。選択は intake pipeline の判断に委ねる。
- **出典**: Design 確定 PR #4534 と PR #4535 の本文の「Findings/ Capture候補」の intake (両 PR に同じ候補を掲載。本 item は 1 件に統合した)。親 Issue #4528 の完了記録コメント (申し送り (3))。実装は `src/common/skills/repo-agentdev-integrity/rules/distribution-md-core.ts` の 87〜95 行目 (PAIRS)。Design は `docs/designs/integrity/rules/IR-076-markdown-bracket-quote-pairing.md`。
- **実証根拠**: 最終 main (commit e6acc3e263090930de6a6cb6f5b38611e07cb9e6) で、IR-076 の検出器 (`checkBracketPairing`) へ直接入力を与えた (2026-12-27 00:49 JST)。入力が `未閉じ【テスト本文` の 1 行 (段落) は違反 0 件であった。同じ実行で、箇条書きの行 `- a) item` は 0 件、`- 参照は Refs #12) です` は 1 件であり、検出器が動作していることの対照になっている。
