#!/usr/bin/env bash
# Verifica que estén instaladas las herramientas del curso.
missing=0
for tool in git docker kubectl k3d gh; do
  if command -v "$tool" >/dev/null 2>&1; then
    echo "OK     $tool"
  else
    echo "FALTA  $tool"
    missing=1
  fi
done
exit $missing
