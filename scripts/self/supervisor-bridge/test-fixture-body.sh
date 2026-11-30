#!/usr/bin/env bash
# 試験用の模擬 opencode 本体（合成値の供給と引数・終了値の引渡しを確認する）。
printf 'ADF_T4268_VIA_SHIM|%s|\n' "${ADF_T4268_VIA_SHIM-unset}"
printf 'args|'
printf '%s|' "$@"
printf '\n'
exit 23
