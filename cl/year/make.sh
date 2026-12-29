#!/bin/sh
# Turns book.html into the two PDFs (A4 and US Letter). Usage: sh make.sh <folder to put them in>
cd "$(dirname "$0")" || exit 1
C="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
for s in a4 letter; do
  "$C" --headless=new --disable-gpu --no-pdf-header-footer --virtual-time-budget=15000 --user-data-dir="$(mktemp -d)" --print-to-pdf="$1/the-year-i-did-it-$s.pdf" "file://$PWD/book.html?$s" 2>/dev/null
done
ls -l "$1"/the-year-i-did-it-*.pdf
