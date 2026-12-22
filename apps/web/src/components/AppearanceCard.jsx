import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card.jsx";
import { Label } from "@/components/ui/label.jsx";
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/ui/segmented-control.jsx";
import { useTheme } from "@/providers/ThemeProvider.jsx";

const THEME_OPTIONS = [
  { value: "system", label: "Automático" },
  { value: "light", label: "Claro" },
  { value: "dark", label: "Escuro" },
];

export function AppearanceCard() {
  const { preference, setPreference } = useTheme();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Aparência</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <Label htmlFor="theme">Tema</Label>
        <SegmentedControl
          id="theme"
          aria-label="Tema"
          value={preference}
          onValueChange={setPreference}
          className="flex w-full"
        >
          {THEME_OPTIONS.map(({ value, label }) => (
            <SegmentedControlItem key={value} value={value} className="flex-1">
              {label}
            </SegmentedControlItem>
          ))}
        </SegmentedControl>
      </CardContent>
    </Card>
  );
}
