# Idea 3. Interactive portfolio window

**Status — design.** This specification describes proposed behavior. The site's main interaction takes place in a single window. The draggable cards on [Neon](https://neon.com/) are a reference.

## Where the window is interactive

Keep [LayoutWindow](../../src/widgets-ui/layout-window/layout-window.tsx) and its constituent parts. Enable interaction on the [home page](../../src/app/(site)/page.tsx) and in [SystemStatus](../../src/app/_components/system-status/system-status.tsx) for 404 errors and both regular and global 500 errors. Projects remains a standalone page. One window is visible at a time, so a dynamic layer stack is unnecessary.

| Prop | Default | Behavior |
| --- | --- | --- |
| `draggable` | `false` | Enables interactive mode when the viewport is large enough |
| `tilt` | `true` | Allows the window to tilt while dragging |
| `shakeInertia` | `true` | Continues a rapid shake after release and gradually brings it to rest |
| `restoreOnDrag` | `true` | Allows dragging a maximized window to restore its normal size |

Without `draggable`, keep the current static window. The motion values below are starting points for testing on real devices.

## Title bar and controls

Use colors from the [site palette](../../src/ui/styles/variables/color-palette.css) and draw the icons with SVG strokes. Each dot is 12 px in diameter. Give each control its own non-overlapping hit target of at least 24 × 24 px. On touchscreens, enlarge the targets where the 40 px title bar allows.

| Button | Normal window | Compact bar | Maximized window |
| --- | --- | --- | --- |
| Pink, circular arrow | Center the window | Restore normal size and center it | Restore normal size and center it |
| Sand, minus or plus | Minimize | Restore normal size | Minimize |
| Green, outward or inward corners | Maximize | Maximize | Restore normal size |

- Reveal all three icons when the group is hovered or contains focus. At rest, show the dots alone. On tablets without hover, keep the icons visible while the controls are enabled.
- In [HeaderWindow](../../src/widgets-ui/layout-window/header-window.tsx), make the interactive dots buttons with `type="button"`. Use the site's English action labels: `Reset window`, `Minimize window`, `Maximize window`, and `Restore window`. Hide only the SVG from screen readers. Show a tooltip with the action label on mouse hover.
- Use the empty part of the title bar as the drag handle. On hover, use the `grab` cursor and slightly deepen the shadow without shifting the window. While dragging, use `grabbing`. Exclude the dots, Projects, and the entire theme switcher area from dragging and double-click handling.
- Double-clicking the empty part of the title bar performs the green button's action. A single click leaves the position and mode as they are. Suppress the click action after a drag.

## Sizes and transitions

**Normal window.** Keep the initial centered position and internal scrolling. On first load, run a CSS entrance animation from opacity 0 to 1 over 350 ms with no delay. Keep text size and button spacing stable during hydration. Base styles keep the content visible when animation or JavaScript is unavailable.

**Compact bar.** Minimize smoothly to the title bar height and a width of 360–400 px. Start at 384 px and check that Projects, the theme switcher, the dots, and a drag handle all fit. Keep the top edge and horizontal center within the viewport. Use a single gentle bounce over approximately 300 ms. Hide the contents without vertically compressing the text. The compact bar can be moved. When restoring, use its current top edge and horizontal center, adjusted for the viewport bounds. Preserve the scroll position.

**Maximized window.** Fill the visible viewport with no outer margins, corner rounding, or shadow. Preserve internal padding, device safe areas, and browser chrome. Save the last normal position and size so the green button, a double-click, or Escape can restore them.

**Dragging a maximized window.** With `restoreOnDrag`, restore the normal size under the pointer after 5 px of movement. If the drag began 75% of the way across the title bar, keep the pointer at the same relative position in the restored window. Continue the same gesture. With `restoreOnDrag={false}`, disable dragging in this mode while keeping the buttons and double-click available.

**Reset.** The pink button stops movement and restores the normal size and centered position while preserving the internal scroll position. After reload, start with the normal window centered. Keep window coordinates out of browser storage.

## Movement and background

1. Drag from the empty part of the title bar. Grabbing again interrupts inertia or the return animation at the current visible position.
2. Within the bounds, follow the pointer 1:1, scale the window to 1.005, and deepen the shadow. Base the tilt on horizontal velocity, cap it at ±1°, and let it settle when movement stops even before release.
3. Add resistance near the viewport edges. During a drag, allow the window to move partially offscreen while keeping the title bar reachable. Avoid introducing document scrolling.
4. After release, allow 30–50 px of inertia for a quick flick and precise placement after a slow drag. Clamp the final position to an 8 px inset from the viewport edges. If the window center is within 20 px of the viewport center, gently snap it to the center on both axes. Outside that radius, keep the nearest valid position. Avoid a double bounce.
5. Give both background gradients a slight parallax effect in the opposite direction while the window moves. Start with a maximum offset of 6–10 px. Ease the background back into place when movement ends. Preserve its original colors and dimensions at rest. For performance testing, move a separate decorative layer with `transform` to avoid recalculating the gradient on every frame. Check memory use and the layer edges on wide screens.
6. If the pointer changes direction several times in quick succession before release, let the window briefly shake and settle within the available space. A normal flick keeps its usual inertia. Grabbing again interrupts the shake. `shakeInertia={false}` disables this effect.

## Responsive behavior and accessibility

- Below 768 px, keep the dots decorative, without focus or event handlers, and retain normal scrolling and a static background. When switching to a phone-sized viewport, restore the normal geometry and preserve the scroll position.
- At 768 px and up, support mouse, pen, and touch. On tablets, enable dragging if the normal window has at least 64 px of total travel along either axis. On a cramped tablet, keep the buttons if they fit. On desktop at 1120 px and up, enable movement within the available space.
- Recalculate bounds when the viewport or content changes size. Keep the current position if the window fits. Otherwise, move it inward by the shortest distance needed. Keep the title bar reachable when the device rotates.
- Apply `touch-action: none` and disable text selection only on the drag handle while dragging is enabled. In [useForwardDocumentScroll](../../src/widgets-ui/layout-window/use-forward-document-scroll.ts), exclude gestures that start on the handle or the controls from scroll forwarding. Preserve swipes in the margins and scrolling inside the résumé.
- Tab moves focus through the available elements. Enter and Space activate buttons. When minimizing, remove hidden content from the tab order and accessibility tree. Move focus to the restore button when needed. Arrow keys inside the theme switcher continue to change the theme.
- For movement without holding a pointer, provide a compact `Move window` button in the title bar. The proposed behavior makes it available on hover, on focus, and on tablets without hover. Activation shows four directional controls and buttons to confirm or cancel. Each directional press moves the window by 10 px. The arrow keys do the same, and Shift plus an arrow key moves it by 50 px. Disable inertia and snapping in this mode so a single step away from the center stays in place. Enter confirms, and Escape cancels and restores the starting position. Return focus to the button. Leave arrow keys alone outside move mode.
- With `prefers-reduced-motion: reduce`, keep manual movement within hard bounds and disable parallax, tilt, spring effects, scaling, inertia, and animated transitions. Switch modes instantly.

## Implementation and verification

1. **Baseline.** Capture screenshots of the home and 404 pages and record the original client chunk sizes, LCP, and CLS. Compare both themes on phones, tablets, and desktops. Check error pages in production mode.
2. **Shell and controls.** Declare Motion as a direct dependency. Keep the content server-rendered and isolate gestures in the client shell. Store the window mode in React and its position and velocity in Motion Values. Keep the résumé, Projects, theme switcher, and error-page actions accessible when animation is unavailable.
3. **Input and geometry.** Verify every transition in the table, grabbing again while the window is still moving, canceling a gesture, bounds, centering, disabled props, device rotation, and dragging the compact bar to the bottom edge. Check that the title bar and contents are visible after restoring.
4. **Accessibility.** Test with the keyboard, touch, and single presses without holding. Check visible focus, button labels, hit target sizes, 200% page zoom, both themes, and reduced motion.
5. **Profiling.** Compare the production build against the baseline on the same devices. Test dragging with and without parallax, minimizing, and restoring. Stay within the display's frame budget of 16.7 ms at 60 Hz or 8.3 ms at 120 Hz. Check for forced layout during movement, content re-renders, layout shifts at startup, and continuous animation at rest. If parallax drops frames, simplify the layer first, then measure again.
6. **Final checks.** Run `npm run lint`, `npm run type-check`, and `npm run build`, then compare the screenshots against the baseline. Measure the actual route size as well as the isolated Motion import.
