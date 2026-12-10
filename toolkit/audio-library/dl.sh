while IFS=$'\t' read u p; do [ -s "$p" ] && continue; mkdir -p "$(dirname "$p")"; curl -s -A Mozilla/5.0 --max-time 60 -o "$p" "$u" || echo FAIL $u; done < "$1"
