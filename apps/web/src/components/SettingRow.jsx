import { Label } from "@/components/ui/label.jsx";
import { cn } from "@/lib/utils.js";
import { Switch } from "@/components/ui/switch.jsx";

export function SettingRow({ id, label, description, children }) {
  return (
    <div
      className={cn(
        "flex justify-between gap-4",
        description ? "items-start" : "items-center",
      )}
    >
      <div className="flex flex-col gap-1">
        <Label htmlFor={id}>{label}</Label>
        {description && (
          <p className="text-xs text-muted-foreground">{description}</p>
        )}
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
