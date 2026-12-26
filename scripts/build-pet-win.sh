#!/usr/bin/env bash
# Self-contained Windows x64 GUI companion. Does not start the Windows binary.
set -euo pipefail
cd "$(dirname "$0")/.."
root="$PWD"
pet="$root/pet/windows"
export DOTNET_CLI_TELEMETRY_OPTOUT=1 DOTNET_NOLOGO=1 DOTNET_CLI_WORKLOAD_UPDATE_NOTIFY_DISABLE=true
offline=()
if ! command -v dotnet >/dev/null && [[ -x "$root/../DSH Computer Use/.lab/dotnet/dotnet" ]]; then
  sdk="$root/../DSH Computer Use/.lab"
  export PATH="$sdk/dotnet:$PATH" DOTNET_CLI_HOME="$pet/obj/cli" NUGET_PACKAGES="$sdk/sdk-home/.nuget/packages"
  offline=(--source "$NUGET_PACKAGES" -p:NuGetAudit=false)
fi
dotnet --version
node "$pet/portraits.mjs"
mkdir -p "$root/dist"
tmp=$(mktemp -d "$pet/obj/package.XXXXXXXX")
trap 'rm -rf -- "$tmp"' EXIT
cd "$pet"
destination="$tmp/Quintet-Pet-4.0.0-windows-x64"
dotnet restore QuintetPet.csproj ${offline[@]+"${offline[@]}"}
dotnet restore tests/CoreTests.csproj ${offline[@]+"${offline[@]}"}
dotnet publish QuintetPet.csproj -c Release --no-restore -o "$destination"
dotnet run -c Release --project tests/CoreTests.csproj --no-restore -- "$destination/QuintetPet.exe" "$pet/bin/Release/net10.0-windows/win-x64/QuintetPet.dll"
node notices.mjs "$destination"
archive="$(basename "$destination").zip"
(cd "$tmp" && zip -q -X -r "$archive" "$(basename "$destination")" && unzip -tq "$archive")
mv "$tmp/$archive" "$root/dist/$archive"
cd "$root/dist"
shasum -a 256 "$archive" | tee "$archive.sha256"
