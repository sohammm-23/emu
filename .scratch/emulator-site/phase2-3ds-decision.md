# Phase 2 decision: 3DS-era games

Status: **resolved — 3DS deferred for v1 and v1.1**
Date: 2026-11-12 (research) · Decision finalized: 2026-11-13
Ticket: `.scratch/emulator-site/issues/12-phase2-3ds-decision.md`
Decision owner: product/engineering lead

## 1. Recommendation

**Do not ship 3DS-era games in v1 or v1.1, and do not start a 3DS port now.**

- **Cloud streaming is rejected.** It needs a server that receives ROM bytes,
  persistent sessions, accounts/billing, and GPU infrastructure. That violates
  three hard product rules at once: no server-side ROM path/uploads, no accounts,
  and static export (ADR-0001). "Bring your own console" does not fix this: the
  dump still transits and is processed on our machines.
- **A wasm port of Azahar is technically plausible but not a v1/v1.1 project.**
  There is no upstream wasm target. The only public proof of concept is a
  two-day, AI-assisted **Panda3DS** port that runs some scenes at 60 fps on an
  Apple Silicon Mac but only **16–22 fps in a heavy scene on an iPhone**, with an
  unresolved WebGL2 bottleneck. A production-quality port is a 6–12+
  engineer-month effort plus permanent maintenance.
- **Defer, with explicit re-evaluation triggers.** Revisit when upstream ships a
  wasm target or a maintained 3DS wasm core lands in EmulatorJS/libretro, or if
  the product rules change enough to permit a licensed streaming partner. If we
  ever add 3DS, it should be **local-only wasm**, never server-side emulation.

This keeps the 3DS-era library visibly out of scope instead of implying support
we cannot deliver. The rest of this document records the evidence and the
options so the decision can be re-opened without redoing the research.

## 2. What "3DS support" would have to mean

A 3DS path is not one feature. It requires all of the following:

1. **CPU**: run ARM11 guest code fast enough on a browser sandbox.
2. **GPU**: emulate the PICA200 command stream, shaders, texture formats, render
   targets, and dual-screen composition.
3. **Audio**: DSP/HLE audio with acceptable latency.
4. **Input**: dual screens, touch coordinates, circle pad, gyro/accelerometer.
5. **Integration**: a player shell, saves/save states, virtual controls, and
   per-game settings.
6. **Distribution**: a legally clean way to get the emulator to users and to let
   them open their own dumps.

Items 1–3 are where the schedule risk lives. Items 4–6 are where the product-rule
conflicts live.

## 3. Option A — compile an Azahar fork to WebAssembly

### 3.1 What exists today

- **Azahar** (`azahar-emu/azahar`) is the active Citra/Lime3DS successor:
  GPL-3.0, C++, ~8.6k GitHub stars, commits on the day this was written
  (2026-11-12), regular prereleases (2126.x/2127.x), and a libretro core. The old
  Lime3DS repository now redirects to Azahar.
- **There is no known Azahar wasm build.** Azahar ships native desktop, Android,
  and iOS builds. Its JIT is Dynarmic (x86-64/ARM64 code generation). Its
  **FastInterp** rewrite targets JIT-less native environments (notably iOS) and
  is a real achievement, but it is still native ARM64 code, not WebAssembly.
- **The closest public proof of concept is Panda3DS-wasm** by Yury Gagarin
  (October 2026). It recompiles Dynarmic IR to WebAssembly, renders PICA through
  WebGL2, and runs in mobile Safari without a JIT entitlement. Results:
  - Chrome on Apple Silicon Mac: Super Mario 3D Land and Mario Kart 7 at 60 fps
    in tested scenes.
  - iPhone: menus/light scenes ~55–63 fps; heavy World 1-1 scene **16–22 fps**.
  - One frame recorded **8,711 WebGL calls** and **345 draws**. Removing draw
    calls restores ~59–63 fps; a standalone replay of the same frame also runs at
    ~59 Hz, so the bottleneck is in the live drawing path (state changes,
    render-target dependencies, synchronization), not raw call count.
  - The author calls it "still an experiment": compatibility varies, shader
    compilation causes hitches, some games do not boot, and full save states are
    not implemented.
  - The linked GitHub repository returned 404 when checked on 2026-11-12; the
    write-up and the public demo are the reachable evidence. Treat this as a
    research prototype, not a dependency.
- **EmulatorJS has no 3DS core.** Our vendored core set has no `citra`, `azahar`,
  or 3DS entry. Adding one means either upstreaming a libretro core and waiting
  for an EmulatorJS release, or building a second player path beside the
  EmulatorJS one.

### 3.2 Why the CPU is the hard part

WebAssembly modules cannot create new executable pages at runtime. Dynarmic
normally emits machine code into a code cache; a browser cannot run that code.
The three possible strategies:

| Strategy | What it means | Cost / risk |
|---|---|---|
| **Interpreter** | Compile Azahar's FastInterp to wasm and run guest ARM instructions in a loop. | Simplest correctness path; likely too slow for 3DS-era 3D titles on phones, especially with GPU work competing for the main thread. |
| **IR → wasm recompiler** | Translate Dynarmic IR into wasm modules per guest block and let the browser tier up. This is what the Panda3DS port does. | New backend, block cache, module lifecycle, and WebKit/JSC limits. Fixing "tens of thousands of live instances" alone required packing 256 blocks per instance and indirect helper calls, taking one Safari scenario from ~19 Hz to ~44 Hz. |
| **Static recompilation** | Pre-translate each game ahead of time. | Not viable for a site that must accept arbitrary user dumps. |

A wasm port therefore needs a **new CPU backend**, not a build-flag change. That
is the single largest work item and the one with the least certainty.

### 3.3 GPU and browser constraints

- PICA200 emulation needs GLES3-class features. WebGL2 covers much of it, but
  several PICA behaviors (framebuffer fetch, logic ops, precise blending, some
  texture formats, render-to-texture dependencies) need workarounds or
  extensions. The Panda3DS port's iPhone result shows this is not a solved
  problem.
- WebGPU is the better long-term target and is now shipping in Chromium, Safari,
  and Firefox, but coverage is still uneven and a WebGL2 fallback would be
  mandatory for a while. Maintaining two GPU backends multiplies the port cost.
- **Memory is not the blocker.** wasm32 gives a 4 GiB address space and the 3DS
  has 256 MB of RAM. The practical limits are browser per-tab memory and iOS
  Safari heap growth, both of which are workable for a 3DS guest.
- **Threads are a partial blocker.** SharedArrayBuffer works on our site because
  COOP/COEP are already set, but wasm threads on iOS Safari are historically
  unreliable. A 3DS port should be designed to work single-threaded first; that
  constrains CPU and GPU parallelism.

### 3.4 Integration cost

Even a perfect core does not drop into the current player:

- EmulatorJS owns the player UI, save-state format, virtual gamepad, and core
  loading. A 3DS core would either need to be upstreamed into EmulatorJS (timing
  outside our control) or get a parallel player shell (a second implementation of
  saves, input, screenshots, CRT/touch controls, and error states).
- The dual-screen layout, touch mapping, and circle-pad input already exist in
  our shell for DS, but 3DS adds a second analog stick, gyro, and 3D-slider
  semantics. That is design and test work, not just wiring.
- GPL: Azahar is GPL-3.0. Distributing a wasm port means publishing the
  corresponding source and keeping the combined player bundle GPL-compatible.
  That is compatible with an open-source site but must be settled with the
  still-open Phase 0 code-license decision.

### 3.5 Effort estimate

Rough planning estimate, assuming one experienced emulator/browser engineer and
access to the Azahar and Panda3DS work:

| Workstream | Estimate |
|---|---:|
| CPU backend (Dynarmic IR → wasm, block cache, interpreter fallback) | 2–4 engineer-months |
| PICA200 GPU backend (WebGL2 first, WebGPU second) | 2–4 engineer-months |
| Browser shell + dual-screen/touch/gyro + saves + settings | 1–2 engineer-months |
| Compatibility and performance hardening across desktop/mobile | 1–2 engineer-months |
| **Total to a credible public beta** | **6–12+ engineer-months** |

At a fully loaded $10k–$20k per engineer-month, that is roughly
**$60k–$240k** before ongoing maintenance. Maintenance is not optional: Azahar
moves quickly, and a fork would need to track upstream, browser changes, and
device regressions. This estimate excludes the content/legal work of sourcing
3DS homebrew fixtures.

### 3.6 Verdict on Option A

Technically possible, strategically expensive. The prototype proves the concept
but also shows the remaining problem is the hardest one (mobile GPU/driver
behavior). Starting now would consume a large fraction of the roadmap for a
library that is explicitly Phase 2, while the core 8/16-bit and DS experience is
already shipped and needs incremental polish.

## 4. Option B — cloud-stream a native emulator

### 4.1 What it would take

A real implementation is not an iframe around a remote desktop. It needs:

- GPU worker hosts running Azahar natively (Linux + Vulkan/OpenGL).
- A session broker, queue, and autoscaling pool. GPU instances take tens of
  seconds to boot, so a warm pool is required for acceptable start times.
- WebRTC (or a low-latency equivalent) with TURN relays for restrictive
  networks, plus input latency compensation and adaptive bitrate.
- Per-session ROM transfer and storage, save-file persistence, and cleanup.
- Accounts, quotas, abuse detection, payments, and support.
- Observability, incident response, and a privacy program for user files.

That is a different product: a GPU-backed service, not a static site.

### 4.2 Cost estimate

Order-of-magnitude only, using 2026 public cloud list prices:

- GPU: ~$0.50–$1.00 per GPU-hour for a small NVIDIA instance (for example
  `g4dn.xlarge`-class at ~$0.53/hr, `g5.xlarge`-class at ~$1.01/hr). Add
  30–50% for boot/idle headroom and a warm pool.
- Egress/relay: 3DS streaming at ~4–6 Mbps is roughly 1–1.4 GB per 30-minute
  session. Cloud egress and TURN relaying add real cost, especially on mobile.
- Worked example: **1,000 play-hours per month** (about 2,000 half-hour
  sessions) is ~$740–$1,500 in GPU time after headroom, plus several hundred
  dollars of bandwidth and relay, before storage and support. At 10,000
  play-hours, the GPU line alone is ~$7k–$15k/month.
- Engineering: 3–6 engineer-months for a credible MVP, plus ongoing SRE and
  compliance work. This is on top of the native Azahar integration and content
  work.

Cloud costs scale with usage, so the downside is open-ended in a way a static
site's is not.

### 4.3 Latency and quality

- Glass-to-glass latency target for cloud gaming is roughly <100 ms on a good
  network; 60–120 ms is often acceptable for slower, turn-based 3DS titles, but
  action games and precise platforming suffer.
- Mobile networks add jitter and handoffs. A dual-screen, touch-heavy handheld
  is especially awkward to stream: the touchscreen is both a display and an
  input surface, and the browser must map touches back to the remote session.
- Video compression artifacts on UI text and 3D edges are exactly where a
  handheld library is least forgiving.

### 4.4 Legal, privacy, and product-rule conflicts

This is where Option B fails regardless of cost:

1. **Server-side ROM path.** The service must receive the user's dump, even if
   only for the session. That directly violates the "no server-side ROM
   path/uploads" hard rule and ADR-0001's structural security posture.
2. **Accounts and payments.** Quotas, billing, and abuse handling require
   accounts, contradicting ADR-0002 ("no accounts in v1").
3. **Static export is gone.** The site becomes a stateful service with a
   database, queues, and GPU workers.
4. **Privacy/GDPR.** We would process user files and connection metadata, need a
   lawful basis, retention/deletion policy, processor agreements, and a
   subpoena/abuse-response process. Saves can contain user-chosen names and
   progress data.
5. **Copyright exposure.** Hosting the emulator is fine; operating a service
   that accepts ROMs makes us a distribution intermediary and an obvious target
   for rights-holder complaints, even with a "bring your own dump" policy.
   Ownership cannot be verified.
6. **"Bring your own console" does not solve it.** The user may own the console
   and the cart, but the bytes still leave their machine and are processed by
   us. The policy changes the story, not the data flow.

### 4.5 Verdict on Option B

**Rejected.** It is the most expensive option, the least aligned with the
product's trust story, and it breaks the rules that make the current site
defensible. A curated-homebrew streaming pilot was considered as a lower-risk
variant; it still adds GPU cost and a session broker, and the owner rejected the
pilot, so 3DS remains deferred as a whole.

## 5. Option C — user-hosted local streaming (not recommended for v1)

There is a rules-compatible middle ground: the user runs Azahar on **their own**
PC and streams it to the browser over LAN/WebRTC (Sunshine/Moonlight-style),
with no server of ours in the path. This preserves the no-server-ROM rule and
requires no accounts.

It is still not a v1 feature:

- It requires the user to install and configure native software, which is a
  different onboarding story from "open a page and press start".
- NAT traversal, pairing, and security become our problem if we ship the client.
- It is a power-user feature, not a way to make 3DS part of the catalog.

Record it as a possible future power-user path, not as the 3DS plan.

## 6. Comparison

| Criterion | A. Azahar → wasm | B. Cloud streaming | C. User-hosted streaming |
|---|---|---|---|
| Meets "no server ROM path" | ✅ | ❌ | ✅ (user's host) |
| Meets "no accounts" | ✅ | ❌ | ✅ |
| Meets static export | ✅ (wasm assets) | ❌ | ✅ (client only) |
| Works on mobile | ⚠️ unproven (16–22 fps heavy scene) | ⚠️ latency/compression | ⚠️ requires a gaming PC |
| Engineering to beta | 6–12+ engineer-months | 3–6 engineer-months + SRE | 2–4 engineer-months + native app setup |
| Ongoing cost | Low hosting, high maintenance | High, scales with play-hours | Low |
| Legal/privacy burden | GPL source + content licensing | High (files, accounts, GDPR) | Low |
| Strategic fit | Extends the current product | Becomes a different product | Power-user add-on |
| **Verdict** | **Defer; revisit on upstream progress** | **Reject** | **Park as a future experiment** |

## 7. Decision and triggers

**Decision: defer 3DS-era support.** Keep it out of the catalog and out of the
"supported systems" claims. Do not allocate v1.1 engineering to a port or a
streaming service.

Re-open this decision only if one of these becomes true:

1. **Upstream wasm target**: Azahar (or a well-maintained fork) ships an official
   wasm build or a libretro wasm core with a stable performance story.
2. **Maintained browser core**: a 3DS core lands in EmulatorJS/libretro, is
   actively maintained, and reaches playable frame rates on a mid-tier phone.
3. **Proof-of-concept matures**: the Panda3DS-style port fixes the mobile GPU
   bottleneck, publishes a maintained repository, and shows ≥30 fps in heavy
   scenes on a mid-tier device.
4. **Product rules change**: accounts, server processing, and a paid streaming
   tier become explicitly in scope, with a legal/privacy program and a licensed
   content posture. Even then, cloud streaming should be a deliberate business
   decision, not a side effect of wanting 3DS games.

If we do add 3DS later, the default architecture is **local-only wasm**, with the
GPL source published, no server-side ROM path, and no account requirement.

## 8. Known blockers (for the record)

- No upstream Azahar wasm target; Dynarmic JIT cannot run inside wasm.
- FastInterp is a native-JIT-less solution, not a wasm solution.
- PICA200 → WebGL2/WebGPU feature gaps and unresolved mobile driver behavior.
- EmulatorJS has no 3DS core; a second player path or upstream work is required.
- GPL-3.0 obligations interact with the still-open site code-license decision.
- Cloud streaming conflicts with three hard rules and requires accounts,
  payments, and user-file processing.
- No legally clean, curated 3DS homebrew fixture set has been assembled yet.

## 9. Sources

- Azahar repository and releases: <https://github.com/azahar-emu/azahar>
  (GPL-3.0, active 2026-11-12; FastInterp in the 2127.0 prerelease line).
- Yury Gagarin, "Nintendo 3DS in a Browser: Two Days of AI-Assisted Porting,
  Then the Hard Parts" (2026-10-18):
  <https://dev.to/yury_gagarin_b26c9247af7c/nintendo-3ds-in-a-browser-two-days-of-ai-assisted-porting-then-the-hard-parts-3ai2>
  — source of the 60 fps Mac / 16–22 fps iPhone heavy-scene results, 8,711 WebGL
  calls / 345 draws, and the WebKit instance findings.
- Panda3DS-wasm repository linked from that article:
  <https://github.com/gagarinyury/panda3ds-wasm> (returned 404 on 2026-11-12;
  demo at <https://panda.profy.top/> was reachable).
- Panda3DS upstream: <https://github.com/wheremyfoodat/Panda3DS> (GPL-3.0).
- Project constraints: `docs/adr/0001-static-export-cloudflare-pages.md`,
  ADR-0002 (no accounts), and the hard rules in `.scratch/emulator-site/spec.md`.
