interface KPICardProps {
  title: string;
  value: string | number;
  subtitle?: string;
}

export function KPICard({ title, value, subtitle }: KPICardProps) {
  return (
    <div className="rounded-lg border border-[#334155] bg-[#1e293b] p-4">
      <p className="text-sm text-[#94a3b8]">{title}</p>
      <p className="mt-1 text-2xl font-semibold text-[#f1f5f9]">{value}</p>
      {subtitle != null && (
        <p className="mt-0.5 text-xs text-[#94a3b8]">{subtitle}</p>
      )}
    </div>
  );
}
