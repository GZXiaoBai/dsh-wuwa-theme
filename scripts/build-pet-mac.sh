#!/bin/bash
# macOS build only. Runtime uses AppKit and the artwork included in the app.
set -euo pipefail
cd "$(dirname "$0")/.."
src=pet/macos
tmp="$(mktemp -d "${TMPDIR:-/tmp}/quintet-pet.XXXXXXXX")"
clean_stage(){
  [[ -n "$tmp" && -d "$tmp" && "$(basename "$tmp")" == quintet-pet.???????? ]] || return
  node -e 'require("node:fs").rmSync(process.argv[1],{recursive:true})' "$tmp"
}
trap clean_stage EXIT
release="$tmp/distribution"
app="$release/鸣潮五重奏桌宠.app"
contents="$app/Contents"
binary="$contents/MacOS/QuintetPet"
resources="$contents/Resources"
zip=dist/DSH-4.0.0-Pet-macOS-universal.zip
mkdir -p "$resources" "$contents/MacOS" "$tmp/Quintet.iconset" dist
cp "$src/Info.plist" "$contents/"
cp "$src/README.md" "$release/使用说明.md"
plutil -lint "$contents/Info.plist"

sdk="$(xcrun --sdk macosx --show-sdk-path)"
for arch in arm64 x86_64; do
  xcrun swiftc -swift-version 5 -Osize -whole-module-optimization -parse-as-library -sdk "$sdk" -target "$arch-apple-macosx13.0" "$src/"*.swift -o "$tmp/Pet-$arch"
done
lipo -create "$tmp/Pet-arm64" "$tmp/Pet-x86_64" -output "$binary"
arches=" $(lipo -archs "$binary") "
[[ "$arches" == *" arm64 "* && "$arches" == *" x86_64 "* ]]
lipo -info "$binary"

node --input-type=module - "$resources" "$tmp/Quintet.iconset" <<'JS'
import {mkdirSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import {solo,styles,collection} from './catalog.js'
const [dest,icons]=process.argv.slice(2)
let n=0
for(const h of solo)for(const s of styles){
  const folder=join(dest,'Cast',h,s)
  mkdirSync(folder,{recursive:true})
  for(const key of collection(h)){
    const src=join('assets',h==='phoebe'?'':h,s,key+'.webp')
    await sharp(src).ensureAlpha().png().toFile(join(folder,key+'.png'))
    n++
  }
}
assert.equal(n,250)
for(const dip of [16,32,128,256,512])for(const scale of [1,2]){
  const size=dip*scale
  await sharp('assets/xixi/sticker/hello.webp').resize(size,size).png().toFile(join(icons,'icon_'+dip+'x'+dip+(scale===2?'@2x':'')+'.png'))
}
JS
iconutil -c icns "$tmp/Quintet.iconset" -o "$resources/Quintet.icns"
codesign --force --sign - --timestamp=none "$app"
codesign --verify --deep --strict --verbose=2 "$app"
"$binary" --check-bundle
ditto -c -k --norsrc --noextattr "$release" "$tmp/pet.zip"
unzip -tq "$tmp/pet.zip"
mv -f "$tmp/pet.zip" "$zip"
shasum -a 256 "$zip"
