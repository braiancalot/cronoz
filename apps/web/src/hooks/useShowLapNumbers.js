import { useSettings } from "@/providers/SettingsProvider.jsx";

export function useShowLapNumbers() {
  return useSettings().showLapNumbers;
}
