#!/bin/sh
# Read-only smoke test of the public site, including the separate image deployment.
set -eu

[ "$#" -le 1 ] || { echo "usage: $0 [base-url]" >&2; exit 2; }
base=${1:-https://lib.stars-enjoyer.coffee}
base=${base%/}
body=$(mktemp)
trap 'rm -f "$body"' EXIT
failed=0
total=0

# Fetch the full body. A fallback HTML page can return 200 for a missing asset.
check() {
  path=$1
  expected=$2
  total=$((total + 1))
  if result=$(curl -sS --connect-timeout 5 --max-time 20 --compressed \
      -o "$body" -w '%{http_code} %{content_type}' -- "$base$path"); then
    mime=${result#* }
    mime=${mime%%;*}
    case "$mime" in application/javascript) mime=text/javascript ;; esac
    if [ "${result%% *}" != 200 ] || [ "$mime" != "$expected" ]; then
      reason="$result (expected 200 $expected)"
    elif [ ! -s "$body" ]; then
      reason="empty response"
    elif [ -n "${3:-}" ] && ! grep -Fq -- "$3" "$body"; then
      reason="missing $3"
    else
      printf 'OK    %s\n' "$path"
      return 0
    fi
  else
    reason="curl exited $?"
  fi
  printf 'FAIL  %s  %s\n' "$path" "$reason" >&2
  failed=$((failed + 1))
}

printf 'Checking %s\n' "$base"
check / text/html '<title>Библиотека</title>'
check /notes/python/ text/html '<title>Python'
check /notes/docker/ text/html '<title>Docker'
check /blog/ text/html '<title>Блог'
check /cinema/ text/html '<title>Cinema'

for bundle in world/home world/note-group world/blog cinema/landing; do
  check "/$bundle.css" text/css
  check "/$bundle.js" text/javascript
done
check /fonts/YsabeauInfant-VariableFont_wght.woff2 font/woff2
for scene in room wall; do
  check "/images/world/$scene.avif" image/avif
  check "/images/world/$scene.jpg" image/jpeg
done
check /images/cinema/index/hero.jpg image/jpeg
check /images/blog/call-of-cthulhu-banner.webp image/webp

printf '%d/%d checks passed\n' "$((total - failed))" "$total"
[ "$failed" -eq 0 ]
