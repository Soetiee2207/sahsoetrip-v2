# SahSoeTRIP — Frontend Agent Rules

Read `DESIGN_SYSTEM.md` before changing any frontend UI.

## Source of Truth

`DESIGN_SYSTEM.md` is the authoritative source for:
- Colors
- Typography
- Layout
- Component behavior
- Motion
- 3D usage
- Map interaction
- Visual identity

## Before Implementing UI

1. Inspect existing components and design tokens.
2. Reuse existing components whenever possible.
3. Check whether the requested pattern already exists.
4. Only introduce a new component when an existing one cannot satisfy the requirement.
5. Preserve the established visual language.

## Scope Control

Do not redesign unrelated screens.
Do not change global design tokens during feature work unless the task explicitly changes the design system.
Do not add a new UI framework or visual library without approval.

## Animation

Use animation only when it communicates:
- Interaction
- State change
- Navigation
- Storytelling

Prefer the existing motion system over creating ad-hoc transitions.

## 3D

Use 3D only where it materially improves the product experience.
The Vietnam journey map is the primary 3D surface.
Avoid unnecessary WebGL scenes in ordinary application workflows.
Respect device performance and provide graceful fallbacks.

## Illustrations & Mascots

- Use mascots (Blue Whale, Crab) as emotional accents, not primary UI components.
- Do not place a mascot on every page.
- Preserve the soft, elegant, and pastel blue aesthetic for all illustrations.
- Refer to `DESIGN_SYSTEM.md` for specific usage guidelines.

## Visual Quality Gate

Before considering a frontend task complete, verify:
- Responsive behavior
- Keyboard/accessibility basics
- Visual consistency with `DESIGN_SYSTEM.md`
- Motion consistency
- No duplicate styling system
- No arbitrary colors/radii/shadows
- No unrelated visual regressions
- No avoidable performance regressions

## Implementation Principle

> Extend the design system; do not fight it.
