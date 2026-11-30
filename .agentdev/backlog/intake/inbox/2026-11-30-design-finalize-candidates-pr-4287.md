---
id: 2026-11-30-design-finalize-candidates-pr-4287
created_at: 2026-11-30T14:55:00+09:00
source: case-close capture (Epic #4244 Wave-3 #4253/#4254/#4268 の case-close、PR #4286/#4287/#4285。PR #4287 本文 Design確定候補節、Issue #4254 検証証拠コメント 7269532468 の Design 棚卸し)
status: unreviewed
---

# PR #4287 本文の Design 確定候補 5 件 (採否は req-define と phase-artifacts-update の正規経路)

- **課題**: PR #4287 (third-party 宣言妥当性・所有判定の統一と取得の資産保護) の本文が Design 確定候補 5 件を持ち帰った。(1) drift 検知のホスト別 skillsRoot: OpenCode は .opencode/skills、Senpi は .senpi/skills。選択された配置対象ホストごとに検知を実施し、宣言ファイルが解決できない環境は検査対象外として正常扱い、宣言済みで配置欠落は ERROR 停止 (終了コード 7) とホスト別の取得手段案内。検知は取得を行わない。(2) 宣言 name 列挙の最小 yaml 解析 (導入検査面): block 形式の skills: のみ行は EOF 判定で fail-closed、[] は空列挙、重複 name は throw。構文検証は原本パーサーへ委譲。(3) 宣言パーサー原本の違反判定追加: source は https:// の非空文字列のみ許容、重複 name は違反。(4) 取得のパス脱出規則: segment として . .. 空・コロンを拒否、バックスラッシュを含む相対パスを拒否、GitHub contents API の symlink entry は取得対象から排除。(5) 置換の復元境界: provenance の生成を配置の書込系列へ含め、書込系列の全段階を backup からの復元対象にする
- **期待する処分**: 5 件の採否判断は req-define と phase-artifacts-update の正規経路で行う (third-party Skill 管理 Design への反映候補)
- **出典**: PR #4287 本文 Design確定候補節、Issue #4254 検証証拠コメント 7269532468 (Design 棚卸し。対象 REQ 行を covers する Design 2 件は accepted、draft Design 0 件)
- **実証根拠**: 5 件は実装と試験 (3 面比較 27 pass、宣言パーサー 20 pass、取得防御 10 pass、PowerShell 試験 245 PASS) で立証済みの機構の持ち帰り。計測 baseline: 2026-11-30、HEAD 276918922
- **関連**: 2026-11-30-design-finalize-candidates-pr-4281.md、2026-11-30-design-finalize-candidates-pr-4282.md (Wave-2 由来の同種 intake)、2026-11-30-design-finalize-candidates-pr-4285.md (Wave-3 の PR #4285 分)
