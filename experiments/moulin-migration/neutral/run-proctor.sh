#!/usr/bin/env bash
# Proctor only. This command serves the variant; it does not open a browser or modify its state.
set -euo pipefail
cd "$(dirname "$0")/../../.."
port="${DUSK_MOULIN_NEUTRAL_PORT:-}"
if [[ ! "$port" =~ ^[0-9]{4,5}$ ]] || ((10#$port < 1024 || 10#$port > 65535)); then
  printf '%s\n' 'Choisis un port de test cloud libre : DUSK_MOULIN_NEUTRAL_PORT=<port>.' >&2
  exit 2
fi
root=experiments/moulin-migration
target="$root/neutral"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
node --experimental-strip-types "$root/neutral-fixture.ts" 42 --carnet > "$tmp/carnet-base-42.json"
node --experimental-strip-types "$root/neutral-fixture.ts" 42 > "$tmp/etat-initial-42.json"
cmp "$target/carnet-base-42.json" "$tmp/carnet-base-42.json"
cmp "$target/etat-initial-42.json" "$tmp/etat-initial-42.json"
sha256sum "$target/carnet-base-42.json" "$target/etat-initial-42.json"
npm run build:moulin-migration
printf '%s\n' "Observateur : ouvre http://127.0.0.1:$port/ dans un profil de test neuf, importe $target/carnet-base-42.json via l’accueil et reprends dans le monde. Passe la main seulement à partir du vrai camp. Protocole : $target/PROTOCOLE.md"
npm exec -- vite preview --mode moulin-migration --outDir dist-moulin-migration --host 127.0.0.1 --port "$port" --strictPort
