/**
 * Lightweight tactile haptic feedback for mobile PWA (Android Chrome / supported browsers).
 * Gracefully no-ops on unsupported desktop browsers.
 */
export function haptic(type: 'tap' | 'success' | 'warning' = 'tap'): void {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
  try {
    if (type === 'tap') navigator.vibrate(10);
    else if (type === 'success') navigator.vibrate([12, 30, 18]);
    else if (type === 'warning') navigator.vibrate([25, 40, 25]);
  } catch {
    // Ignore vibration permission errors
  }
}
