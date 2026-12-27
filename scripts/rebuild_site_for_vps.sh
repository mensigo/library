#!/bin/sh
set -eu

CDPATH= cd -P "$(dirname "$0")/.."

NODE_ENV=development npx eleventy
