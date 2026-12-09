import { ThresholdHero } from '@/components/sections/ThresholdHero';
import { CompressionSchematic } from '@/components/sections/CompressionSchematic';
import { ThresholdClosing } from '@/components/sections/ThresholdClosing';

export default function ThresholdPage() {
  return (
    <>
      <ThresholdHero />
      <CompressionSchematic />
      <ThresholdClosing />
    </>
  );
}
