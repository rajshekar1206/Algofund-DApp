// Minimal browser shims for libraries expecting Node globals
// Avoid heavy polyfills; only set what's needed
if (typeof (globalThis as any).global === "undefined") {
  (globalThis as any).global = globalThis;
}
if (typeof (globalThis as any).process === "undefined") {
  (globalThis as any).process = { env: {} } as any;
}
