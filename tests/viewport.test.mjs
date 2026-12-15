// Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { viewportWidth, SITE_BREAKPOINTS } from '../extension/banner-preview/viewport.js';

// How a browser might turn the CSS width we ask for into the viewport its media queries see:
// snapped to the nearest whole device pixel, or floored to 1/64 of a device pixel.
const MODELS = {
  'nearest device pixel': (w, d) => Math.round(w * d) / d,
  '1/64 device pixel floor': (w, d) => Math.floor(w * d * 64) / 64 / d,
};
const SCALES = [1, 1.1, 1.25, 1.35, 1.5, 1.75, 2, 2.25, 3, 0.8, 0.9];
const NOMINAL = [320, 415, 576, 700, 768, 992, 1024, 1044, 1100, 1210, 1440];

test('no scaling: the width is used as is', () => {
  assert.equal(viewportWidth(992, 1), 992);
  assert.equal(viewportWidth(767, 1), 767);
});

for (const [name, seen] of Object.entries(MODELS)) {
  test(`a tile is never narrower than its label, so every min-width query at that width matches (${name})`, () => {
    for (const d of SCALES) for (const n of NOMINAL) {
      const v = seen(viewportWidth(n, d), d);
      assert.ok(v >= n - 1e-9, `${n}px at ${d}x became ${v}`);
      assert.ok(v <= n + 1.001 / d, `${n}px at ${d}x became ${v} (too wide)`);
    }
  });

  test(`a tile just below a breakpoint stays at or under its label, so max-width queries match and the next breakpoint's does not (${name})`, () => {
    for (const d of SCALES) for (const b of SITE_BREAKPOINTS) {
      const n = b - 1;
      const v = seen(viewportWidth(n, d), d);
      assert.ok(v <= n + 1e-9, `${n}px at ${d}x became ${v}`);
      assert.ok(v < b, `${n}px at ${d}x reached the ${b}px breakpoint`);
      assert.ok(v >= n - 1.001 / d, `${n}px at ${d}x became ${v} (too narrow)`);
    }
  });
}

test('the case that was reported: at 1.35x the 992px and 1210px tiles must reach their breakpoints', () => {
  for (const seen of Object.values(MODELS)) {
    assert.ok(seen(viewportWidth(992, 1.35), 1.35) >= 992);
    assert.ok(seen(viewportWidth(1210, 1.35), 1.35) >= 1210);
    assert.ok(seen(viewportWidth(1024, 1.35), 1.35) >= 1024);
  }
});
