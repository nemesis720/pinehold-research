#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
BT="${BUILD_TOOLS:-${ANDROID_HOME:-/opt/android-sdk}/build-tools/35.0.0}"
JAR="${ANDROID_JAR:-${ANDROID_HOME:-/opt/android-sdk}/platforms/android-35/android.jar}"
root="$PWD"
node tools/bundle.cjs
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
mkdir -p "$tmp"/{classes,dex,assets}
node tools/stage-android.cjs "$tmp/assets"
"$BT/aapt2" compile --dir android/res -o "$tmp/res.zip"
"$BT/aapt2" link -o "$tmp/unsigned.apk" -I "$JAR" --manifest android/AndroidManifest.xml -A "$tmp/assets" "$tmp/res.zip"
compiler=(javac)
if [[ -n "${ECJ_JAR:-}" ]]; then compiler=(java -jar "$ECJ_JAR"); fi
"${compiler[@]}" -source 8 -target 8 -proc:none -bootclasspath "$JAR:$BT/core-lambda-stubs.jar" -d "$tmp/classes" android/src/MainActivity.java
"$BT/d8" --release --min-api 26 --lib "$JAR" --output "$tmp/dex" "$tmp"/classes/com/pinehold/rangers/*.class
(cd "$tmp/dex"; zip -q -0 "$tmp/unsigned.apk" classes.dex)
"$BT/zipalign" -f 4 "$tmp/unsigned.apk" "$tmp/aligned.apk"
key="${PINEHOLD_KEY:-$HOME/.android/pinehold-valley.jks}"
if [ ! -f "$key" ]; then
  mkdir -p "$(dirname "$key")"
  keytool -genkeypair -alias pinehold -storepass:env PINEHOLD_PASSWORD -keypass:env PINEHOLD_PASSWORD -keyalg RSA -keysize 3072 -validity 10000 -dname "CN=Pinehold Local Build" -keystore "$key" -storetype JKS
fi
"$BT/apksigner" sign --ks "$key" --ks-pass env:PINEHOLD_PASSWORD --key-pass env:PINEHOLD_PASSWORD --out "$root/dist/Pinehold.apk" "$tmp/aligned.apk"
"$BT/apksigner" verify --verbose "$root/dist/Pinehold.apk"
"$BT/zipalign" -c 4 "$root/dist/Pinehold.apk"
"$BT/aapt" dump badging "$root/dist/Pinehold.apk"

