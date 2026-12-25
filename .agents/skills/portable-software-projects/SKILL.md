---
name: portable-software-projects
description: Guide software projects from specification to implementation and delivery, especially new applications, GitHub repositories, cross-platform ports and prototypes. Use when developing or changing code so documentation and tests remain aligned and the project can be ported later.
---

# Portable software projects

This workflow requires a specification at every significant software project or change, so it can be ported without reverse-engineering the implementation. Keep the project repository authoritative. Documentation, source identifiers, commit messages and project-facing material should be in English unless the project owner explicitly requests another language.

## Specification-first workflow

1. Read the existing README, specs, decisions and relevant source before editing. For a new project, create `SPEC.md` before or alongside the initial implementation. For a feature or fix, update the relevant existing specification rather than creating duplicate files.
2. Specify user-visible objectives and non-goals, platform targets/constraints, component boundaries and interfaces, state transitions/data models and units, security/privacy/data ownership where relevant, and verifiable acceptance criteria. Include examples and shared test vectors for ambiguous cross-platform behaviour. Keep the level of detail proportional to the change.
3. Isolate portable business/game/domain rules from platform-specific UI, persistence, platform services and integrations. Keep a portable, documented contract and use native adapters when the project requires them. Document intentional deviations and limits; never claim parity merely because implementations share a name.
4. Keep README, specifications, diagrams (SVG/Mermaid where useful), architecture decisions (ADRs for consequential choices), contracts, tests, changelog/roadmap and source in sync. A small project can have a single concise spec and README; avoid boilerplate.
5. Tests: cover the specification's invariants, boundary/error cases and shared behavior across ports. Run relevant unit tests and actual user-facing entry points where possible. Record what passed, what was not run and why, particularly unavailable device/SDK tests. Do not equate static inspection or emulator behavior with real-device validation.
6. Delivery: when the project owner asks to publish to GitHub, verify the intended repository, preserve visibility and existing work, use clear commits, document setup/run/test instructions, and check the published revision and any explicitly requested Pages deployment. Include the project's actual license (MIT is a simple choice for a new original public project when authorized to license it); do not change another project's license or publish private content without authorization. If a browser version is requested, ensure it works on desktop and phone and deploy to the requested host. Report build or deployment blockers plainly.

Keep artifacts and tests versioned in the requested repository, not only in chat. Do not automatically publish a new project, change repository visibility, or add paid services just because this workflow applies.
