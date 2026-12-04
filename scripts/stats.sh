#!/usr/bin/env bash
# Read the Sub-Ready anonymous counters. Read-only (uses /get, never /hit). No account, no key.
# Usage: scripts/stats.sh            all counters
#        NS=other-namespace scripts/stats.sh
# One counter by hand: curl -s https://abacus.jasoncameron.dev/get/getsubready-com/visit
# Counters that were never hit return 404 and show as 0. Counters expire after 6 months without a hit or a read.
# Totals are all-time (they do not reset). Run it twice a day and subtract to get a daily number.
NS="${NS:-getsubready-com}"
BASE="https://abacus.jasoncameron.dev/get/$NS"
SRCS="pack text principal onfile x reddit facebook producthunt directory school friend other"
KEYS="visit page-index page-binder page-compare page-request page-privacy page-terms page-refunds trial_start tool_seen gaps_checked plan_built try_example binder_pack copy_text print subscribe_teacher subscribe_building approved_teacher approved_building"
for s in $SRCS; do KEYS="$KEYS src-$s"; done
printf "Sub-Ready counters (%s) at %s\n" "$NS" "$(date '+%Y-%m-%d %H:%M %Z')"
for k in $KEYS; do
  out=$(curl -s -m 15 -w ' %{http_code}' "$BASE/$k")
  code="${out##* }"; body="${out% *}"
  case "$code" in
    200) v=$(printf '%s' "$body" | sed -n 's/.*"value":\([0-9]*\).*/\1/p') ;;
    404) v=0 ;;
    *)   v="error(HTTP $code)" ;;
  esac
  printf "%-20s %s\n" "$k" "$v"
  sleep 0.4   # stay under the API's 30 requests / 10 s limit
done
