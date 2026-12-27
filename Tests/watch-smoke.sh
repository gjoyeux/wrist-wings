#!/bin/bash
# Run from the repository root on a Mac with Xcode and a watchOS simulator SDK.
set -euo pipefail
out="$PWD/watch-captures"
mkdir -p "$out"
work=$(mktemp -d)
device=""
cleanup() {
    if [[ -n "$device" ]]; then
        xcrun simctl shutdown "$device" || true
        xcrun simctl delete "$device" || true
    fi
}
trap cleanup EXIT

watch_runtime() {
    xcrun simctl list runtimes -j | python3 -c '
import json,sys
versions = [(tuple(map(int,r["version"].split("."))),r["identifier"])
            for r in json.load(sys.stdin)["runtimes"]
            if r["isAvailable"] and ".watchOS-" in r["identifier"]
            and int(r["version"].split(".")[0]) >= 11]
print(max(versions)[1] if versions else "")'
}
runtime=$(watch_runtime)
if [[ -z "$runtime" ]]; then
    xcodebuild -downloadPlatform watchOS
    runtime=$(watch_runtime)
fi
test -n "$runtime"
model=$(xcrun simctl list devicetypes -j | python3 -c '
import json,sys
print(next(d["identifier"] for d in json.load(sys.stdin)["devicetypes"]
           if "Series 10" in d["name"] and "42mm" in d["name"].replace(" ","")))')
echo "$model $runtime"
device=$(xcrun simctl create "Wrist Wings 42mm" "$model" "$runtime")
xcrun simctl boot "$device"
xcrun simctl bootstatus "$device" -b
bundle=fr.wristwings.arcade
capture() {
    local app="$1" scene="$2"
    xcrun simctl install "$device" "$app"
    xcrun simctl launch "$device" "$bundle"
    sleep 5
    xcrun simctl io "$device" screenshot "$out/$scene.png"
    local dimensions
    dimensions=$(sips -g pixelWidth -g pixelHeight "$out/$scene.png")
    echo "$dimensions"
    grep -Eq 'pixelWidth: 374
    xcrun simctl terminate "$device" "$bundle"
}
# First run the unmodified app built by the standard project check.
capture "$1" ready

# Only the disposable copy enters flight automatically. No tap is simulated.
cp -R App WristWings.xcodeproj "$work/"
python3 - "$work/App/FlightView.swift" <<'PY'
from pathlib import Path
import sys
p = Path(sys.argv[1])
source = p.read_text()
marker = ".onAppear { crownFocus = true; lastTick = Date() }"
assert source.count(marker) == 1
p.write_text(source.replace(marker, ".onAppear { game.launch(); crownFocus = true; lastTick = Date() }"))
PY
xcodebuild -quiet -project "$work/WristWings.xcodeproj" -scheme WristWings -configuration Debug \
    -sdk watchsimulator -destination "id=$device" -derivedDataPath "$work/derived" CODE_SIGNING_ALLOWED=NO build
capture "$work/derived/Build/Products/Debug-watchsimulator/WristWings.app" flight
 <<< "$dimensions"
    grep -Eq 'pixelHeight: 446
    xcrun simctl terminate "$device" "$bundle"
}
# First run the unmodified app built by the standard project check.
capture "$1" ready

# Only the disposable copy enters flight automatically. No tap is simulated.
cp -R App WristWings.xcodeproj "$work/"
python3 - "$work/App/FlightView.swift" <<'PY'
from pathlib import Path
import sys
p = Path(sys.argv[1])
source = p.read_text()
marker = ".onAppear { crownFocus = true; lastTick = Date() }"
assert source.count(marker) == 1
p.write_text(source.replace(marker, ".onAppear { game.launch(); crownFocus = true; lastTick = Date() }"))
PY
xcodebuild -quiet -project "$work/WristWings.xcodeproj" -scheme WristWings -configuration Debug \
    -sdk watchsimulator -destination "id=$device" -derivedDataPath "$work/derived" CODE_SIGNING_ALLOWED=NO build
capture "$work/derived/Build/Products/Debug-watchsimulator/WristWings.app" flight
 <<< "$dimensions"
    xcrun simctl terminate "$device" "$bundle"
}
# First run the unmodified app built by the standard project check.
capture "$1" ready

# Only the disposable copy enters flight automatically. No tap is simulated.
cp -R App WristWings.xcodeproj "$work/"
python3 - "$work/App/FlightView.swift" <<'PY'
from pathlib import Path
import sys
p = Path(sys.argv[1])
source = p.read_text()
marker = ".onAppear { crownFocus = true; lastTick = Date() }"
assert source.count(marker) == 1
p.write_text(source.replace(marker, ".onAppear { game.launch(); crownFocus = true; lastTick = Date() }"))
PY
xcodebuild -quiet -project "$work/WristWings.xcodeproj" -scheme WristWings -configuration Debug \
    -sdk watchsimulator -destination "id=$device" -derivedDataPath "$work/derived" CODE_SIGNING_ALLOWED=NO build
capture "$work/derived/Build/Products/Debug-watchsimulator/WristWings.app" flight
