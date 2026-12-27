#!/bin/bash
# needs: aapt apksigner zipalign dalvik-exchange libandroid-23-java, a JDK, python3
set -e; cd "$(dirname "$0")"; J=/usr/lib/android-sdk/platforms/android-23/android.jar
rm -rf out; mkdir -p out/gen out/cls
[ -f ascent.keystore ] || { head -c 18 /dev/urandom | base64 | tr -d '/+=' > keystore-password.txt; keytool -genkeypair -keystore ascent.keystore -storepass "$(cat keystore-password.txt)" -alias ascent -keyalg RSA -keysize 2048 -validity 12000 -dname "CN=Ascent"; }
aapt package -f -m -J out/gen -M AndroidManifest.xml -S res -A assets -I $J -F out/a.apk
javac -nowarn -source 8 -target 8 -bootclasspath $J -d out/cls $(find src out/gen -name '*.java') 2>&1 | grep -E 'error|\.java:' || true
dalvik-exchange --dex --output=out/classes.dex out/cls
(cd out && aapt add -k a.apk classes.dex >/dev/null)
zipalign -f 4 out/a.apk out/b.apk
apksigner sign --ks ascent.keystore --ks-pass file:keystore-password.txt --out Ascent.apk out/b.apk
apksigner verify --verbose Ascent.apk | head -5; ls -la Ascent.apk
