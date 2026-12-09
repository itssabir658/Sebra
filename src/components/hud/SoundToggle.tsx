'use client';
import { useSebra } from '@/store/sebra';
import { HairlineButton } from '@/components/ui/HairlineButton';

/** `[ SOUND: ON ]` / `[ SOUND: OFF ]` indicator (§3.3). */
export function SoundToggle() {
  const on = useSebra((s) => s.audioEnabled);
  const toggle = useSebra((s) => s.toggleAudio);
  return (
    <HairlineButton active={on} onClick={toggle} aria-label={on ? 'Turn sound off' : 'Turn sound on'}>
      SOUND: {on ? 'ON' : 'OFF'}
    </HairlineButton>
  );
}
