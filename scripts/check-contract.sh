#!/usr/bin/env bash
set -euo pipefail

base=${1:?Usage: bash scripts/check-contract.sh BASE_CHECKOUT}
base=$(cd "$base" && pwd)
if [[ ! -f "$base/openapi/openapi.yaml" ]]; then
  echo '::notice::No modular OpenAPI entry point in the base checkout. This comparison starts after the modular spec lands.'
  exit 0
fi

repo=$(pwd)
redocly="$repo/node_modules/.bin/redocly"
work=$(mktemp -d)
trap 'unlink "$work/base.yaml" 2>/dev/null || true; unlink "$work/base-lint.json" 2>/dev/null || true; unlink "$work/head-lint.json" 2>/dev/null || true; rmdir "$work"' EXIT
bundle=dist/plex-open-api.yaml
test -s "$bundle"
(cd "$base" && "$redocly" bundle openapi/openapi.yaml --component-renaming-conflicts-severity=error --output "$work/base.yaml")

if ! command -v oasdiff >/dev/null; then
  version=1.42.0
  archive="oasdiff_${version}_linux_amd64.tar.gz"
  checksum=38e86350eac8a1cb6e0dfe2e87b0fee04ebb44f552e2db693ce7284cbaed9462
  archive_file="dist/$archive"
  curl --fail --silent --show-error --location --output "$archive_file" "https://github.com/oasdiff/oasdiff/releases/download/v$version/$archive"
  printf '%s  %s\n' "$checksum" "$archive_file" | sha256sum --check
  tar -xzf "$archive_file" -C dist oasdiff
  export PATH="$repo/dist:$PATH"
fi

status=0
oasdiff breaking "$work/base.yaml" "$bundle" --allow-external-refs=false --fail-on WARN || status=$?

# Compare warning occurrences, not totals or line numbers: fixing one warning
# must not make room for a different warning, and moving lines is not a regression.
(cd "$base" && "$redocly" lint openapi/openapi.yaml --format json --max-problems 100000) > "$work/base-lint.json"
"$redocly" lint openapi/openapi.yaml --format json --max-problems 100000 > "$work/head-lint.json"
if ! jq -ne --slurpfile base "$work/base-lint.json" --slurpfile head "$work/head-lint.json" '
  def warnings:
    [.problems[] | select(.severity == "warn") |
      {rule: .ruleId, message, locations: [.location[] | {file: .source.ref, pointer}]}]
    | group_by(.) | map({warning: .[0], count: length});
  ($base[0] | warnings | map({key: (.warning | tojson), value: .count}) | from_entries) as $known
  | [$head[0] | warnings[] | .count -= ($known[.warning | tojson] // 0) | select(.count > 0)]
  | if length == 0 then "No new lint warnings." else error("New lint warnings:\n\(.)") end
'; then
  status=1
fi
exit "$status"
