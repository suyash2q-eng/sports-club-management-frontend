# Desktop Sidebar Toggle — Design

## Intent

Let dashboard users choose when the desktop navigation is expanded; accidental hover expansion is distracting. Keep the floating rail so dashboard content does not shift, center the club emblem in the expanded rail, and make the open/close motion feel controlled.

## Approaches

- **Floating click-toggle (chosen):** an explicit button controls the desktop rail; it stays open until toggled. This meets the request and preserves the current workspace layout.
- **Hover/focus expansion:** retain automatic reveal. Rejected because incidental pointer movement is the reported problem.
- **Push-content sidebar:** reserve the expanded width and shift the workspace. Rejected because the existing rail intentionally floats over content.

## Behavior and constraints

- Desktop rail starts collapsed; an accessible button toggles it, with `aria-expanded` and a specific open/close name.
- Pointer hover does not change desktop rail state. Keyboard users open it with the same button; focus alone does not trigger expansion.
- Keep the emblem horizontally centered in the brand area whenever the rail/drawer is open, on desktop and mobile. Animate desktop rail width and link-label opacity/position with explicit properties, respecting reduced motion.
- Preserve the mobile top-bar menu button, drawer close control, backdrop, Escape behavior, route-close behavior, and body scroll lock.
- Keep existing navigation and staff authorization unchanged.

## Verification

Add an E2E regression test proving hover leaves the desktop rail collapsed, clicking the control opens it and centers the emblem, and clicking again collapses it. Run focused and full frontend tests, typecheck/build, and lint.
