'use client';
import { useSebra } from '@/store/sebra';
import { HairlineButton } from '@/components/ui/HairlineButton';
import type { ViewMode } from '@/types/sebra';

const MODES: ViewMode[] = ['constellation', 'editorial', 'blueprint'];

/**
 * Phase 1 calibration control: flips `viewMode` so the scene crossfade and the
 * store-driven lock() sound can be verified. Replaced by the real
 * `[ BLUEPRINT MODE ]` toggle and rail in phase 03.
 */
export function ModeCalibration() {
  const mode = useSebra((s) => s.viewMode);
  const setMode = useSebra((s) => s.setViewMode);
  return (
    <div className="flex flex-wrap gap-3">
      {MODES.map((m) => (
        <HairlineButton key={m} active={mode === m} onClick={() => setMode(m)}>
          {m.toUpperCase()}
        </HairlineButton>
      ))}
    </div>
  );
}
