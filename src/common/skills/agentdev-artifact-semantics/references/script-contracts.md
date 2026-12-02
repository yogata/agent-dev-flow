# 公開操作契約（スクリプト一覧）

## 公開操作契約（スクリプト一覧）


実行方法・入出力契約の詳細は [../scripts/README.md](../scripts/README.md) を参照する。

| 操作 | 入力 | 出力（主要フィールド） |
|---|---|---|
| classify | --root, --files | files[].roles（宣言優先・複数役割可・unclassified 報告） |
| design-basis | --root, --req, --coverage-report-file | basis（解決語彙）、機械事実（両フラグ）、宣言一覧、missingReason、designValidity（常に not-evaluated-by-this-tool） |
| finalize | --root, --artifact, --phase, --upstream, --verification, --coverage-report-file | 構造的成立（artifactExists、roleOwned、upstreamAlignment、verificationEvidence）、requirementSatisfaction（常に not-assessed-by-this-tool） |

coverage 報告は事前に `agentdev-traceability` の coverage CLI（--req または --artifact）を
実行し、stdout JSON をファイルへ退避して渡す。
