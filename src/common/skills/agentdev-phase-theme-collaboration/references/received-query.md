# 受領済み知見の再取得

## 受領済み知見の再取得


別セッションにおける途中検討知見の再取得は、received/ の実ファイルから `src/received.ts` で照会する。受領記録の様式（YAML frontmatter）は `scripts/README.md` が所有する。received/ に記録が存在しない内容は返らず、破損した受領記録は非ゼロ終了で報告する。（詳細は `references/receive-and-revision.md`）
