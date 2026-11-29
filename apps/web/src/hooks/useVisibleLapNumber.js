import { useSettings } from "@/providers/SettingsProvider.jsx";

export function useVisibleLapNumber() {
  const { showLapNumbers, lapNumbersStartAtZero } = useSettings();
  if (!showLapNumbers) return null;
  return (number) => (lapNumbersStartAtZero ? number - 1 : number);
}
