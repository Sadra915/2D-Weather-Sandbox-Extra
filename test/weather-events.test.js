'use strict';

const assert = require('node:assert/strict');
const { createEngine } = require('../js/weatherEvents');

const engine = createEngine({ enabled: true, minProbability: 20, mergeDistance: 20, persistenceScans: 2 });
const scan = [{
  sx: 100,
  metrics: {
    hazardGeneralThunderstorm: 42,
    hazardSupercell: 0,
    hazardHail: 0
  }
}];

let events = engine.detect(scan, { simTime: '2026-12-25T12:00:00Z' });
assert.equal(events.length, 1, 'one qualifying diagnostic should create one event');
assert.equal(events[0].status, 'developing');

const firstId = events[0].id;
events = engine.detect(scan, { simTime: '2026-12-25T12:01:00Z' });
assert.equal(events.length, 1, 'the same cluster must update, not duplicate');
assert.equal(events[0].id, firstId);
assert.equal(events[0].status, 'active');
assert.equal(events[0].confirmations, 2);

for (let i = 0; i < 5; i++)
  events = engine.detect([], {});
assert.equal(events.length, 0, 'stale events should eventually leave the journal');

engine.setEnabled(false);
assert.equal(engine.isEnabled(), false);
console.log('weather event journal tests passed');
