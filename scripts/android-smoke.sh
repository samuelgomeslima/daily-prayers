#!/usr/bin/env bash
# Installs the app on the running emulator, opens some screens and fails if it closes by itself.
set -euo pipefail

APP=br.com.santificaivos.app
mkdir -p screens

adb install -r android/app/build/outputs/apk/release/app-release.apk
adb logcat -c

open_screen() {
  adb shell am start -W -a android.intent.action.VIEW -d "dailyprayers:///$1" "$APP" > /dev/null
  sleep "${2:-6}"
  adb exec-out screencap -p > "screens/${1:-today}.png"
}

open_screen "" 20

for screen in prayers rosaries mass-times confession doctrine account privacy settings; do
  open_screen "$screen"
done

adb logcat -d > screens/logcat.txt

if ! adb shell pidof "$APP" || grep -E "FATAL EXCEPTION|ReactNativeJS: .*Error" screens/logcat.txt; then
  echo "The app closed or reported an error."
  exit 1
fi
