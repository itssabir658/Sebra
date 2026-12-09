import { CalibrationPage } from '@/components/sections/CalibrationPage';
import { calibration } from '@/content/calibration';

export default function ThresholdPage() {
  return <CalibrationPage {...calibration.threshold} />;
}
