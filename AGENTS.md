# Wrist Wings project guidance

Read `SPEC.md` before changing gameplay or platform behavior. Keep the spec, Swift and JavaScript implementations, test expectations and README in sync. Document intended differences between ports instead of silently diverging.

Use the reusable [portable software projects skill](.agents/skills/portable-software-projects/SKILL.md) for significant changes.

- Use English for project documentation, code identifiers, UI text and commits.
- Keep the simulation independent of platform UI and storage.
- Test both engines where their toolchains are available; distinguish actual hardware, simulator, browser, unit and static checks.
- Preserve MIT licensing, original assets and a no-dependencies, privacy-preserving approach.
- Verify GitHub Pages when changing the web build; don't claim it is deployed without verification.
