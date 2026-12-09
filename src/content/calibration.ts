/**
 * Phase 1 calibration copy. These pages exist only to exercise the Instrument Core
 * (persistent canvas, scroll bridge, cursor, audio). Phase 2 / 3 replace them.
 */
export const calibration = {
  systems: {
    kicker: '01 // SYSTEMS — CALIBRATION',
    title: 'Systems runway.',
    lead: 'Scene crossfade test. The runway, rail and blueprint tilt arrive in phase 03.',
    stations: ['0000 MM', '1500 MM', '3000 MM', '4500 MM', '6000 MM'],
  },
} as const;
