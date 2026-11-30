#!/usr/bin/env bash
# Reads the local Supabase stack's URL and keys and writes them to $GITHUB_ENV
# (or prints them). Handles both the new (publishable/secret) and legacy key names.
set -euo pipefail
eval "$(npx supabase status -o env 2>/dev/null)"
URL="${API_URL:?API_URL missing from supabase status}"
PUB="${PUBLISHABLE_KEY:-${ANON_KEY:-}}"
SEC="${SECRET_KEY:-${SERVICE_ROLE_KEY:-}}"
if [[ -z "$PUB" || -z "$SEC" ]]; then echo "Could not read Supabase keys" >&2; exit 1; fi
out="${GITHUB_ENV:-/dev/stdout}"
{
  echo "SUPABASE_URL=$URL"
  echo "SUPABASE_PUBLISHABLE_KEY=$PUB"
  echo "SUPABASE_SECRET_KEY=$SEC"
  echo "NEXT_PUBLIC_SUPABASE_URL=$URL"
  echo "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=$PUB"
} >> "$out"
# Keys of a throwaway local stack, but mask them in logs anyway.
if [[ -n "${GITHUB_ACTIONS:-}" ]]; then echo "::add-mask::$PUB"; echo "::add-mask::$SEC"; fi
