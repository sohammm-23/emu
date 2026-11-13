# Audio: gesture-gated boot + audibility assertions

Status: resolved

## Ticket

Ensure audio starts only after a genuine user gesture (the "Start" button press), aligning with browser autoplay policy, and confirm sound actually plays per system (can't fully assert sound in CI, but assert the AudioContext / AudioWorklet state is running post-gesture and no console errors are raised).

## Done when

- Starting a fixture ROM after click produces a running audio pipeline (assert via page state, not mocked internals).
- No browser autoplay-policy errors in console during E2E run.

Blocked by: 01

## Comments

**2026-11-05 — resolved**

- The engine only mounts after the user presses Start. A `resumeAudio` helper also resumes a suspended AudioContext on the first pointer/key event.
- Verified `AudioContext.state === "running"`, sample rate 44100, and the UI reports "Audio: on" for both fixture and user ROM boots.
- No autoplay-policy errors were raised. The browser does log a `NotAllowedError: Wake Lock permission request denied`; that is a wake-lock permission, not an autoplay failure.
