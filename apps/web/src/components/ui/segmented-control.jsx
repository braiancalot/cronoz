import { ToggleGroup as ToggleGroupPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";

function SegmentedControl({ value, onValueChange, className, ...props }) {
  return (
    <ToggleGroupPrimitive.Root
      type="single"
      value={value}
      // Radix lets a single group be emptied by re-clicking; a segmented control MUST keep one.
      onValueChange={(next) => next && onValueChange(next)}
      className={cn(
        "inline-flex shrink-0 items-center gap-0.5 rounded-full bg-muted p-0.5",
        className,
      )}
      {...props}
    />
  );
}

function SegmentedControlItem({ className, ...props }) {
  return (
    <ToggleGroupPrimitive.Item
      className={cn(
        "h-7 min-w-8 rounded-full px-2.5 text-sm tabular-nums text-muted-foreground outline-none transition-colors hover:text-foreground data-[state=on]:bg-card data-[state=on]:text-foreground data-[state=on]:shadow-card dark:data-[state=on]:bg-background",
        className,
      )}
      {...props}
    />
  );
}

export { SegmentedControl, SegmentedControlItem };
