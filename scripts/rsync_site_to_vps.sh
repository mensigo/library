#!/bin/sh
set -eu

ROOT="$(CDPATH= cd -P "$(dirname "$0")/.." && pwd)"

case "${1:-}" in
  "") ;;
  --delete) extra="--delete" ;;
  *) echo "usage: $0 [--delete]" >&2; exit 2 ;;
esac
[ "$#" -le 1 ] || { echo "usage: $0 [--delete]" >&2; exit 2; }

rsync -avz --progress ${extra:+"$extra"} --exclude='.DS_Store' \
  "$ROOT/_site/" gera:/var/www/library/
