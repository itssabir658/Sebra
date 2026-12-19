'use client';
import { useSebra } from '@/store/sebra';
import { useIsTouch } from '@/hooks/useIsTouch';
import { HairlineButton } from '@/components/ui/HairlineButton';
import { systemsCopy } from '@/content/pillars';

/**
 * Bottom-left hardware toggles (§4.3). Constellation: [ READ INDEX ].
 * Editorial: [ CONSTELLATION ] [ BLUEPRINT MODE ]. Blueprint: [ BACK ] (exit).
 * Blueprint mode is hidden on touch / narrow viewports (§2.3).
 */
export function ModeToggle() {
  const route = useSebra((s) => s.currentRoute);
  const mode = useSebra((s) => s.viewMode);
  const zooming = useSebra((s) => s.zoomPillar !== null);
  const setMode = useSebra((s) => s.setViewMode);
  const isTouch = useIsTouch();
  if (!route.startsWith('/systems') || zooming) return null;
  const t = systemsCopy.toggles;

  return (
    <div className="fixed bottom-5 left-5 flex gap-3 md:bottom-8 md:left-8">
      {mode === 'constellation' && <HairlineButton onClick={() => setMode('editorial')}>{t.read}</HairlineButton>}
      {mode === 'editorial' && (
        <>
          <HairlineButton onClick={() => setMode('constellation')}>{t.constellation}</HairlineButton>
          {!isTouch && <HairlineButton onClick={() => setMode('blueprint')}>{t.blueprint}</HairlineButton>}
        </>
      )}
      {mode === 'blueprint' && (
        <HairlineButton active onClick={() => setMode('editorial')} aria-label={t.exit}>
          {t.back}
        </HairlineButton>
      )}
    </div>
  );
}
