// The width a preview frame must be given so its media queries see the viewport width it is labelled with.
//
// The site writes its breakpoints as exact numbers: (min-width: 992px) for the 992 tile and, for a tile just below a
// breakpoint, queries like (max-width: 767px). On a display with fractional scaling or browser zoom (devicePixelRatio
// 1.25, 1.35, 1.5 ...) a frame is snapped to a whole number of device pixels, so a frame set to 992 CSS px becomes
// round(992 x 1.35) / 1.35 = 991.85px and (min-width: 992px) is false: the LG tile never gets its lg: classes, and the
// 1024px tile misses (min-width: 1024px) the same way. Rounding to the nearest pixel can go either way, so choose the
// device-pixel count ourselves: at least N for a normal tile (every min-width query at N must match), at most N for a
// tile just below a breakpoint (its max-width queries must match and the next breakpoint's must not).

/** The widths the site's CSS switches at (min-width queries). */
export const SITE_BREAKPOINTS = [415, 576, 768, 992, 1024, 1044, 1210];

const NUDGE = 1 / 128; // keeps the value clear of a rounding boundary under either snapping rule (round or 1/64 floor)

/** CSS px to give an iframe so its viewport is `width`: never under it, except for the "just below a breakpoint" tiles. */
export function viewportWidth(width, dpr = window.devicePixelRatio || 1) {
  if (!Number.isFinite(width) || dpr === 1) return width;
  const justBelow = Number.isInteger(width) && SITE_BREAKPOINTS.includes(width + 1);
  const exact = width * dpr;
  const device = justBelow ? Math.floor(exact + 1e-4) : Math.ceil(exact - 1e-4); // whole device pixels
  return (device + NUDGE) / dpr;
}
