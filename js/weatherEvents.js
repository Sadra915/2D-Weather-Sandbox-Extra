/**
 * Weather event journal.
 *
 * Converts the existing column-hazard diagnostics into a compact, explainable
 * event timeline. This is a diagnostic layer only: it never changes the solver.
 */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) {
    root.WeatherSandbox = root.WeatherSandbox || {};
    root.WeatherSandbox.weatherEvents = api;
  }
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  const DEFAULTS = {
    enabled: false,
    minProbability: 24,
    mergeDistance: 24,
    maxEvents: 80,
    persistenceScans: 2,
    staleScans: 3
  };

  const TYPES = [
    { key: 'hazardGeneralThunderstorm', id: 'thunderstorm', title: 'Thunderstorm environment', detail: 'Instability and moisture support convective development.', severity: 1 },
    { key: 'hazardSupercell', id: 'supercell', title: 'Supercell-favorable environment', detail: 'Instability, deep-layer shear and storm-relative flow overlap.', severity: 3 },
    { key: 'hazardHail', id: 'hail', title: 'Hail-favorable environment', detail: 'Mixed-phase depth and instability support hail growth.', severity: 2 },
    { key: 'hazardLargeHail', id: 'large-hail', title: 'Large-hail potential', detail: 'The sounding supports stronger hail-growth conditions.', severity: 3 },
    { key: 'hazardDamagingWinds', id: 'damaging-wind', title: 'Damaging-wind potential', detail: 'Downdraft potential and wind shear are elevated.', severity: 2 },
    { key: 'hazardDestructiveWinds', id: 'destructive-wind', title: 'Destructive-wind potential', detail: 'A stronger downdraft and organized-wind environment is indicated.', severity: 3 },
    { key: 'hazardFlooding', id: 'flooding', title: 'Heavy-rain / flooding environment', detail: 'High precipitable water and slow-moving convection overlap.', severity: 2 },
    { key: 'hazardTornado', id: 'tornado-env', title: 'Tornado-favorable environment', detail: 'Low-level shear and storm-relative helicity are elevated. This is not a tornado detection.', severity: 3 },
    { key: 'hazardPdsTornado', id: 'strong-tornado-env', title: 'Strong-tornado-favorable environment', detail: 'Several high-end sounding parameters overlap. This is not a tornado detection.', severity: 4 }
  ];

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function finite(value, fallback) {
    return Number.isFinite(value) ? value : fallback;
  }

  function createEngine(options) {
    const config = Object.assign({}, DEFAULTS, options || {});
    let scanNumber = 0;
    let nextId = 1;
    let events = [];
    let listeners = [];

    function emit() {
      const snapshot = getEvents();
      listeners.slice().forEach(fn => {
        try { fn(snapshot); } catch (error) { /* listener isolation */ }
      });
    }

    function getEvents() {
      return events.map(event => Object.assign({}, event));
    }

    function subscribe(listener) {
      if (typeof listener !== 'function') return function () {};
      listeners.push(listener);
      listener(getEvents());
      return function () {
        listeners = listeners.filter(fn => fn !== listener);
      };
    }

    function detect(pending, meta) {
      if (!config.enabled || !Array.isArray(pending)) return getEvents();
      scanNumber++;
      const groups = [];

      for (let i = 0; i < pending.length; i++) {
        const sample = pending[i];
        const metrics = sample && sample.metrics;
        if (!metrics) continue;
        const x = finite(sample.sx, NaN);
        if (!Number.isFinite(x)) continue;

        for (let j = 0; j < TYPES.length; j++) {
          const type = TYPES[j];
          const probability = clamp(finite(metrics[type.key], 0), 0, 100);
          if (probability < config.minProbability) continue;
          let group = groups.find(item => item.type.id === type.id &&
            Math.abs(item.x - x) <= config.mergeDistance);
          if (!group) {
            group = { type, x, probability, count: 1, minX: x, maxX: x };
            groups.push(group);
          } else {
            group.x = (group.x * group.count + x) / (group.count + 1);
            group.probability = Math.max(group.probability, probability);
            group.count++;
            group.minX = Math.min(group.minX, x);
            group.maxX = Math.max(group.maxX, x);
          }
        }
      }

      const seen = new Set();
      groups.forEach(group => {
        const key = group.type.id + ':' + Math.round(group.x / Math.max(1, config.mergeDistance));
        seen.add(key);
        let event = events.find(item => item.key === key && item.status === 'active');
        if (!event) {
          event = {
            id: 'wx-' + nextId++,
            key,
            type: group.type.id,
            title: group.type.title,
            detail: group.type.detail,
            severity: group.type.severity,
            x: Math.round(group.x),
            minX: Math.round(group.minX),
            maxX: Math.round(group.maxX),
            probability: Math.round(group.probability),
            firstSeenScan: scanNumber,
            lastSeenScan: scanNumber,
            confirmations: 1,
            status: 'developing',
            simTime: meta && meta.simTime ? meta.simTime : null
          };
          events.unshift(event);
        } else {
          event.lastSeenScan = scanNumber;
          event.confirmations++;
          event.x = Math.round(group.x);
          event.minX = Math.round(group.minX);
          event.maxX = Math.round(group.maxX);
          event.probability = Math.round(group.probability);
          event.status = event.confirmations >= config.persistenceScans ? 'active' : 'developing';
          event.simTime = meta && meta.simTime ? meta.simTime : event.simTime;
        }
      });

      events.forEach(event => {
        if (event.status === 'active' && scanNumber - event.lastSeenScan >= config.staleScans)
          event.status = 'ended';
        else if (event.status === 'developing' && scanNumber - event.lastSeenScan >= 1)
          event.status = 'ended';
      });

      events = events.filter(event => event.status !== 'ended' ||
        scanNumber - event.lastSeenScan <= config.staleScans + 1);
      events = events.slice(0, config.maxEvents);
      emit();
      return getEvents();
    }

    function clear() {
      events = [];
      scanNumber = 0;
      emit();
    }

    function setEnabled(value) {
      config.enabled = !!value;
      if (!config.enabled) clear();
      return config.enabled;
    }

    return {
      detect,
      clear,
      getEvents,
      subscribe,
      setEnabled,
      isEnabled: () => !!config.enabled,
      configure: patch => Object.assign(config, patch || {})
    };
  }

  function createPanel(engine, doc) {
    if (!doc || !doc.body || doc.getElementById('wxEventJournal')) return null;
    const style = doc.createElement('style');
    style.id = 'wxEventJournalStyles';
    style.textContent = `
      #wxEventJournalToggle{position:fixed;right:14px;bottom:14px;z-index:30;border:1px solid rgba(151,190,224,.35);border-radius:999px;background:rgba(10,20,34,.92);color:#e8f3ff;padding:10px 14px;font:600 12px Arial,sans-serif;box-shadow:0 8px 28px #0006}
      #wxEventJournal{position:fixed;right:14px;bottom:62px;z-index:30;width:min(360px,calc(100vw - 28px));max-height:min(58vh,520px);overflow:auto;border:1px solid rgba(151,190,224,.25);border-radius:14px;background:rgba(8,17,30,.96);color:#e8f3ff;box-shadow:0 14px 42px #0008;font:12px/1.45 Arial,sans-serif;display:none;backdrop-filter:blur(14px)}
      #wxEventJournal header{position:sticky;top:0;display:flex;align-items:center;justify-content:space-between;padding:12px 14px;background:rgba(13,28,47,.98);border-bottom:1px solid #ffffff18}
      #wxEventJournal header strong{font-size:13px;letter-spacing:.04em}
      #wxEventJournal header button{border:0;background:transparent;color:#b9d8f4;font-size:18px;padding:0 4px}
      #wxEventJournal .wx-event{padding:11px 14px;border-bottom:1px solid #ffffff12}
      #wxEventJournal .wx-event:last-child{border-bottom:0}
      #wxEventJournal .wx-event-title{font-weight:700;color:#fff}
      #wxEventJournal .wx-event-meta{display:flex;gap:8px;align-items:center;margin-top:5px;color:#a8bfd5;font-size:11px}
      #wxEventJournal .wx-event-detail{margin-top:5px;color:#c5d3e1}
      #wxEventJournal .wx-pill{border-radius:99px;padding:2px 7px;background:#ffffff16}
      #wxEventJournal .wx-empty{padding:18px 14px;color:#a8bfd5}
      @media(max-width:600px){#wxEventJournalToggle{right:10px;bottom:10px}#wxEventJournal{right:10px;bottom:56px}}
    `;
    doc.head.appendChild(style);

    const toggle = doc.createElement('button');
    toggle.type = 'button';
    toggle.id = 'wxEventJournalToggle';
    toggle.textContent = 'Weather Events · 0';
    const panel = doc.createElement('section');
    panel.id = 'wxEventJournal';
    panel.setAttribute('aria-label', 'Weather event journal');
    panel.innerHTML = '<header><strong>WEATHER EVENT JOURNAL</strong><button type="button" aria-label="Close">×</button></header><div class="wx-events"></div>';
    doc.body.appendChild(toggle);
    doc.body.appendChild(panel);
    toggle.addEventListener('click', () => {
      panel.style.display = panel.style.display === 'block' ? 'none' : 'block';
    });
    panel.querySelector('header button').addEventListener('click', () => { panel.style.display = 'none'; });

    engine.subscribe(items => {
      const active = items.filter(item => item.status !== 'ended');
      toggle.textContent = 'Weather Events · ' + active.length;
      const list = panel.querySelector('.wx-events');
      if (!items.length) {
        list.innerHTML = '<div class="wx-empty">No detected events yet. Enable Weather Event Journal in Advanced → Overlays. Events are inferred from the simulation sounding, not manually spawned.</div>';
        return;
      }
      list.innerHTML = items.slice(0, 24).map(item => {
        const status = item.status === 'active' ? 'ACTIVE' : item.status.toUpperCase();
        return '<article class="wx-event">' +
          '<div class="wx-event-title">' + escapeHtml(item.title) + '</div>' +
          '<div class="wx-event-meta"><span class="wx-pill">' + status + '</span><span>' + item.probability + '% diagnostic score</span><span>x≈' + item.x + '</span></div>' +
          '<div class="wx-event-detail">' + escapeHtml(item.detail) + '</div></article>';
      }).join('');
    });
    return { toggle, panel };
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, ch => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  const engine = createEngine();
  const api = Object.assign({}, engine, {
    createEngine,
    createPanel,
    types: TYPES.map(type => Object.assign({}, type))
  });
  if (typeof document !== 'undefined') {
    const mount = function () { createPanel(engine, document); };
    if (document.readyState === 'loading')
      document.addEventListener('DOMContentLoaded', mount, { once: true });
    else
      mount();
  }
  return api;
});
