# Wrist Wings — cross-platform game specification

**Version:** 0.1.0 · **Status:** implemented prototype; watchOS device validation pending.

## Goals and non-goals

A self-contained, portrait-friendly side-view arcade game inspired by Sopwith's take-off / flight / attack / return loop. Short sessions, native Digital Crown interaction on watchOS, equivalent gameplay with touch/keyboard on the web. No real-world flight or weapons simulation, network services, accounts, original Sopwith assets, or monetization.

## Platform-neutral contract

- Coordinate space: x 0–1120, y 0–160; origin top-left, y increases downwards; terrain ground y=142.
- Initial state: READY, three lives, aircraft at green runway x=100, fuel 100, ammunition 50, bombs 8, score 0.
- States: READY → FLYING (launch); FLYING → READY (landing or crash with lives remaining); FLYING → LOST (third crash); FLYING → WON (all ground objectives removed). New game resets state but preserves local best score.
- Fixed nominal update 30 Hz on watch, frame-driven on web; time step capped at 0.05 s. No simulation while inactive/hidden. Simulation model independent of renderer.
- Heading is in radians, positive clockwise. Input is a steering angle in degrees, positive upward, continuous full-circle; turn speed capped at 3.4 rad/s.
- Aircraft moves at 61 ± 8 abstract units/s depending on heading; bounds constrain x and upper altitude. Fuel depletes by 1.35 units/s; empty tank or ground contact away from runway costs a life.
- Green runway: within 52 units horizontally, y > 112 and near-horizontal heading (absolute sine < 0.60) enables landing. Successful landing replenishes ammunition, bombs and fuel and returns to READY without losing lives or objective progress.
- Fictional orange objectives: x=460/715/925, initial health 1/1/2. Defeating an objective adds 100 points. Two patrol sprites (50 points each) may collide with the player after a short launch grace period. Fire and bomb actions consume finite ammunition and have cooldowns; aircraft collision and score resolution use the same rules in both implementations.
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
| Launch, steer, reload | Included | Included | Pending |
| Objective HP / victory | Included | Included | Pending |
| Life depletion | Included | Included | Pending |
| Invalid delta and suspension | Follow-up test | Included | Pending |
| UI / inputs / layout | Xcode build pending | Live smoke test: launch/fire/bomb passed | Pending |

## Future work

Version and document rule changes; add shared test vectors/fixtures for deterministic cross-platform regression, tune steering using Series 10 playtesting, add level progression and optional themes.
