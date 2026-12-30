#!/usr/bin/env bash
# Publishes a release named after the data version in CITATION.cff, unless there is one already.
# The release holds the code, the source files and the calculated tables as they are in this commit.
set -euo pipefail
version=$(sed -n 's/^version: "\(.*\)"$/\1/p' CITATION.cff)
[[ "$version" =~ ^[0-9]{4}-[0-9]{2}-[0-9]{2}-[0-9a-f]{7}$ ]] || { echo "::error::no data version in CITATION.cff"; exit 1; }
tag="data-$version"
if gh release view "$tag" >/dev/null 2>&1; then echo "$tag already exists"; exit 0; fi
gh release create "$tag" --target "$(git rev-parse HEAD)" --title "Data version $version" \
  --notes "Fixed copy of the code, source files (data/raw) and calculated tables (data/derived) behind data version $version. Source data: Department of Statistics Malaysia via OpenDOSM, and KPDN PriceCatcher, CC BY 4.0, changed here. Not an official DOSM product."
