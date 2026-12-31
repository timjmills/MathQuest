#!/usr/bin/env bash
# Two-slot browser runner (owner rule: at most two browser-using processes in a container).
#   tests/scripts/mq-browser-run.sh node tests/scripts/ws-boot-smoke.cjs
# Waits for a free slot (flock on /tmp/mq-browser-slot.{1,2}.lock), exports MQ_BROWSER_SLOT=1|2 and runs the
# command while holding it; the slot frees when the command exits (even on a crash: flock dies with the fd).
# Fairness: waiters first queue on /tmp/mq-browser-queue.lock (a blocking flock), so only the head of the queue
# polls the slots; a process that just freed a slot joins the back of the queue instead of winning it again.
# ws-precritic copies this file to /tmp/mq-browser-run.sh when that path is missing (fresh containers).
# MQ_BROWSER_SLOTS overrides the slot count (default 2); MQ_BROWSER_WAIT_LOG=1 prints the wait on stderr.
set -u
[ $# -ge 1 ] || { echo "usage: mq-browser-run.sh <command> [args...]" >&2; exit 2; }
# Nested slots are refused (process rule 8a): the outer call holds a slot while the inner one queues for another, and two such
# commands at once wait for each other without end. MQ_BROWSER_NEST=1 is the one meant exception: ws-deploy-gates' exclusive
# gate, which takes both slots on purpose while nothing else runs. ws-backtest and ws-precritic take the slots themselves.
if [ -n "${MQ_BROWSER_SLOT:-}" ] && [ "${MQ_BROWSER_NEST:-0}" != 1 ]; then
  echo "mq-browser-run: FAIL (nested: this process already holds browser slot $MQ_BROWSER_SLOT; run the command directly: $*)" >&2; exit 64
fi
case " $* " in *ws-backtest.mjs\ *|*ws-precritic.cjs\ *)
  echo "mq-browser-run: FAIL (ws-backtest and ws-precritic take the browser slots themselves; run them without mq-browser-run.sh)" >&2; exit 64 ;;
esac
SLOTS=${MQ_BROWSER_SLOTS:-2}
start=$(date +%s)
exec {qfd}>>/tmp/mq-browser-queue.lock
flock "$qfd"
while :; do
  for s in $(seq 1 "$SLOTS"); do
    exec {fd}>>"/tmp/mq-browser-slot.$s.lock"
    if flock -n "$fd"; then
      exec {qfd}>&-
      waited=$(( $(date +%s) - start ))
      [ "${MQ_BROWSER_WAIT_LOG:-0}" = 1 ] && [ $waited -gt 0 ] && echo "mq-browser-run: slot $s after ${waited}s" >&2
      export MQ_BROWSER_SLOT=$s
      # The command runs WITHOUT the slot's fd (lf-engine 2026-11-12): a child that outlives it - puppeteer's Chrome is
      # launched detached, so a killed gate leaves it running - would otherwise hold the slot's flock forever, and with
      # both slots held every later browser gate waited without end (a 7,000 s silent ws-backtest hang). This shell
      # alone holds the slot, and frees it when the command exits.
      "$@" {fd}>&-
      rc=$?
      exec {fd}>&-
      exit $rc
    fi
    exec {fd}>&-
  done
  sleep 1
done
