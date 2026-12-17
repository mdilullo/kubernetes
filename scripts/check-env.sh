#!/usr/bin/env bash
# Checks that the course tools are installed.
missing=0
for tool in git docker kubectl k3d gh; do
  if command -v "$tool" >/dev/null 2>&1; then
    echo "OK     $tool"
  else
    echo "MISSING $tool"
    missing=1
  fi
done
exit $missing
