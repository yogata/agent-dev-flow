# agentdev-guard-connection（Senpi guard 接続）

Senpi ホスト接続領域の guard 接続である。ホスト接続側は当該ホストの生の書込み経路（コマンド実行系）の意味論を本解釈レイヤで正準化し、gh WRITE 迂回検出の共通判定（`src/common/guards/gh-write/`）へ接続する（マルチホスト原本モデル Design「guard 編集解釈の分離」節、共通原本とホスト接続領域の分離の決定）。

## 接続構造

| モジュール | 責務 |
|---|---|
| `lib/command-write-interpreter.ts` | Senpi 生の書込み経路（コマンド実行系）の引数からコマンド文字列という意味論パラメータを解釈する。コマンド実行系の引数形式の対応は本解釈レイヤが単一所有する |
| `lib/guard-connection.ts` | 解釈結果を共通判定（gh WRITE 迂回検出器）へ渡し、verdict を返す。強制適用（block なら `GuardBlockError` を throw）も提供する |

接続先の共通判定:

- `src/common/guards/gh-write/gh-command-detector.ts`（生 gh WRITE 迂回検出器）

本接続は OpenCode 接続領域（`src/opencode/plugins/`）を参照しない。両ホストは共通判定へ独立に接続する。

## コマンド解釈の解釈集約の構造的保証

- コマンド文字列はコマンド実行系の引数から本解釈レイヤが単一所有する対応で抽出し、共通判定へそのまま渡す（呼出側での前処理・再解釈を設けない）
- コマンド文字列の検証不能（欠落・非 string・空文字列）は検査不能として返し、呼出側は fail-closed で拒否する

## fail-closed

| 状態 | 挙動 |
|---|---|
| 検出器の違反検出（gh WRITE 迂回） | block（副作用前の停止） |
| 検出器の異常終了 | block |
| 生の書込み経路でコマンド文字列が検証不能 | block |

本接続は fs 書込みを含まない（副作用を持たない）。block 判定時のディスク副作用はゼロである。

## 適用範囲

配布用と ADF 自己ホスト用の guard 適用範囲は共通判定側が所有する検出器（`detectGhWriteCommand`）の判定にそのまま従い、本接続で緩和しない。

## テスト実行

```bash
bun test        # cwd: src/senpi/plugins/agentdev-guard-connection
```

テストスライス: TS-007（gh WRITE 迂回検出）。生の書込み経路で、拒否時の副作用 0 件、正常操作の誤拒否 0 件、検査不能の成功扱い 0 件を固定する。

## 実配備（Wave 3 の接続確定事項）

- Senpi ホストの plugin/hook 配線（`tool.execute.before` 相当のフックから本接続の enforce 関数を消費する形状）は Wave 3 の全組合せ試験（Epic #3316 の #3324）で確定する。本 package は配線に必要な接続契約（interpret / evaluate / enforce）を提供する
