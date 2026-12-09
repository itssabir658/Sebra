import type { Metadata } from 'next';
import { CalibrationPage } from '@/components/sections/CalibrationPage';
import { ModeCalibration } from '@/components/sections/ModeCalibration';
import { calibration } from '@/content/calibration';

export const metadata: Metadata = { title: 'Systems' };

export default function SystemsPage() {
  return (
    <CalibrationPage {...calibration.systems}>
      <ModeCalibration />
    </CalibrationPage>
  );
}
