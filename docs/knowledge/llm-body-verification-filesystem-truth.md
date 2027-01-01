---
title: LLM が本文を文字列として組み立て・再構成する転記誤りは body_file のファイル渡しと Tool の正規化後 sha256 照合で構造的に排除する
created: 2026-09-27
updated: 2027-01-01
---

# LLM が本文を文字列として組み立て・再構成する転記誤りは body_file のファイル渡しと Tool の正規化後 sha256 照合で構造的に排除する

## 知識内容

LLM が本文を文字列引数として生成・再構成する経路では、文字の欠落・置換、語の途中への空白挿入、全角半角の変化等の転記誤りが生じ得る。読み戻し（read-back）の目視再読や LLM による文字列照合で断定してはならない。検証対象の読取も検証手段の記述も同一の LLM 出力経路を通るため循環検証となり、破損を過大にも過小にも報告し得る（Case #3158 では検証スクリプト側に破損形を書き込んだつもりが正形と同一文字列になっていた）。

現行の正は構造的排除である:

1. 本文は UTF-8（BOM なし）の本文ファイルとして作り、Tool 操作契約の本文指定（body_file）へファイルパスで渡す。作成操作では文字列の本文（body）も受理されるが、更新操作（issue_update、pr_update、comment_update）は文字列の本文引数を拒否する。転記誤りの構造的排除のため、本文ファイル経由の渡しが推奨経路である
2. 書き込みの成功確認は、Tool 内部の VERIFY（送信本文と読み戻し本文を同一の改行正規化〔CRLF を LF へ置換し末尾の改行を除去〕で正規化した後の sha256 一致）と、呼出側の成功結果の sha256 と原本ファイルから独立に計算した値の機械比較で行う
3. Issue と Pull Request の更新は、読取操作（issue_read、pr_read）の本文ファイル出力（body_out_file）で得た本文ファイルを機械的な置換・追記で編集し、そのファイルを body_file として渡す。読み取った本文をメッセージ本文や引数文字列として再構成しない

これにより、書き込み直前の JSON 文字列リテラル再表示、SHA-256 先頭 12 桁照合、byte 一致比較等の呼出側での転記防止・照合手順は構造的に不要になった（旧手順は文字列引数経路の対処であり廃止済み）。

issue-operation-safety.md の read-back 規則（Tool 検証済み成功の信頼）は循環検証問題をカバーしない（grep 実証）。read-back 目視の再実施は循環の再発である。

Tool 外の経路（gh CLI 手動読取等の contingency）で取得した本文の破損疑いは、機械検証へ置き換える:

1. 本文から抽出したトークン（識別子・パス）のファイルシステム実在性を fs.existsSync で照合する
2. REQ/DEC/ACT 等の ID 数字（数値）を本文と正規参照先で突合する（数値は文字列破損に対して耐性が高い）
3. 検証スクリプト内の期待文字列も破損し得ることを前提に、正形はリポジトリ実ファイルから参照する

## 適用条件

- agentdev_gh の本文を扱う操作（issue_create / issue_update / pr_create 等）で本文を渡す場合（body_file の本文ファイル渡し。文字列引数へ組み立てない）
- 本文を書き込んだ操作の成功確認を行う場合（成功結果の sha256 と原本ファイルから計算した値の機械比較）
- Issue と Pull Request の本文を更新する場合（読取操作の body_out_file で取得した本文ファイルを機械的に編集して body_file へ渡す）
- gh CLI 手動読取等の Tool 外の経路で取得した本文の破損疑いを検証する場合（fs.existsSync 照合・ID 数字突合）
- 検証スクリプトや期待値文字列を LLM 出力経路で作成している場合

## 適用対象

- case-open / case-ready / case-revise / case-run / case-close の Issue・PR 本文の作成・更新・照合手順
- agentdev-issue-management（Issue 操作の安全手順）の標準呼出形式と VERIFY 手順
- agentdev-issue-management references/issue-operation-safety.md の安全ページ上限 contingency の機械検証（gh CLI 手動読取結果への適用形）

## 根拠

- Case #3158（case-open STEP-2）: Root Case Issue 本文を issue_create → issue_update 後の read-back 目視で破損疑いが連発。issue_read read-back と gh CLI 本文取得の突合で「検証スクリプト側の破損による誤検出」と確認し、fs.existsSync + REQ/DEC/ACT ID 数字突合で本文健全と確定した（PR #3159、Issue #3158）。LLM 出力経路の循環検証の危うさの実測。
- learning entry `2026-12-21-case-close-4480-long-body-write-transcription-slips-redisplay-before-write`（Case #4480）: LLM の 1 文字転記誤りの実測。文字列引数経路の転記誤りは呼出側の再表示では信頼できる検出にならない。
- learning entry `2026-12-21-case-close-4480-long-body-readback-verification-methods`（Case #4480）: 2,000 字超の行がツールで切り詰められる環境下での読み戻し照合の限界の実測。
- learning entry `2026-12-19-case-close-4476-epic-body-same-length-kanji-substitution`（Case #4476）: 文字数・行数比較では同字数の漢字置換を検出できないという観測。機械的なハッシュ照合が必要な根拠。
- 上記の転記誤り・循環検証の問題は、Tool 操作契約の本文ファイル入力（body_file）と正規化後 sha256 照合（VERIFY）によって構造的に排除された。

## 関連知識

- 配布側反映: agentdev-issue-management references/issue-operation-safety.md の安全ページ上限 contingency の機械検証誘導（gh CLI 手動読取結果への適用形。反映済み）
- [checker CLI の stdout 証跡が Windows + bun で失われる問題と安定実行経路](checker-cli-stdout-loss-on-windows-bun.md)（checker 出力の機械解析における別系統の破損知識）
