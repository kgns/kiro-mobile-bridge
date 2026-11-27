/**
 * Opt-in performance profiling (enabled with the `--perf` flag).
 *
 * Collects timings, counters and gauges in memory and prints one summary line
 * per window, so the cost of polling and broadcasting can be compared against
 * what the mobile client reports for the same window.
 */

const WINDOW_MS = 10000;
const MAX_CHANGE_SAMPLES = 3;
const EXCERPT_CHARS = 120;

let enabled = false;
let timer = null;
let timings = new Map();
let counters = new Map();
let gauges = new Map();
let changeSamples = [];

/**
 * @returns {boolean} Whether profiling is on
 */
export function isPerfEnabled() {
  return enabled;
}

/**
 * Turn profiling on and start the periodic summary.
 */
export function enablePerf() {
  if (enabled) return;
  enabled = true;
  timer = setInterval(flush, WINDOW_MS);
  timer.unref?.();
  console.log(`[Perf] Profiling enabled, summary every ${WINDOW_MS / 1000}s`);
}

/**
 * Record a duration in milliseconds.
 * @param {string} name
 * @param {number} ms
 */
export function recordTiming(name, ms) {
  if (!enabled) return;
  let t = timings.get(name);
  if (!t) { t = { n: 0, total: 0, max: 0 }; timings.set(name, t); }
  t.n++;
  t.total += ms;
  if (ms > t.max) t.max = ms;
}

/**
 * Time an async call and record its duration under `name`.
 * @template T
 * @param {string} name
 * @param {() => Promise<T>} fn
 * @returns {Promise<T>}
 */
export async function timeAsync(name, fn) {
  if (!enabled) return fn();
  const start = performance.now();
  try {
    return await fn();
  } finally {
    recordTiming(name, performance.now() - start);
  }
}

/**
 * Increment a counter.
 * @param {string} name
 * @param {number} [n=1]
 */
export function count(name, n = 1) {
  if (!enabled) return;
  counters.set(name, (counters.get(name) || 0) + n);
}

/**
 * Set a gauge to its latest value.
 * @param {string} name
 * @param {number|string} value
 */
export function gauge(name, value) {
  if (!enabled) return;
  gauges.set(name, value);
}

function excerpt(str, start, end) {
  const from = Math.max(0, start - 30);
  const to = Math.min(str.length, Math.max(end, start) + 30);
  return str.slice(from, Math.min(to, from + EXCERPT_CHARS)).replace(/\s+/g, ' ');
}

/**
 * Keep a short excerpt of where a snapshot changed, to spot content that
 * changes on every poll (timers, spinners, relative timestamps).
 * @param {string} label
 * @param {string} oldStr
 * @param {string} newStr
 */
export function sampleChange(label, oldStr, newStr) {
  if (!enabled || changeSamples.length >= MAX_CHANGE_SAMPLES) return;
  if (typeof oldStr !== 'string' || typeof newStr !== 'string') return;

  const minLen = Math.min(oldStr.length, newStr.length);
  let prefix = 0;
  while (prefix < minLen && oldStr.charCodeAt(prefix) === newStr.charCodeAt(prefix)) prefix++;
  let suffix = 0;
  while (
    suffix < minLen - prefix &&
    oldStr.charCodeAt(oldStr.length - 1 - suffix) === newStr.charCodeAt(newStr.length - 1 - suffix)
  ) suffix++;

  changeSamples.push({
    label,
    at: prefix,
    removed: oldStr.length - prefix - suffix,
    added: newStr.length - prefix - suffix,
    before: excerpt(oldStr, prefix, oldStr.length - suffix),
    after: excerpt(newStr, prefix, newStr.length - suffix)
  });
}

function flush() {
  const parts = [];
  for (const [name, t] of timings) {
    parts.push(`${name}=${t.n}x avg ${(t.total / t.n).toFixed(1)}ms max ${t.max.toFixed(1)}ms`);
  }
  for (const [name, v] of counters) parts.push(`${name}=${v}`);
  for (const [name, v] of gauges) parts.push(`${name}=${v}`);
  if (parts.length) console.log(`[Perf] ${parts.join(' | ')}`);
  for (const s of changeSamples) {
    console.log(`[Perf] change ${s.label} at=${s.at} -${s.removed}/+${s.added} before="${s.before}" after="${s.after}"`);
  }
  timings = new Map();
  counters = new Map();
  changeSamples = [];
}
