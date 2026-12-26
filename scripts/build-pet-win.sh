#!/usr/bin/env bash
# Self-contained Windows x64 GUI companion. Does not start the Windows binary.
set -euo pipefail
cd "$(dirname "$0")/.."
root="$PWD"
pet="$root/pet/windows"
mode="${1:---linked}"
case "$mode" in --linked|--standalone) ;; *) echo 'Usage: bash scripts/build-pet-win.sh [--linked | --standalone]' >&2; exit 2 ;; esac
export DOTNET_CLI_TELEMETRY_OPTOUT=1 DOTNET_NOLOGO=1 DOTNET_CLI_WORKLOAD_UPDATE_NOTIFY_DISABLE=true
offline=()
if ! command -v dotnet >/dev/null; then
  echo "The Windows build requires the .NET 10 SDK on PATH." >&2
  exit 1
fi
if [[ -n "${QUINTET_NUGET_SOURCE:-}" ]]; then
  offline=(--source "$QUINTET_NUGET_SOURCE")
fi
dotnet --version
node "$pet/portraits.mjs"
tmp=$(mktemp -d "$pet/obj/package.XXXXXXXX")
trap 'rm -rf -- "$tmp"' EXIT
cd "$pet"
destination="$tmp/Quintet-Pet-4.1.0-windows-x64"
dotnet restore QuintetPet.csproj ${offline[@]+"${offline[@]}"}
dotnet restore tests/CoreTests.csproj ${offline[@]+"${offline[@]}"}
dotnet publish QuintetPet.csproj -c Release --no-restore -o "$destination"
dotnet run -c Release --project tests/CoreTests.csproj --no-restore -- "$destination/QuintetPet.exe" "$pet/bin/Release/net10.0-windows/win-x64/QuintetPet.dll"
node tests/pipes.mjs
node notices.mjs "$destination"
if [[ "$mode" == "--linked" ]]; then
  stage="$root/.lab/native41/win32"
  mkdir -p "$stage/Notices"
  cp "$destination"/Notices/*.txt "$stage/Notices/"
  mv "$destination/QuintetPet.exe" "$stage/QuintetPet.exe"
  (cd "$stage" && shasum -a 256 QuintetPet.exe)
  exit 0
fi
mkdir -p "$root/dist"
archive="$(basename "$destination").zip"
(cd "$tmp" && zip -q -X -r "$archive" "$(basename "$destination")" && unzip -tq "$archive")
mv "$tmp/$archive" "$root/dist/$archive"
cd "$root/dist"
shasum -a 256 "$archive" | tee "$archive.sha256"
