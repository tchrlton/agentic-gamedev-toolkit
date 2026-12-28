---
name: transition-readiness
description: Investigate long loads, frozen transitions and delayed player control.
---

# Investigate long loads, frozen transitions and delayed player control

## Establish the case

Mark request, first progress indication, first complete scene, first accepted input and first stable camera movement. Run a cold launch and a repeat load with the same save.

## Test the explanation

Follow a slow asset through read, decode, upload and activation. Test missing content with a disposable fixture. Watch for a progress bar reaching completion before controllers or collision are ready.

## Wait for the screenshot state

Name the state the screenshot should show and wait for it before capturing. In Ward 13's `check.mjs`, the menu check waits for `#enter` to be enabled, toggles sound off and back on, and waits for the corresponding labels. It then pauses for 850 ms before writing `art/menu.jpg`. The `Sound On` label confirms the toggle. The screenshot has its own condition, `menuCaptureReady`, which means the menu has rendered the intended frame with the current sound setting.

The Playwright example below uses a sample hook for projects that adopt this pattern. Keep `data-menu-capture-state` on the menu root. Set it to `pending` when a change invalidates the frame and to `ready` after the relevant assets and transitions are complete and the renderer has drawn the intended frame. Keep that frame stable through capture.

```js
// Run after the action whose result the screenshot should show.
const menu = page.locator("[data-menu-capture-state]");
const menuCaptureReady = page.locator('[data-menu-capture-state="ready"]');
const timeout = 5_000;

try {
  await menuCaptureReady.waitFor({ state: "visible", timeout });
} catch (cause) {
  const state = await menu.getAttribute("data-menu-capture-state", { timeout: 500 })
    .catch(() => "unavailable");
  throw new Error(
    `menuCaptureReady was not reached within ${timeout} ms (menu state: ${state ?? "unavailable"})`,
    { cause },
  );
}

await page.screenshot({ path: "art/menu.jpg" });
```

Choose the wait budget for supported test devices. If readiness never arrives, report the condition and observed state and fail the capture. Verify both a delayed successful frame and a frame that stays pending through the timeout.

## Deliver evidence

Return a timing breakdown, the longest unresponsive interval and an error recovery check. Verify that cancelling or retrying cannot activate two scenes.
