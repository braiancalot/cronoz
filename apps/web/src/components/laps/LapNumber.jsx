export function lapNumberWidth(highestNumber) {
  return `${String(highestNumber).length}ch`;
}

export function LapNumber({ number, width }) {
  return (
    <span
      data-lap-number
      className="relative shrink-0 text-right text-xs tabular-nums text-muted-foreground/60"
      style={{ width }}
    >
      <span className="sr-only">Volta </span>
      {number}
    </span>
  );
}
