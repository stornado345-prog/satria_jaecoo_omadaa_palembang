/**
 * Security Rules Verification Checklist (Phase 0 TDD)
 * Run against Firebase Emulator when available.
 */
export const DIRTY_DOZEN_CASES = [
  { id: 1, name: 'Unauthenticated create vehicle', path: 'vehicles/omoda-o4-ev', expected: 'PERMISSION_DENIED' },
  { id: 2, name: 'Non-admin create vehicle', path: 'vehicles/fake-car', expected: 'PERMISSION_DENIED' },
  { id: 3, name: 'Unverified admin email claim spoof', path: 'vehicles/omoda-o4-ev', expected: 'PERMISSION_DENIED' },
  { id: 4, name: 'Shadow field isVerified on create', path: 'vehicles/omoda-o4-ev', expected: 'PERMISSION_DENIED' },
  { id: 5, name: 'Oversized document ID (>128 chars)', path: 'vehicles/' + 'a'.repeat(160), expected: 'PERMISSION_DENIED' },
  { id: 6, name: 'Negative priceOtr update', path: 'vehicles/jaecoo-j5-ev-premium', expected: 'PERMISSION_DENIED' },
  { id: 7, name: 'Invalid powertrain enum', path: 'vehicles/jaecoo-j5-ev-premium', expected: 'PERMISSION_DENIED' },
  { id: 8, name: 'Unbounded highlights array (>12)', path: 'vehicles/jaecoo-j5-ev-premium', expected: 'PERMISSION_DENIED' },
  { id: 9, name: 'Modify immutable createdAt', path: 'vehicles/jaecoo-j5-ev-premium', expected: 'PERMISSION_DENIED' },
  { id: 10, name: 'Spoofed updatedBy UID', path: 'vehicles/jaecoo-j5-ev-premium', expected: 'PERMISSION_DENIED' },
  { id: 11, name: 'Self-promotion to /admins/{uid}', path: 'admins/attacker', expected: 'PERMISSION_DENIED' },
  { id: 12, name: 'Delete /siteSettings/main', path: 'siteSettings/main', expected: 'PERMISSION_DENIED' },
] as const;
