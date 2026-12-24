import {
  CloudRain,
  Flame,
  HeartPulse,
  HelpCircle,
  Mountain,
  Wind,
} from 'lucide-react';
import type { ComponentType } from 'react';
import type { EmergencyCategory } from '../types';

const CATEGORIES: Array<{
  id: EmergencyCategory;
  label: string;
  icon: ComponentType<{ className?: string }>;
}> = [
  { id: 'flood', label: 'Flood', icon: CloudRain },
  { id: 'fire', label: 'Fire', icon: Flame },
  { id: 'medical', label: 'Medical', icon: HeartPulse },
  { id: 'landslide', label: 'Landslide', icon: Mountain },
  { id: 'cyclone', label: 'Cyclone', icon: Wind },
  { id: 'other', label: 'Other', icon: HelpCircle },
];

export interface CategorySelectorProps {
  value: EmergencyCategory | '';
  // eslint-disable-next-line no-unused-vars
  onChange: (_category: EmergencyCategory) => void;
  error?: string;
}

export function CategorySelector({ value, onChange, error }: CategorySelectorProps) {
  const errorId = 'sos-category-error';

  return (
    <fieldset
      aria-describedby={error ? errorId : undefined}
      className="flex flex-col gap-2"
    >
      <legend className="text-sm font-medium text-rk-text">
        Emergency category
      </legend>
      <div className="grid grid-cols-2 gap-2">
        {CATEGORIES.map(({ id, label, icon: Icon }) => {
          const selected = value === id;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(id)}
              className={`flex min-h-[64px] items-center gap-3 rounded-panel border px-3 py-2 text-left text-sm font-medium transition-colors ${
                selected
                  ? 'border-rk-accent bg-rk-accent/15 text-rk-text'
                  : 'border-rk-line bg-rk-surface text-rk-muted hover:bg-rk-raised hover:text-rk-text'
              }`}
            >
              <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>
      {error && (
        <p id={errorId} role="alert" className="text-xs text-sev-critical">
          {error}
        </p>
      )}
    </fieldset>
  );
}
