#!/usr/bin/env bash
# Lightweight credential scanner for JanSamadhan.
# Usage:
#   Scripts/secret-scan.sh            # scan all tracked files in the working tree
#   Scripts/secret-scan.sh --staged   # scan staged versions of changed files (pre-commit)
set -euo pipefail

mode="${1:-all}"
if [[ "$mode" != "all" && "$mode" != "--staged" ]]; then
  echo "Usage: $0 [--staged]" >&2
  exit 2
fi

root="$(git rev-parse --show-toplevel)"
cd "$root"

rules=(
  "private-key|-----BEGIN [A-Z ]*PRIVATE KEY-----"
  "aws-access-key|AKIA[0-9A-Z]{16}"
  "github-token|(gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,})"
  "openai-key|sk-[A-Za-z0-9_-]{20,}"
  "slack-token|xox[baprs]-[A-Za-z0-9-]{10,}"
  "google-api-key|AIza[0-9A-Za-z_-]{35}"
  "url-with-password|(postgres(ql)?|mysql|mssql|sqlserver|mongodb(\\+srv)?)://[^/:[:space:]]+:[^@[:space:]]+@"
  "connection-string-password|(;|[\"']?(Server|Data Source|Host|User Id|Uid|Initial Catalog)[[:space:]]*=)[^;\"']{0,160}(Password|Pwd)[[:space:]]*=[[:space:]]*[^;\"'[:space:]]{6,}"
  "hardcoded-fallback|(ADMIN_PASSWORD|Admin:Password|adminPassword|password|passwd|secret|api[_-]?key|apikey|token)[^#]{0,120}(\\?\\?|\\|\\|)[[:space:]]*[\"'][^\"'[:space:]]{3,}[\"']"
  "literal-credential|(ADMIN_PASSWORD|adminPassword|password|passwd|pwd|secret|api[_-]?key|apikey|token|client[_-]?secret)[\"']?[[:space:]]*(=|:)[[:space:]]*[\"'][^\"'[:space:]]{4,}[\"']"
)

grep_args=()
for spec in "${rules[@]}"; do
  grep_args+=(-e "${spec#*|}")
done

# Values that are clearly documentation placeholders rather than real credentials.
allowlist="(^|[^[:alnum:]_])(example|changeme|change-me|placeholder|replace[-_]?with|redacted|dummy|sample|not[-_]?a[-_]?real|your[-_]|N/?A|<[^>]+>|\\*{3,}|\\.{3,})([^[:alnum:]_]|$)"

found=0
tmp_file="$(mktemp)"
trap 'rm -f "$tmp_file"' EXIT

is_excluded_path() {
  case "$1" in
    [Ss]cripts/secret-scan.sh|.githooks/*) return 0 ;;
    *) return 1 ;;
  esac
}

is_blocked_path() {
  local base="${1##*/}"
  case "$base" in
    .env|.env.*)
      [[ "$base" == ".env.example" ]] && return 1
      return 0
      ;;
    appsettings.Development.json|appsettings.Production.json|appsettings.Local.json) return 0 ;;
    *.pfx|*.p12|*.pem|*.key) return 0 ;;
    *) return 1 ;;
  esac
}

if [[ "$mode" == "--staged" ]]; then
  file_list_cmd=(git diff --cached --name-only --diff-filter=ACMR -z)
else
  file_list_cmd=(git ls-files -z)
fi

while IFS= read -r -d '' file; do
  if is_excluded_path "$file"; then
    continue
  fi

  if is_blocked_path "$file"; then
    echo "$file: blocked file type (environment/secret/config/private key)" >&2
    found=1
    continue
  fi

  if [[ "$mode" == "--staged" ]]; then
    git show ":$file" > "$tmp_file" 2>/dev/null || continue
  else
    [[ -f "$file" ]] || continue
    cp -- "$file" "$tmp_file"
  fi

  # Skip binary and empty files.
  grep -Iq . "$tmp_file" || continue

  matches="$(grep -Ein "${grep_args[@]}" -- "$tmp_file" || true)"
  [[ -z "$matches" ]] && continue

  while IFS= read -r match; do
    [[ -z "$match" ]] && continue
    line_no="${match%%:*}"
    line_text="${match#*:}"

    if printf '%s\n' "$line_text" | grep -Eiq -- "$allowlist"; then
      continue
    fi

    printf '%s:%s: possible committed secret (value not shown)\n' "$file" "$line_no" >&2
    found=1
  done <<< "$matches"
done < <("${file_list_cmd[@]}")

if [[ "$found" -ne 0 ]]; then
  echo "Secret scan failed: remove credentials or load them from environment variables." >&2
  exit 1
fi

echo "Secret scan passed."
