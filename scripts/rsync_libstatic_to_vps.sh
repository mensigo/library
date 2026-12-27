#!/bin/sh
set -eu

ROOT="$(CDPATH= cd -P "$(dirname "$0")/.." && pwd)"

case "${1:-}" in
  "") ;;
  --delete) extra="--delete" ;;
  *) echo "usage: $0 [--delete]" >&2; exit 2 ;;
esac
[ "$#" -le 1 ] || { echo "usage: $0 [--delete]" >&2; exit 2; }

rsync -avz --progress ${extra:+"$extra"} \
  --exclude='.DS_Store' \
  --exclude='logo.png' \
  --exclude='/world/*.png' \
  "$ROOT/../library_static/src/images/" gera:/var/www/library/images/
