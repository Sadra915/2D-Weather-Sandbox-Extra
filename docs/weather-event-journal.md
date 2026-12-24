# Weather Event Journal

## Purpose

The Weather Event Journal is a diagnostic layer over the existing sounding and hazard calculations. It groups neighboring simulation columns into candidate event areas, tracks whether a signal persists across scans, and records when it fades.

It does not inject weather, alter fluid state, create precipitation, or issue real-world warnings.

## Enable

Open **Advanced → Display → Overlays → Weather Event Journal**. The journal button appears at the lower-right corner. Open it to inspect developing, active, and recently ended diagnostic events.

The journal is opt-in because it requests the existing background sounding scan and hazard calculations, which have a measurable CPU/GPU readback cost.

## Current event categories

- Thunderstorm-favorable environment
- Supercell-favorable environment
- Hail and large-hail-favorable environment
- Damaging and destructive-wind-favorable environment
- Heavy-rain / flooding-favorable environment
- Tornado-favorable and strong-tornado-favorable environments

The percentages are the simulation's existing heuristic hazard scores, not calibrated probabilities. Tornado-favorable environment labels are explicitly not tornado detections. Use the dedicated tornado-detection system for vortex detection.

## Event lifecycle

1. A qualifying column creates a developing event.
2. Nearby qualifying columns of the same category are grouped into a spatial cluster.
3. A matching cluster on a subsequent scan confirms the event as active.
4. When a cluster disappears, its event is marked ended and retained briefly for context.
5. The journal is bounded to a fixed number of recent records.

## Performance and scope

The journal is disabled by default. Enabling it reuses the existing overlay scan and hazard metrics; it does not add a second full-grid GPU readback. The journal is intentionally observational and does not change solver behavior or save-file state.

Future work can add event motion tracks, richer lifecycle explanations, station links, replay integration, and localized map selection after the current event grouping is validated.
