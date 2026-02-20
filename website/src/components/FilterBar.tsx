'use client';

type Filter = 'All' | 'HRT' | 'TRT' | 'Provider';

interface FilterBarProps {
  value: Filter;
  onChange: (value: Filter) => void;
}

const options: Filter[] = ['All', 'HRT', 'TRT', 'Provider'];

export function FilterBar({ value, onChange }: FilterBarProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => (
        <button
          key={opt}
          type="button"
          onClick={() => onChange(opt)}
          className={`rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
            value === opt
              ? 'border-[#3b82f6] bg-[#3b82f6]/20 text-[#3b82f6]'
              : 'border-[#334155] bg-[#1e293b] text-[#94a3b8] hover:border-[#475569] hover:text-[#f1f5f9]'
          }`}
        >
          {opt}
        </button>
      ))}
    </div>
  );
}
