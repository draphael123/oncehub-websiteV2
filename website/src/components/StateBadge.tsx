export function DaysOutPill({ daysOut }: { daysOut: number }) {
  const isGreen = daysOut === 0;
  const isYellow = daysOut >= 1 && daysOut <= 2;
  const bg = isGreen
    ? 'bg-[#22c55e]/20 text-[#22c55e]'
    : isYellow
      ? 'bg-[#eab308]/20 text-[#eab308]'
      : 'bg-[#ef4444]/20 text-[#ef4444]';
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${bg}`}
    >
      {daysOut} {daysOut === 1 ? 'day' : 'days'}
    </span>
  );
}

export function ChangeBadge({ change }: { change: string }) {
  const lower = change.toLowerCase();
  const isWorsened = lower.includes('worsened');
  const isImproved = lower.includes('improved');
  const bg = isWorsened
    ? 'bg-[#ef4444]/20 text-[#ef4444]'
    : isImproved
      ? 'bg-[#22c55e]/20 text-[#22c55e]'
      : 'bg-[#64748b]/30 text-[#94a3b8]';
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${bg}`}
    >
      {change}
    </span>
  );
}
