// Sends a GA4 event through the consent gate (src/scripts/consent.js): without a yes to Analytics it does nothing.
// Events before consent are dropped, never queued. Strings are capped at 100 characters there.
type Params = Record<string, string | number | boolean | undefined>;
declare global {
  interface Window { jcTrack?: (name: string, params?: Params) => void; jcConsent?: { get(): { analytics: boolean } | null } }
}
export function track(name: string, params: Params = {}): void {
  window.jcTrack?.(name, params);
}
export const granted = (): boolean => !!window.jcConsent?.get()?.analytics;
