# Wrist Wings ✈️

A pocket-sized, retro biplane arcade game inspired by the premise of Sopwith (1984), reimagined for Apple Watch Series 10 and modern web browsers.

**[Play the web edition](https://gjoyeux.github.io/wrist-wings/)** · **[MIT License](LICENSE)**

## Gameplay

**v0.11 — Storm clouds and lunar rings**

Launch from a carrier in Coral Sea and clear the orange fleet. In Thunder Pass, weave around small electric clouds at different heights. Finish with Moon Rush, a 30-second bonus with five alien saucers worth 100 points each. Fly through five gold rings in either direction for 50 points each. Misses cost nothing. No lives are at risk on the Moon.

**v0.9 — Endless rounds**

After Moon Rush, tap the next round button to fly Green Valley again. Keep your score, remaining lives, rank progress and guided bombs. Raids arrive sooner and aircraft fire more often through round six. Plane handling and tank speed stay the same.

On watchOS, turn the Crown to climb or dive. Tap FIRE, BOMB, TURN or LAND on screen. Tap the sky to turn, or GO to leave the pit.

**v0.8 — Rescue run**

Catch the striped parachute for two guided bonus bombs. BOMB spends these first and pulls them toward a nearby orange objective. Fly low over the waving pilot for 100 points. Earn Pilot, Ace and Legend at 100, 300 and 600 points in one life. Watch the windsock, the crew salute after a full stop and the flashing fuel warning below 15%. An empty tank triggers a smoking dive and crash.

**v0.7 — Live pit stops:** LAND starts a two-second approach. Pixel mechanics reload rounds and bombs (3 s), refuel (4 s), then repair the plane (5 s). Press GO at any moment, even on approach. Keep the supplies already loaded. The airfield stays vulnerable, even after the crew finishes. Watch the engine exhaust return when service ends.

**v0.6 — Air encounters:** The plane turns back at either edge. A falling bomb can score a direct hit on an airborne patrol or red raider. Watch for bright horizontal shots from enemy aircraft. Explosions scatter pixel embers and leave brief smoke clouds.

**v0.5.3 — Side-view turns:** TURN mirrors the original sprite in 0.3 seconds without climbing. The latest pitch press takes over immediately. Releasing it returns to neutral without replaying older presses. Previous pitch commands clear on entry. Press and hold UP or DOWN during the turn to steer on exit.

**v0.5.1 — Gentler handling:** Cruise speed drops from 61 to 46, with quicker leveling and more fuel time. A single slow tank stops outside home. A warning precedes its pink pulse. Stop the tank before the pulse lands to save a base HP.

**v0.5 — Airfield defence:** Press TURN to reverse. Enemy patrols launch from hangars as you approach. Watch the pink tank markers on the map. Stop tanks before their pulse lands for 40 points each. Destroying hangars stops new launches.

**v0.4.4 — Bounded steering:** UP and DOWN climb or dive up to 40°. Tap the flight area or press T for one half-turn.

**v0.4.3 — Assisted leveling:** Release to fly level. Near the ceiling the plane gently descends first. The Crown returns to neutral after a short pause.

**v0.4.2 — Watch preview:** Choose a [Series 10 display](https://support.apple.com/en-la/121202) above the game. The rounded web layout uses 416 × 496 or 374 × 446 pixels including controls and scales down to fit a phone. Switching sizes keeps your flight running.

**v0.4.1 — Up/down controls:** Start a climb or dive facing either way. Pause briefly between Crown gestures.

**v0.4 — Dynamic weather:** Rain, snow and dust storms arrive in waves in the three locations, with gentle gusts that affect the plane and readable weather indicators.

**v0.3 — Defend your airfield:** Three aircraft HP, a short damage grace period, repairs on landing, three airfield HP and recurring red arcade raiders. Intercept them for bonus points; losing the home airfield ends the game. The redesigned profile has one visible main wheel and a tail skid.

**Five missions and a bonus:** Green Valley, Alpine Pass, Desert Canyon, Coral Sea, Thunder Pass and Moon Rush. A redesigned two-wing sprite stays visually upright when flying left after a loop, and collidable terrain and fixed-pattern fictional AA turrets add variety. Clear each level to advance, keeping your lives and score.

Take off from your airfield, fly over an illustrated scrolling landscape, clear the orange objectives and return to your airfield to refuel. You have three lives and limited ammunition, with a persistent local high score. Everything is single-player, offline-friendly and fictional.

| Action | Apple Watch | Web |
|---|---|---|
| Start / restart | Take off button | Take off button, Enter |
| Climb / dive | Digital Crown increase / decrease | Hold ↑ / ↓ or UP / DOWN; scroll over the game |
| Reverse direction | TURN or tap flight area | TURN, T or tap flight area |
| Fire | Fire button | Space or Fire button |
| Drop bomb | Bomb button | B or Bomb button |
| Leave pit | GO | GO or Enter |
| Land | LAND near home | L or LAND near home |

Press TURN or tap the flight area to fly back. Within 100 units of home, LAND works at any height. Press GO or Enter to leave immediately, or stay for 14 seconds of service. The game freezes when the watch display is inactive or a web tab is hidden.

## Native watchOS edition

An independent SwiftUI / Canvas app targeting watchOS 10 or later. No iPhone companion app, backend, dependencies or network permissions.

1. Clone this repository, then open `WristWings.xcodeproj` on a Mac with Xcode and the watchOS SDK.
2. Select the WristWings scheme, choose a Series 10 simulator (42 or 46 mm) and press Run.
3. For a physical watch, configure your Apple Account in Xcode > Settings > Accounts, select your development team in Signing & Capabilities and adjust the bundle identifier if needed. Pair the phone/watch with Xcode and enable Developer Mode if prompted, then select the watch and press Run. A free Personal Team development installation expires periodically (typically seven days).

See [Apple's independent watchOS apps guide](https://developer.apple.com/documentation/watchos-apps/creating-independent-watchos-apps) and [device/simulator setup guide](https://developer.apple.com/documentation/xcode/running-your-app-on-simulated-or-physical-devices).

## Web edition

A standalone HTML/CSS/JavaScript game in [docs/](docs/). It mirrors the Swift gameplay rules and palette, with touch, keyboard and wheel controls; it is not an Apple Watch emulator. No analytics, dependencies, servers or account required.

Run locally:

```sh
python3 -m http.server 8000 --directory docs
# Visit http://localhost:8000
```

GitHub Pages: repository Settings → Pages → Deploy from a branch → main → /docs → Save. If the root of main is selected instead, the root index redirects to the game under /docs/.

## Architecture

See [SPEC.md](SPEC.md) for the platform-neutral gameplay contract and acceptance criteria.

- `App/FlightGame.swift`: pure Swift simulation, independent of watchOS.
- `App/FlightView.swift`: crown input, touch controls, score and haptics.
- `App/FlightCanvas.swift`: procedural pixel-style drawing.
- `docs/game.mjs`: matching JavaScript simulation.
- `docs/play.mjs`: browser input, rendering and local score storage.
- `Tests/`: Swift and JavaScript simulation checks and project validation.

## Verification

### Series 10 simulator smoke test

[Run 52100788294](https://github.com/gjoyeux/wrist-wings/actions/runs/52100788294) passed the 27 web tests, project structure check, Swift core checks, unsigned build and launch checks on a 42 mm Series 10 simulator with watchOS 26.2. Both screenshots measured 374 × 446 pixels.

- [Corrected launch](Tests/Evidence/0.11-42mm-ready.png) shows three complete help lines, unobstructed PLANE and BASE meters and the full TAKE OFF button.
- [In-flight check](Tests/Evidence/0.11-42mm-flight.png) shows all four controls in one row. The test copy took off automatically. Touch, Crown and physical hardware behavior remain unverified.

#### Before the compact layout change

[Run 52099740835](https://github.com/gjoyeux/wrist-wings/actions/runs/52099740835) passed all 27 web tests, the structure check, Swift core checks and the unsigned build. The native app launched on a 42 mm Series 10 simulator running watchOS 26.2. Both captures are 374 × 446 pixels.

- [Normal launch](Tests/Evidence/0.11-ready.png) shows TAKE OFF. Both help blocks truncate with ellipses and the panel crowds the bottom of the health labels.
- [Automatic takeoff in the test copy](Tests/Evidence/0.11-flight.png) shows FIRE 50, BOMB 8, TURN and dimmed LAND in one row without clipping.

No taps or Crown movements were injected. Single-tap ammo use, steering after TURN, LAND and GO, haptics and physical watch behavior remain unverified.

Manual runs of Cross-platform checks and main commits marked `[watch-smoke]` request one 42 mm Series 10 simulator session on the public macOS runner. The optional step has a ten-minute limit. Inspect the `watch-series-10-42mm` artifact within 14 days. The script checks both images are 374 × 446. Inspect `ready.png` for three complete instruction lines, unobstructed PLANE and BASE meters and a visible TAKE OFF button. Inspect `flight.png` for FIRE, BOMB, TURN and LAND without clipping. Only the 187-point-wide READY layout uses the compact panel. The second build uses a temporary copy that invokes `game.launch()` on appearance. Screenshots alone cannot verify tap counts, Crown response, haptics or service controls.

GitHub Actions runs the web checks and attempts an unsigned watchOS simulator build on standard hosted runners while the repository is public. Device testing still requires an Apple Watch.

```sh
node --test Tests/*.test.mjs
python3 Tests/check_structure.py
# On a Mac with Xcode:
xcrun swiftc App/FlightGame.swift Tests/FlightGameChecks.swift -o /tmp/wrist-wings-checks
/tmp/wrist-wings-checks
xcodebuild -project WristWings.xcodeproj -scheme WristWings -sdk watchsimulator -destination 'generic/platform=watchOS Simulator' CODE_SIGNING_ALLOWED=NO build
```

Version 0.11.0 (commit `64d5637`) passed 27 web tests, the project structure check and Swift core checks in [GitHub Actions](https://github.com/gjoyeux/wrist-wings/actions/runs/52016039757). The unsigned watchOS simulator build failed because Swift could not type-check `FlightView.body` in time.

Commit `59727dd` extracts the instrument overlay and its typed label from `FlightView.body` without changing gameplay or layout. The [corrective run](https://github.com/gjoyeux/wrist-wings/actions/runs/52020906469) passed the web and structure checks. Both watchOS attempts were cancelled before any steps ran. The [next public run](https://github.com/gjoyeux/wrist-wings/actions/runs/52024489894) on `df6123e` used the same app code and passed all 27 web tests, project structure checks, Swift core checks and unsigned watchOS simulator compilation. The separate simulator smoke test above covers launch and layout. Physical Series 10 testing remains pending.

Version 0.10.0 (commit `b20c090d`) passed 26 web tests, the project structure check, Swift core checks and unsigned watchOS simulator compilation in [GitHub Actions](https://github.com/gjoyeux/wrist-wings/actions/runs/52014028123).

Version 0.9.0 (commit `764dd69`) passed 25 JavaScript tests, project structure checks, Swift core checks and unsigned watchOS simulator compilation in [GitHub Actions](https://github.com/gjoyeux/wrist-wings/actions/runs/52008187849). The published browser build was verified to enter the second campaign round with 1,375 points, three lives and Legend rank. Watch simulator runtime, touch comfort, Crown feel, haptics and physical Series 10 validation remain pending.

Version 0.8.0 (commit `eed023d`) passed 25 JavaScript tests, project structure checks, Swift core checks and unsigned watchOS simulator compilation in [GitHub Actions](https://github.com/gjoyeux/wrist-wings/actions/runs/51906165634). The published browser build was checked in the 42 mm preview for the crate bonus and completed all three missions in the 46 mm preview with 1,375 points and three lives. Watch simulator runtime, Crown feel, haptics and physical Series 10 validation remain pending.

Version 0.7.0 (commit `9e2e92a`) passed 24 JavaScript tests and the project structure check in [GitHub Actions](https://github.com/gjoyeux/wrist-wings/actions/runs/51856130535). The published web campaign was completed with 1,375 points and three lives. The watchOS job was cancelled before any steps were recorded; neither the updated Swift core checks nor the v0.7 unsigned simulator build has been verified by this run. The previous v0.6 native build succeeded. Simulator runtime and physical Series 10 validation remain pending.

Version 0.6.0 (commit `1bcdb22`) passed 22 web tests, project checks, Swift core checks and unsigned watchOS simulator compilation in [GitHub Actions](https://github.com/gjoyeux/wrist-wings/actions/runs/51852513186). A Chromium replay of the published game at 30 simulated frames per second verified both automatic edge turns at 42 mm and completed the 46 mm campaign with 1,375 points, three lives and full health. Watch simulator runtime and physical Series 10 validation remain pending.

Version 0.5.3 (commit `a5f42ce`) passed all 19 web tests, project structure checks, Swift core checks and unsigned watchOS simulator compilation in [GitHub Actions](https://github.com/gjoyeux/wrist-wings/actions/runs/51851228125). The deployed browser version was verified for side-view turns, latest-press priority, return to neutral and single activation on a long touch press, including a six-second hold. Physical Series 10 testing and watch simulator runtime remain pending.

Version 0.5.0 (commit `a7a4e90`) passed all 15 web tests, project structure checks, Swift core checks and unsigned watchOS simulator compilation in [GitHub Actions](https://github.com/gjoyeux/wrist-wings/actions/runs/51842833807). Chromium replayed the published build at 30 simulated frames per second. The 42 mm preview passed TURN, high-altitude LAND and timed service. The 46 mm preview cleared the campaign with 1,490 points and three lives. A separate run verified that a tank reaching home reduced base health from three to two. Watch simulator runtime and physical Series 10 testing remain pending.

The v0.4.4 native Swift core checks, unsigned watchOS simulator build, twelve web tests and project structure check passed in [GitHub Actions](https://github.com/gjoyeux/wrist-wings/actions/runs/51841182849). A full live Chromium campaign playthrough completed all three missions with 1,500 points; rapid pitch alternation, refuelling, damage and restart were also checked. Crown feel, haptics and UI on a physical Series 10 still need validation. The web edition can exercise the same core gameplay now.

## Roadmap

- [x] Core flight, ground objectives, AI patrols, refuelling and score.
- [x] Original procedural graphics and native watch interface.
- [x] JavaScript edition with touch and keyboard controls.
- [x] Three levels, terrain collisions, arcade AA turrets and automatic upright sprite.
- [x] Aircraft health, base defence, repair on landing and revised biplane silhouette.
- [x] Native simulator compilation for v0.2.
- [x] Dynamic weather, bounded arcade gusts and weather HUD.
- [x] Native v0.5.0 unsigned simulator compilation and core checks.
- [ ] Native simulator runtime and physical Series 10 validation.
- [x] Bounded pitch, separate half-turn and automatic levelling.
- [ ] Tune turn sensitivity and balancing after playtesting.
- [ ] More levels, optional pixel themes and calibrated difficulty.
- [ ] Escort and survival missions, arcade pickups, precision landing bonuses.

## License and credits

Original implementation and artwork, distributed under the [MIT License](LICENSE). Inspired by the gameplay concept of Sopwith by David L. Clark / BMB Compuscience; no original game code, assets, audio, levels or trademarks are included. Wrist Wings is an independent fan-inspired project, not affiliated with Apple or the original Sopwith developers.
