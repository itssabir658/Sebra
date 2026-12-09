import { MonoLabel } from '@/components/ui/MonoLabel';
import { EnterSystems } from '@/components/sections/EnterSystems';
import { threshold } from '@/content/threshold';

export function ThresholdClosing() {
  return (
    <section className="flex min-h-[80vh] flex-col justify-center border-t border-hairline px-5 md:px-8">
      <MonoLabel className="mb-6 block">{threshold.closing.kicker}</MonoLabel>
      <h2 className="display max-w-[16ch] text-h2 font-medium text-ink">{threshold.closing.title}</h2>
      <div className="mt-10">
        <EnterSystems />
      </div>
    </section>
  );
}
