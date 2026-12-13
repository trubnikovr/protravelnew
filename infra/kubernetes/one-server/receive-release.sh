#!/usr/bin/env bash
set -euo pipefail

# Install this receiver outside the checkout and bind it to a dedicated SSH key
# with authorized_keys' command= restriction. Paths are server configuration.
repository=/opt/caravantur/repository
configuration=/etc/caravantur
context=default

if [[ ! ${SSH_ORIGINAL_COMMAND:-} =~ ^deploy\ ([0-9a-f]{40})$ ]]; then
  echo 'Expected deploy followed by a full commit SHA' >&2
  exit 1
fi
sha=${BASH_REMATCH[1]}
cd "$repository"
git fetch origin main
git merge-base --is-ancestor "$sha" refs/remotes/origin/main
python3 - "$sha" <<'PY'
import json
import sys
import urllib.request

sha = sys.argv[1]
url = ('https://api.github.com/repos/trubnikovr/protravelnew/actions/workflows/'
       f'ci.yml/runs?head_sha={sha}&status=success&per_page=100')
request = urllib.request.Request(url, headers={'Accept': 'application/vnd.github+json', 'User-Agent': 'caravantur-deploy'})
with urllib.request.urlopen(request, timeout=20) as response:
    runs = json.load(response)['workflow_runs']
if not any(run['event'] == 'push' and run['head_branch'] == 'main' and run['head_sha'] == sha for run in runs):
    raise SystemExit('No successful main-branch push CI run for this commit')
PY
temporary=$(mktemp -d)
cleanup() {
  cd "$repository" || return
  git worktree remove --force "$temporary/release" 2>/dev/null || true
  rmdir "$temporary" 2>/dev/null || true
}
trap cleanup EXIT
git worktree add --detach "$temporary/release" "$sha"
install -m 600 "$configuration/domains.env" "$temporary/release/infra/kubernetes/one-server/domains.env"
install -m 600 "$configuration/config.yaml" "$temporary/release/infra/kubernetes/one-server/config.yaml"
cd "$temporary/release"
python3 infra/kubernetes/one-server/release.py --sha "$sha" --context "$context" --apply
