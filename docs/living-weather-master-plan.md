# Living Weather — Master Implementation Plan

This is the working implementation checklist for the Living Weather specification. It is intentionally incremental: preserve the existing simulation, reuse working systems, and validate each addition before calling it complete.

## Non-negotiable engineering rules

- Extend this repository; do not replace the project with a new application.
- Do not remove or rewrite a working solver, shader, save format, or tool without a demonstrated technical reason.
- Keep the simulation model separate from rendering and interface code.
- Weather must emerge from interacting environmental fields. Do not add one-click buttons that directly spawn rain, snow, or storms as substitutes for physical processes.
- Reuse existing grid data and readbacks. Avoid duplicate full-grid GPU readbacks and per-frame allocations.
- Keep desktop and touch/mobile interaction first-class.
- Label approximations honestly. A heuristic diagnostic is not a calibrated forecast or real-world warning.
- A feature is complete only when it is wired into the live simulation, has a test or reproducible validation procedure, and has documented performance implications.

## Existing foundation (already present in the repository)

The current project already includes a substantial foundation. These items should be extended rather than rebuilt:

- 2D atmosphere / fluid simulation, temperature and moisture controls, wind and pressure tools.
- Cloud and precipitation rendering, rain / snow / hail behavior, lightning and atmospheric lighting.
- Terrain and surface types, procedural terrain generation, vegetation, soil moisture, fire, smoke, dust, snow and ice surfaces.
- Synoptic highs/lows, dryline and sea-breeze systems, jet-stream drift and pressure diagnostics.
- Weather stations, sounding / Skew-T, CAPE/CIN diagnostics, radar, weather balloons and meteograms.
- Weather labels, tornado-detection diagnostics, alerts, scenario packs, save/load, replay and free-run forecast.
- Touch-oriented mobile tool picker and dock, shader packs and display controls.
- Experimental multiplayer and a separate experimental 3D view.

The existence of a system does not automatically mean every advanced behavior in the specification is complete or scientifically calibrated.

## Current implementation batch

- [x] Add an opt-in Weather Event Journal that clusters existing sounding hazard diagnostics and tracks developing / active / ended records.
- [x] Add responsive glass-style visual polish for dat.GUI, floating analysis panels, focus states, touch-sized viewport handling and reduced-motion preferences.
- [x] Keep the Event Journal observational: it must not inject weather or mutate solver fields.
- [ ] Run the full browser smoke test and the repository test suite on the updated branch.
- [ ] Verify the visual changes on a narrow phone, landscape phone, tablet and desktop GPU/browser.

## Phase A — Water and land-surface coupling

- [ ] Audit existing evaporation, transpiration, condensation, precipitation, soil moisture, infiltration, runoff and standing-water pathways.
- [ ] Build a documented water-budget diagnostic using existing state, without creating a competing hydrology solver.
- [ ] Connect precipitation accumulation, soil infiltration, surface runoff, river/lake storage and evaporation where the current model exposes the necessary state.
- [ ] Add drought stress, vegetation response and soil-water memory with stable time scales.
- [ ] Add snowpack accumulation, compaction, meltwater release, sublimation and wind redistribution where physically supportable.
- [ ] Add conservation / budget regression tests and a reproducible water-cycle scenario.

## Phase B — Cloud and precipitation microphysics

- [ ] Audit existing cloud water, vapor, ice and precipitation fields before changing microphysics.
- [ ] Improve cloud lifecycle: nucleation, growth, entrainment, merging, splitting, advection and dissipation.
- [ ] Distinguish cloud families (cumulus, congestus, cumulonimbus, stratus, stratocumulus, altostratus, cirrus, lenticular and related forms) using environmental and vertical structure diagnostics.
- [ ] Improve mixed-phase processes: supercooled droplets, ice crystals, aggregation, riming, graupel and hail growth/melt.
- [ ] Represent virga, evaporation below cloud base, freezing rain and sleet only where the vertical thermodynamic profile supports them.
- [ ] Keep visual particles tied to simulated condensate and precipitation mass/rate, not decorative random spawning.

## Phase C — Vertical atmosphere and weather systems

- [ ] Audit vertical profiles and domain top; extend toward the requested ~18 km only if grid resolution and model assumptions support it.
- [ ] Improve LCL/LFC, inversion, precipitable water, lapse rates, CAPE/CIN and wind-shear diagnostics with documented formulas.
- [ ] Add or improve frontal boundaries, convergence zones, cold pools, gust fronts and squall-line organization using existing dynamics.
- [ ] Improve orographic lift, rain shadow, foehn and valley-flow behavior using terrain and wind fields.
- [ ] Improve fog, haze, smoke, dust and aerosol transport / visibility diagnostics.
- [ ] Keep hazard labels descriptive of simulated conditions; do not imply real-world warning accuracy.

## Phase D — Graphics and environmental presentation

- [ ] Audit cloud shading, depth cues, cloud shadows, precipitation streaks, fog, lightning exposure and water reflections.
- [ ] Improve cloud volume impression with layered 2D rendering while preserving mobile GPU fallback paths.
- [ ] Improve day/night, solar angle, albedo, atmospheric scattering and sunrise/sunset transitions.
- [ ] Add or improve optical phenomena only when the required light / water / ice conditions exist.
- [ ] Keep Natural and Scientific display modes coherent and make each expensive effect independently configurable.
- [ ] Compare screenshots at low, medium and high quality settings and on mobile GPUs.

## Phase E — Scientific tools and interaction

- [ ] Extend radar products and map overlays using shared buffers and existing scans.
- [ ] Improve vertical cross-sections, sounding inspection, station histories and cell/event inspection.
- [ ] Integrate Event Journal records with replay time, map selection and relevant stations.
- [ ] Add brush controls for radius, strength, duration and falloff only where the underlying tool supports those semantics.
- [ ] Improve scenario editor, challenge flow, experiment comparison and shareable scenario format.
- [ ] Reduce dat.GUI clutter progressively; do not remove familiar controls before a tested replacement exists.

## Phase F — Performance, reliability and release

- [ ] Profile CPU, GPU, memory, readback stalls and frame pacing at representative resolutions.
- [ ] Add adaptive quality based on sustained performance, with user override and clear quality labels.
- [ ] Audit typed-array reuse, particle pooling, shader compilation, resize handling and background-tab behavior.
- [ ] Move only demonstrably expensive independent work to workers; keep GPU ownership and synchronization explicit.
- [ ] Validate shader variants and save/load compatibility after every simulation change.
- [ ] Run unit, regression, browser, mobile-touch and long-session stability tests.
- [ ] Publish only from a verified GitHub Pages deployment and report the exact deployed commit.

## Completion standard

A checkbox is not complete because a UI control exists. It is complete only when the behavior is connected to simulation state, has a repeatable validation case, does not silently regress existing systems, and has a documented approximation / performance cost.
