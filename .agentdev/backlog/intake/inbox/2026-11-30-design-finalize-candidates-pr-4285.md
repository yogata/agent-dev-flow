---
id: 2026-11-30-design-finalize-candidates-pr-4285
created_at: 2026-11-30T14:55:00+09:00
source: case-close capture (Epic #4244 Wave-3 #4253/#4254/#4268 の case-close、PR #4286/#4287/#4285。PR #4285 本文 Design確定候補節、Issue #4268 検証証拠コメント 7269871689 の Design 棚卸し)
status: unreviewed
---

# PR #4285 本文の Design 確定候補 4 件 (採否は req-define と phase-artifacts-update の正規経路)

- **課題**: PR #4285 (supervisor-bridge の要否評価と値保全境界是正) の本文が Design 確定候補 4 件を持ち帰った。(1) 値引渡し機構: 供給する変数をシェル変数へ代入せず name=value の引数配列として env(1) へ渡す方式。末尾改行・等号・内部変数名衝突を構造的に排除する (ocenv の DESIGN NOTES に記載)。(2) 既設定判定機構: compgen -e (export 済み名前一覧) による判定。ocenv 自身の内部シェル変数は export しないため列挙名との衝突で誤判定しない。(3) 不正エントリの扱い: 個別の不正エントリ (変数名無効・符号化不整合) は stderr 警告つきで 1 件のみ除外し、正常なエントリの供給と実行先の起動は継続。全体の列挙失敗 (キー不在・powershell.exe 不在・異常終了) のみ fail-closed (終了コード 1)。(4) 試験の注入方式: powershell.exe を PATH 上の模擬で置き換える方式。ocenv 自身に試験用注入点 (環境変数による列挙元差し替え経路) を置かない
- **期待する処分**: 4 件の採否判断は req-define と phase-artifacts-update の正規経路で行う (runtime-package-boundary 等 Design への反映候補)
- **出典**: PR #4285 本文 Design確定候補節、Issue #4268 検証証拠コメント 7269871689 (Design 棚卸し。対象 REQ 行を covers する Design 3 件は accepted、draft Design 0 件)
- **実証根拠**: 4 件は ocenv.test.ts 15 試験 (実 shim 経路、合成値のみ) で立証済みの機構の持ち帰り。是正前コードでは 4 試験が fail する red-green 実証済み。計測 baseline: 2026-11-30、HEAD 810c01562 / 0980d4e27
- **関連**: 2026-11-30-design-finalize-candidates-pr-4287.md (Wave-3 の PR #4287 分)、2026-11-30-design-finalize-candidates-pr-4281.md (Wave-2 由来の同種 intake)、2026-11-30-ocenv-registry-tests-missing.md (ocenv の試験網羅の残余)
