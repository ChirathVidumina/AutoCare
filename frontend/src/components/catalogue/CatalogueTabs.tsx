export interface CatalogueTab<T extends string> {
  value: T;
  label: string;
  count: number;
}

export interface CatalogueTabsProps<T extends string> {
  tabs: CatalogueTab<T>[];
  value: T;
  onChange: (value: T) => void;
}

/** Underlined tabs with counts, same look as the Billing page. */
export default function CatalogueTabs<T extends string>({
  tabs,
  value,
  onChange,
}: CatalogueTabsProps<T>) {
  return (
    <div className="mt-8 flex flex-wrap gap-6 border-b border-slate-200">
      {tabs.map((tab) => {
        const active = tab.value === value;
        return (
          <button
            key={tab.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(tab.value)}
            className={`-mb-px border-b-2 px-1 pb-3 text-sm font-medium transition-colors ${
              active
                ? "border-[#1e3a8a] text-[#1e3a8a]"
                : "border-transparent text-[#566174] hover:text-[#111827]"
            }`}
          >
            {tab.label} ({tab.count})
          </button>
        );
      })}
    </div>
  );
}
