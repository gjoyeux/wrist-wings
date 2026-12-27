# Wrist Wings — cross-platform game specification

**Version:** 0.11.0 · **Status:** implemented prototype; watchOS device validation pending.

## Goals and non-goals

A self-contained, portrait-friendly side-view arcade game inspired by Sopwith's take-off / flight / attack / return loop. Short sessions, native Digital Crown interaction on watchOS, equivalent gameplay with touch/keyboard on the web. No real-world flight or weapons simulation, network services, accounts, original Sopwith assets, or monetization.

## Extended campaign

Launch from a carrier in Coral Sea and clear the orange fleet. In Thunder Pass, weave around small electric clouds at different heights. Finish with Moon Rush, a 30-second bonus with five alien saucers worth 100 points each. Fly through five gold rings in either direction for 50 points each. Misses cost nothing. No lives are at risk on the Moon.

- Coral Sea uses a level waterline at y=142. The carrier supports the normal pit stop. Ships at 355, 515, 680, 845 and 1020 replace buildings. The moving threat is a pink boat with tank timing. The rescue pilot waits on a raft.
- Thunder Pass has five objectives at 330, 490, 655, 820 and 990. Cloud centers are (325,36), (595,57) and (875,45). Damage occurs inside an ellipse with radii 29 and 13. Move the plane 19 units from the center on the nearer vertical side after a hit, respecting the ceiling. Lightning pulses are decorative. Both new missions use rain cycles and base raid delays of 12 and 14 seconds.
- Moon Rush replaces ground targets with five moving UFOs. No damage, raids, enemy fire, pit stops, supply drops or wind. Ground contact bounces. The active timer ends at 30 seconds or when all five rings and all five UFOs are cleared, whichever comes first. Rings at (195,76), (340,46), (515,92), (695,56) and (895,79) disappear once the plane center crosses their x coordinate in either direction within 13 vertical units. Each pays once per bonus. WON then offers the next round even if saucers remain. Use remaining saucers as the objective count and show seconds in the weather slot.

## Endless rounds

After Moon Rush, tap the next round button to fly Green Valley again. Keep your score, remaining lives, rank progress and guided bombs. Raids arrive sooner and aircraft fire more often through round six. Plane handling and tank speed stay the same.

WON → FLYING starts the next round on one tap, using normal mission initialization including fresh supplies, base, pickups and hazards. Round numbers start at one and continue without a limit. Only retry after LOST resets the run. Show the round on both HUDs. Multiply both raid delays and the shared aircraft firing cooldown below by 1 − 0.08 × min(round − 1, 5). Round two starts with a 14.72 s raid delay in Green Valley. Round six and later use 9.6 s there.

## Rescue run

**v0.8 — Rescue run**

Catch the striped parachute for two guided bonus bombs. BOMB spends these first and pulls them toward a nearby orange objective. Fly low over the waving pilot for 100 points. Earn Pilot, Ace and Legend at 100, 300 and 600 points in one life. Watch the windsock, the crew salute after a full stop and the flashing fuel warning below 15%. An empty tank triggers a smoking dive and crash.

- One crate per mission at x=260, descending from y=18 at 7 units/s until 8 above ground. Collect within 17 units. Bonus bombs travel toward the nearest live objective within 72 horizontal units (up to 90 units/s), otherwise fall normally. They do not consume regular stock.
- One rescue per mission at x=385, within 18 horizontally and 32 above ground. Rank begins at Cadet and persists across service and missions. A lost life clears rank progress and bonus stock. Neither pickup respawns on a retry within the mission.
- CRASHING locks input and freezes hazards for 1.6 seconds. Dive for 0.7 seconds then show a burst before respawn or game over.

## Platform-neutral contract

- Coordinate space: x 0–1120, y 0–160; origin top-left, y increases downwards; home airfield ground y=142 (other ground varies by level).
- Initial state: READY, three lives, aircraft at green runway x=100, fuel 100, ammunition 50, bombs 8, aircraft HP 3, airfield HP 3, score 0.
- States: READY → FLYING (launch); FLYING → SERVICING → FLYING (manual departure at any time), FLYING → CRASHING → READY (surviving crash); CRASHING → LOST (third lost aircraft), FLYING → LOST (destroyed airfield); FLYING → CLEARED (all objectives removed, more levels available) or WON (final level cleared). New game resets state but preserves local best score.
- Fixed nominal update 30 Hz on watch, frame-driven on web; time step capped at 0.05 s. No simulation while inactive/hidden. Simulation model independent of renderer.
- Heading is in radians, positive clockwise. The engine target is in degrees, positive counterclockwise, continuous full-circle; turn speed capped at 4.2 rad/s.
- Aircraft moves at 46 ± 5 abstract units/s depending on heading; keep the player center within x=18…1102 and y ≥ 16 so the sprite stays visible. Fuel depletes by 1.0 unit/s; an empty tank costs a life. Ground contact away from the runway damages the aircraft and pushes it clear of the terrain.
- LAND or L within 100 horizontal units starts a live pit stop. Automatic touchdown still requires ground contact within 52 units and absolute heading sine below 0.60. Use a two-second approach and rollout to x=100, y=132. Animate pixel mechanics. Refill rounds and bombs from 2–5 seconds, fuel from 5–9 and aircraft HP from 9–14. Interpolate each deficit from the arrival inventory, rounding earned rounds, bombs and HP down to whole units. Capacity: 50 rounds, eight bombs, 100 fuel, three HP.
- GO or Enter is available immediately. During approach resume from the current position with runway clearance. After touchdown depart from the strip. Keep all earned supplies, lives and score. Never grant a free refill. No automatic departure. Service remains live at full capacity.
- During the entire stop the aircraft is protected and cannot fire, steer or burn fuel. Existing shots, weather, patrols, raids, tanks, scoring and mission outcomes continue. Base HP is never repaired. A base loss ends play immediately. Hidden/inactive time is excluded. Draw small exhaust puffs in flight, less often on approach and after service, none during crew work.
- Orange patrols wait on hangar strips, one per hangar up to the level limit. At 110 units from the player, launch into a rising patrol arc. Destroying a hangar before launch cancels its patrol. Airborne patrols remain active. Red raiders climb from the first surviving hangar to y=24. No new aircraft or tanks without a surviving hangar.
- Ground defence: one pink tank at a time. Spawn after three flight seconds at the first intact hangar, then wait 20 flight seconds after destruction before replacing it. Travel left along the terrain at six units/s. Stop at x=190 (90 units from home). Display a warning for four seconds, then animate a pink arcade pulse over two seconds. Only a completed pulse costs one base HP. Repeat every 16 seconds while the tank survives. A direct hit or a bomb impact within 23 horizontal units removes the tank for 40 points and cancels pending damage. Continue during service and reset between missions.
- Campaign: Green Valley, Alpine Pass, Desert Canyon, Coral Sea, Thunder Pass and the Moon Rush bonus. Each has a different piecewise-linear terrain profile, distinct palette, home runway and orange ground objectives. The home strip stays at y=142. Terrain collisions use interpolated ground height, not the decorative background.
- Hangars and arcade AA turrets are destructible objectives with one or two hit points; each destroyed target awards 100 points. Turrets in range wait 4.5 seconds between shots and launch brightly visible fictional shots in fixed patterns; player contact costs one aircraft HP. Turrets stop firing when destroyed. Enemy patrol sprites earn 50 points and may damage the player on contact after launch grace.
- Airborne patrols and red raiders share a base 3.5-second firing cooldown. After launch grace, an aircraft facing the player at a horizontal separation of 70–115 units fires one bright horizontal arcade shot (85 units/s, 1.6 s lifetime). No tracking. A hit uses the standard damage and immunity rules. Parked aircraft never fire.
- A falling bomb can also hit a flying patrol or raider before terrain impact, using the same contact radii and points as direct fire (50 or 75). Consume the bomb once and cancel an intercepted raid. Parked patrols do not intercept bombs.
- Bombs explode against terrain; direct fire can hit ground objectives and patrols. Fire and bomb counts/cooldowns remain limited; service replenishes stocks progressively. Clearing a non-final level shows a Next Mission button; advancing preserves score/lives and resets terrain, objective and patrol state, aircraft and supplies. Final level clears to WON. Crashing does not reset surviving objectives.
- Sprite auto-uprighting: rotate to physical heading, then mirror its local vertical axis when the plane points left (cosine of heading < 0). This keeps wheels below the body after the exit from a loop without changing direction, steering or simulation.
- Aircraft health: three HP per aircraft; a terrain, enemy or arcade projectile impact consumes one HP, followed by 1.1 seconds of invulnerability and a blinking sprite. At zero HP, lose one life; a surviving life starts at the runway with full supplies and HP. Crew repair aircraft HP during the final stage. Fuel exhaustion still costs one life.
- Airfield defence: three airfield HP per mission, persists through landing and aircraft loss; starts full on mission advance. A marked red raider launches after 16/14/12 active mission seconds by level and moves left along a fixed high-altitude arcade lane. Intercepting it with an existing shot gives 75 points, then another raid is scheduled after 18/16/14 active mission seconds. An uninterrupted raid costs one airfield HP upon reaching the runway marker; zero HP ends the game immediately regardless of spare aircraft. Raiders and timers continue during service. HUD, minimap and optional watch haptic signal a raid; the red raider is distinct from ordinary orange patrols. This is a fictional scripted arcade hazard, not a physical or tactical simulation.
- Biplane art: original two separate fabric wings, upright tail, cockpit, propeller, V-shaped undercarriage with one main wheel visible in profile and rear tail skid (no second wheel).
- Arcade weather: a deterministic 24-second cycle measured in active mission elapsed time; clear at [0,4) and [18,24), precipitation or dust at [4,18). In Green Valley, rain adds horizontal drift of 5 sin(1.6t), vertical drift 1.2 cos(1.1t); Alpine Pass snow uses 3 and 2.4; Desert Canyon dust uses 7 and 1.7. Drift is additive world units per second to player translation only, not a physical weather model. No extra fuel consumption, aircraft damage or projectile changes. HUD names CLEAR/RAIN/SNOW/DUST; background particles animated from elapsed time, not random, drawn behind the gameplay objects and do not obscure HUD. Clear breaks and weather clocks pause with the simulation and reset on mission advance.
- Game remains playable without audio. Feedback: colored sprites, pixel bursts with a brief flash, flying embers and rising smoke fading over 0.9 seconds of flight, HUD, watch haptics.
- No personal data collection; record stored locally (AppStorage or localStorage). Web storage failures must not stop play.

## UX mapping

| Control | watchOS | Web |
|---|---|---|
| Start / restart | Take Off / Round N / Retry | Button / Enter |
| Steering | Digital Crown increase/decrease | ↑/↓ held, UP/DOWN buttons, scroll up/down |
| Reverse direction | TURN or tap flight area | TURN, tap flight area or T |
| Fire / bomb | Tap separate buttons | Space/B, tap buttons |
| Leave pit | GO | GO or Enter |
| Landing | LAND near home; runway contact | L/LAND; runway contact |

Neutral steering: after launch, climb at 8° until y ≤ 96 or first input. On key or pointer release, or after 180 ms of wheel or Crown inactivity, target level flight in the current direction at the existing turn rate. Below y=26 (near the ceiling), aim 18° down until clear. UP and DOWN are limited to ±40° around the current horizontal direction. Web turns at 120°/s under keyboard or touch input, accelerating to 220°/s while correcting pitch toward level. Crown and wheel use relative deltas with at most 30° lead and shortest signed wrap across ±180°. The latest pitch press replaces any previous press. Release, cancellation, capture loss or blur clears that input without reviving older ones. Sample pitch from the actual heading each frame, never adding unconsumed angles. Web FIRE, BOMB and TURN trigger once on pointer down and suppress the trailing click. LAND and GO switch panels on click so the same tap cannot activate both. Keyboard Space and B retain their held firing cadence.

At x ≤ 24 or x ≥ 1096 when heading outward, automatically start the same level turn once and clear old steering. Use TURN, tap the flight area or press T once on web to reverse direction. Slow down and reverse over 0.3 active seconds at constant altitude. Mirror the original 2D profile at full size without a rear view or perspective. Reverse facing once at midpoint. Suspend weather drift during the arc, keep collisions and mission time active. Finish level even when starting from a dive or climb. Ignore repeated TURN during the arc. Clear previous pitch intent, held arrows and touches on entry. New pitch input uses the exit direction and applies after the turn if still active. Verify both directions at the ceiling and near terrain, with stale DOWN, key repeat, pointer cancellation and Crown wrap.

Web preview: the rounded Series 10 display includes HUD and controls at 416 × 496 (46 mm default) or 374 × 446 (42 mm). Scale down uniformly on narrow screens. Keep 160 world units vertically and derive camera width from the flight area as in Swift. Changing size preserves the flight.

HUD always includes lives, aircraft HP, airfield HP, score and objectives; fuel, remaining ammunition and mini-map during flight. Both versions use original green (player/base), orange (objectives/rivals), red (raider) and themed landscape art.

## Portability and acceptance

Treat this spec as the source of truth; update spec, README, test expectations and each implementation together when mechanics change. Keep core pure and platform APIs in adapters; share explicit units, state transitions and boundary conditions. Exact graphical parity is not required.

Minimum acceptance: take-off works, steering changes the heading without resetting game state, fuel/ammunition count updates, objective health and score update correctly, all targets cleared gives victory, landing refuels, three crashes end game, aircraft damage respects grace and repairs at home, a raid is interceptable or costs base HP, base destruction ends the game regardless of aircraft lives, hidden/inactive handling does not advance by a large delta, no dependency on a server. Verify browser touch/keyboard and actual watch crown, small-screen layout and haptics independently.

## Verification matrix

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

| Requirement | Swift harness | JS tests | Real hardware |
|---|---|---|---|
| Launch, steer, reload | Passed in CI | Passed in CI | Pending |
| Objective HP / victory | Passed in CI | Passed in CI | Pending |
| Life depletion | Passed in CI | Passed in CI | Pending |
| Invalid delta and suspension | Passed in CI | Passed in CI | Pending |
| Campaign, terrain, turret and sprite loop | Passed in CI | Passed in CI | Pending |
| Aircraft health, landing repairs, airfield raids | Passed in CI | Passed in CI | Pending |
| Weather cycle, bounded drift, paused weather | Passed in CI | Passed in CI | Pending |
| UI / inputs / layout | 42 mm launch and in-flight captures inspected, interactions pending | DOM-stub smoke test passed in CI; live v0.4.4 campaign completed | Pending |

### Version 0.11.0 verification

Version 0.11.0 (commit `64d5637`) passed 27 web tests, the project structure check and Swift core checks in [GitHub Actions](https://github.com/gjoyeux/wrist-wings/actions/runs/52016039757). The unsigned watchOS simulator build failed because Swift could not type-check `FlightView.body` in time.

Commit `59727dd` extracts the instrument overlay and its typed label from `FlightView.body` without changing gameplay or layout. The [corrective run](https://github.com/gjoyeux/wrist-wings/actions/runs/52020906469) passed the web and structure checks. Both watchOS attempts were cancelled before any steps ran. The [next public run](https://github.com/gjoyeux/wrist-wings/actions/runs/52024489894) on `df6123e` used the same app code and passed all 27 web tests, project structure checks, Swift core checks and unsigned watchOS simulator compilation. The separate simulator smoke test above covers launch and layout. Physical Series 10 testing remains pending.

### Version 0.10.0 verification

Version 0.10.0 (commit `b20c090d`) passed 26 web tests, the project structure check, Swift core checks and unsigned watchOS simulator compilation in [GitHub Actions](https://github.com/gjoyeux/wrist-wings/actions/runs/52014028123).

### Version 0.9.0 verification

Version 0.9.0 (commit `764dd69`) passed 25 JavaScript tests, project structure checks, Swift core checks and unsigned watchOS simulator compilation in [GitHub Actions](https://github.com/gjoyeux/wrist-wings/actions/runs/52008187849). The published browser build was verified to enter the second campaign round with 1,375 points, three lives and Legend rank. Watch simulator runtime, touch comfort, Crown feel, haptics and physical Series 10 validation remain pending.

### Version 0.8.0 verification

Version 0.8.0 (commit `eed023d`) passed 25 JavaScript tests, project structure checks, Swift core checks and unsigned watchOS simulator compilation in [GitHub Actions](https://github.com/gjoyeux/wrist-wings/actions/runs/51906165634). The published browser build was checked in the 42 mm preview for the crate bonus and completed all three missions in the 46 mm preview with 1,375 points and three lives. Watch simulator runtime, Crown feel, haptics and physical Series 10 validation remain pending.

### Version 0.7.0 verification

Version 0.7.0 (commit `9e2e92a`) passed 24 JavaScript tests and the project structure check in [GitHub Actions](https://github.com/gjoyeux/wrist-wings/actions/runs/51856130535). The published web campaign was completed with 1,375 points and three lives. The watchOS job was cancelled before any steps were recorded; neither the updated Swift core checks nor the v0.7 unsigned simulator build has been verified by this run. The previous v0.6 native build succeeded. Simulator runtime and physical Series 10 validation remain pending.

### Version 0.6.0 verification

Version 0.6.0 (commit `1bcdb22`) passed 22 web tests, project checks, Swift core checks and unsigned watchOS simulator compilation in [GitHub Actions](https://github.com/gjoyeux/wrist-wings/actions/runs/51852513186). A Chromium replay of the published game at 30 simulated frames per second verified both automatic edge turns at 42 mm and completed the 46 mm campaign with 1,375 points, three lives and full health. Watch simulator runtime and physical Series 10 validation remain pending.

### Version 0.5.3 verification

Version 0.5.3 (commit `a5f42ce`) passed all 19 web tests, project structure checks, Swift core checks and unsigned watchOS simulator compilation in [GitHub Actions](https://github.com/gjoyeux/wrist-wings/actions/runs/51851228125). The deployed browser version was verified for side-view turns, latest-press priority, return to neutral and single activation on a long touch press, including a six-second hold. Physical Series 10 testing and watch simulator runtime remain pending.

### Version 0.5.1 acceptance

Replay the campaign at 30 Hz for 1,300 objective points, three lives and full aircraft health. Check a full-pitch release within five ticks and a 46-unit straight flight over one calm second. In Green Valley, an uninterrupted first tank stops at 48 seconds, fires at 52 and deals damage at 54. Verify cancellation, pause, repeated pulses and base loss separately.

### Version 0.5.0 acceptance (historical)

Verify both TURN and LAND, including a high approach and a three-second launch lock. Check an intact launch site, cancellation at a destroyed site, tank movement and interception, and a fatal ground attack. Replay the three missions with timed inputs at 30 Hz. The expected total is 1,490 points (13 objectives, two red raiders, one tank). Hardware validation remains pending.

Version 0.5.0 (commit `a7a4e90`) passed all 15 web tests, project structure checks, Swift core checks and unsigned watchOS simulator compilation in [GitHub Actions](https://github.com/gjoyeux/wrist-wings/actions/runs/51842833807). Chromium replayed the published build at 30 simulated frames per second. The 42 mm preview passed TURN, high-altitude LAND and timed service. The 46 mm preview cleared the campaign with 1,490 points and three lives. A separate run verified that a tank reaching home reduced base health from three to two. Watch simulator runtime and physical Series 10 testing remain pending.

### Previous verification (2026-12-25)

- v0.4.4, commit `844a1e3`: twelve JavaScript tests, project structure checks, Swift core checks and unsigned watchOS simulator compilation all passed in [GitHub Actions](https://github.com/gjoyeux/wrist-wings/actions/runs/51841182849). The deployed Chromium playthrough completed all three missions with 1,500 points; rapid alternating pitch inputs, return/refuelling, damage, life loss and restart were checked. Physical Series 10 testing and watch simulator runtime remain pending.

- v0.4, commit `eab4acd`: nine JavaScript tests, project structure check, Swift core checks and unsigned watchOS simulator compilation all passed in [GitHub Actions](https://github.com/gjoyeux/wrist-wings/actions/runs/51832845580).
- Live v0.4 web smoke test at 20:00 CET: take-off, redesigned biplane, fuel and ammunition counters, both health indicators, rain transition, airfield raid warning and non-fatal aircraft damage. Snow, dust, weather cycle and campaign were covered by automated checks, not a complete live playthrough. Actual watch simulator runtime and physical Series 10 testing remain pending.
- v0.3: eight JavaScript tests and structure check passed locally and in CI; superseded by v0.4 before native validation.

Previous v0.2 baseline:

- Code commit `672dfb0`: six JavaScript tests and project structure check passed in [GitHub Actions](https://github.com/gjoyeux/wrist-wings/actions/runs/51820240493).
- GitHub Pages root redirects to the game. The deployed v0.2 was visually checked: Green Valley scene, redesigned sprite, take-off, fuel, fire and bomb counters. Full campaign progression and looping were checked in JavaScript tests, not played end-to-end in the live browser.
- Swift core checks and the unsigned watchOS simulator application build both passed for v0.2 in the same GitHub Actions run. Simulator runtime and real-device validation remain pending.

## Future work

Version and document rule changes; extend shared test vectors, tune steering and campaign difficulty using Series 10 playtesting, add optional themes, mission types (escort, survival), pickup bonuses, and a precision landing score. These are proposed, not implemented.

