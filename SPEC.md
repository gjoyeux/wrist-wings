# Wrist Wings — cross-platform game specification

**Version:** 0.2.0 · **Status:** implemented prototype; watchOS device validation pending.

## Goals and non-goals

A self-contained, portrait-friendly side-view arcade game inspired by Sopwith's take-off / flight / attack / return loop. Short sessions, native Digital Crown interaction on watchOS, equivalent gameplay with touch/keyboard on the web. No real-world flight or weapons simulation, network services, accounts, original Sopwith assets, or monetization.

## Platform-neutral contract

- Coordinate space: x 0–1120, y 0–160; origin top-left, y increases downwards; terrain ground y=142.
- Initial state: READY, three lives, aircraft at green runway x=100, fuel 100, ammunition 50, bombs 8, score 0.
- States: READY → FLYING (launch); FLYING → READY (landing or crash with lives remaining); FLYING → LOST (third crash); FLYING → CLEARED (all objectives removed, more levels available) or WON (final level cleared). New game resets state but preserves local best score.
- Fixed nominal update 30 Hz on watch, frame-driven on web; time step capped at 0.05 s. No simulation while inactive/hidden. Simulation model independent of renderer.
- Heading is in radians, positive clockwise. Input is a steering angle in degrees, positive upward, continuous full-circle; turn speed capped at 3.4 rad/s.
- Aircraft moves at 61 ± 8 abstract units/s depending on heading; bounds constrain x and upper altitude. Fuel depletes by 1.35 units/s; empty tank or ground contact away from runway costs a life.
- Green runway: within 52 units horizontally, y > 112 and near-horizontal heading (absolute sine < 0.60) enables landing. Successful landing replenishes ammunition, bombs and fuel and returns to READY without losing lives or objective progress.
- Campaign: Green Valley, Alpine Pass, Desert Canyon. Each has a different piecewise-linear terrain profile, distinct palette, home runway and orange ground objectives. The home strip stays at y=142. Terrain collisions use interpolated ground height, not the decorative background.
- Hangars and arcade AA turrets are destructible objectives with one or two hit points; each destroyed target awards 100 points. Turrets in range periodically launch brightly visible fictional shots in fixed patterns; player contact costs a life. Turrets stop firing when destroyed. Enemy patrol sprites earn 50 points and may collide with the player after launch grace.
- Bombs explode against terrain; direct fire can hit ground objectives and patrols. Fire and bomb counts/cooldowns remain limited; landing refills stocks. Clearing a non-final level shows a Next Mission button; advancing preserves score/lives and resets terrain, objective and patrol state, aircraft and supplies. Final level clears to WON. Crashing does not reset surviving objectives.
- Sprite auto-uprighting: rotate to physical heading, then mirror its local vertical axis when the plane points left (cosine of heading < 0). This keeps wheels below the body after the exit from a loop without changing direction, steering or simulation.
- Game remains playable without audio. Feedback: colored sprites, sparks, HUD, watch haptics.
- No personal data collection; record stored locally (AppStorage or localStorage). Web storage failures must not stop play.

## UX mapping

| Control | watchOS | Web |
|---|---|---|
| Start / restart | Take Off / Retry | Button / Enter |
| Steering | Digital Crown continuous rotation | Left/right held, touch controls, scroll |
| Fire / bomb | Tap separate buttons | Space/B, tap buttons |
| Landing | Base button if available; runway contact | L/Base; runway contact |

HUD always includes lives, score and objectives; fuel, remaining ammunition and mini-map during flight. Both versions use original dark navy, green (player/base), orange (objectives/rivals) art.

## Portability and acceptance

Treat this spec as the source of truth; update spec, README, test expectations and each implementation together when mechanics change. Keep core pure and platform APIs in adapters; share explicit units, state transitions and boundary conditions. Exact graphical parity is not required.

Minimum acceptance: take-off works, steering changes the heading without resetting game state, fuel/ammunition count updates, objective health and score update correctly, all targets cleared gives victory, landing refuels, three crashes end game, hidden/inactive handling does not advance by a large delta, no dependency on a server. Verify browser touch/keyboard and actual watch crown, small-screen layout and haptics independently.

## Verification matrix

| Requirement | Swift harness | JS tests | Real hardware |
|---|---|---|---|
| Launch, steer, reload | Passed | Passed | Pending |
| Objective HP / victory | Passed | Passed | Pending |
| Life depletion | Passed | Passed | Pending |
| Invalid delta and suspension | Passed | Passed | Pending |
| Campaign, terrain, turret and sprite loop | Passed | Passed | Pending |
| UI / inputs / layout | Unsigned watchOS simulator build passed; UI runtime pending | v0.2 DOM-stub and live browser launch/fire/bomb smoke tests passed | Pending |

### Current verification (2026-12-25)

- Code commit `672dfb0`: six JavaScript tests and project structure check passed in [GitHub Actions](https://github.com/gjoyeux/wrist-wings/actions/runs/51820240493).
- GitHub Pages root redirects to the game. The deployed v0.2 was visually checked: Green Valley scene, redesigned sprite, take-off, fuel, fire and bomb counters. Full campaign progression and looping were checked in JavaScript tests, not played end-to-end in the live browser.
- Swift core checks and the unsigned watchOS simulator application build both passed in the same GitHub Actions run. Simulator runtime and real-device validation remain pending.

## Future work

Version and document rule changes; extend shared test vectors, tune steering and campaign difficulty using Series 10 playtesting, and add optional themes.
