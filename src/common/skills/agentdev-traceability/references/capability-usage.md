# coverage / impact / links / inventory / reuse の利用方法

check 以外の5能力（coverage / impact / links / inventory / reuse）の利用方法である。check 結果の解釈は check-interpretation.md が所有する。

## coverage の利用方法

coverage は対応する対応関係を問い合わせる能力であり、補助的（advisory）な能力として fail-open で運用する。

- 要件起点: `--req REQ-{NNNN}-{MMM}` で、対応する Decision、Design 文書、実装成果物、検証手段を役割付きで全件返す。候補数上限、ランキング、探索深度による切り捨ては行わない
- 成果物起点: `--artifact <path>` で、当該成果物が対応する要件を返す（逆引き）
- 出力の読み方: `relations` が役割付き対応関係の全件、`counts` が役割別件数。成果物起点で対応が無い場合は `emptyResult: true` を伴う
- 空結果の解釈: 要件起点の空結果は「対応関係が未整備であること」を示す。実装・検証が行われていないことの証明ではない
- 機能の不在・実行失敗時に workflow を恒常停止させず、正規成果物の直接読取等の独立した確認へ fallback する（fail-open）。coverage を対応完全性の完了条件の判定根拠に使わない（完全性判定は check の責務）

## impact の利用方法

impact は変更時の再確認候補を提示する能力であり、coverage と同様に advisory で fail-open である。

- 要件起点: `--req REQ-{NNNN}-{MMM}` で、当該要件へ明示的に対応する成果物を再確認候補として返す
- 成果物起点: `--artifact <path>` で、当該成果物が対応する要件を経由して、同じ要件へ対応する他成果物を再確認候補として返す
- 探索範囲は成果物 ↔ 要件 ↔ 成果物（固定2ホップ）であり、任意深度のグラフ探索を行わない
- 出力の読み方: 成果物起点では `viaRequirements`（経由要件）と `recheckCandidates`（再確認候補）を返す
- 空結果は「影響なし」の証明として扱わない。空結果である旨（`emptyResult: true` と note）を明示して受け取り、判断は呼出側の工程が行う

## links の利用方法

links は採用された隣接工程間対応の双方向追跡であり、advisory で fail-open である。

- `--artifact <path>` で、当該成果物の `upstream`（宣言そのまま・下流→上流）と `downstream`（逆引き・上流→下流）を固定 1 ホップで返す。任意深度のグラフ探索を行わない
- 空結果は「隣接工程が存在しない」ことの証明ではない。links 宣言の不在は採用されていない詳細工程への対応を強制せず、check の不合格にも計上しない
- 出力の読み方: `upstream` / `downstream` が相手側の成果物パスと宣言種別（`origin`）の列挙、`emptyResult` が双方向とも空である旨の明示
- links 対応は covers の対応完全性の代替にならない。links で追跡をグループ化しても、グループ内の個別に有効な要求・受け入れ条件の covers 計上と検証義務は消えない

## inventory の利用方法

inventory は正規成果物の棚卸しと宣言外候補の発見であり、advisory で fail-open である。

- `--root` のみで実行し、直接走査で発見した実在成果物（`corpusArtifacts`）と、covers・links いずれの宣言にも現れない実在成果物の発見候補（`discoveredCandidates`）を返す
- 発見候補を対応関係の欠落と誤判定しない。採用されていない参照例の成果物・対応不要の成果物を含み得る。棚卸しの結果は候補提供であり、対応関係の作成・修正の最終判断は各工程が行う
- 出力の読み方: `declaredArtifacts` が covers 宣言に現れる artifact 集合、`linkedArtifacts` が links 宣言に現れる source / target 集合。`note` に解釈の注意が常に付く
- 棚卸しの結果を対応完全性の合格条件にしない（完全性判定は check の責務）

## reuse の利用方法

reuse は変更前の証拠を再利用する場合の構造的適用可否確認であり、構造検査のみを担い、適用可否を合格判定しない。

- `--evidence <path>` で証拠成果物の存在・読取可能性、証拠自身の対応関係（`declaredRelations`）、links の双方向（`upstreamArtifacts` / `downstreamArtifacts`）を列挙する。`--revision` で証拠の版識別子を結果に記録できる（解決・比較は行わない）
- `manualConfirmation` に構造検査で解決しない確認事項（版の適合、条件の適合）を返す。これらの確認を経ない証拠再利用を変更反映完了の根拠にしない
- 実装上の局所試験（構造検査・局所テスト等）に合格しても、対象の受け入れ条件に関する最終的な実証が不足する場合は完了と判定しない。最終受入は現在有効な条件から必要な検証を各工程が独立に評価する
- 出力の読み方: `structuralStatus` が `confirmed` の場合は対象が存在し宣言関係を列挙した状態を示す（適用可否の合格ではない）。`evidence-not-found` の場合は証拠そのものが現在の走査対象に存在しない
