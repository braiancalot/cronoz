import { Label } from "@/components/ui/label.jsx";
import { Switch } from "@/components/ui/switch.jsx";

export function SettingRow({ id, label, description, children }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="flex flex-col gap-1">
        <Label htmlFor={id}>{label}</Label>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      {children}
    </div>
  );
}

export function SettingSwitch({
  id,
  label,
  description,
  checked,
  onCheckedChange,
}) {
  return (
    <SettingRow id={id} label={label} description={description}>
      <Switch id={id} checked={checked} onCheckedChange={onCheckedChange} />
    </SettingRow>
  );
}
