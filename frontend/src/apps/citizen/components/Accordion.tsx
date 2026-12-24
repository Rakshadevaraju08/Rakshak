import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { HelpSection } from '../content/help';

export interface AccordionProps {
  sections: HelpSection[];
}

export function Accordion({ sections }: AccordionProps) {
  const [openId, setOpenId] = useState<string | null>(sections[0]?.id ?? null);

  return (
    <div className="flex flex-col gap-2">
      {sections.map((section) => {
        const isOpen = openId === section.id;
        const panelId = `help-panel-${section.id}`;

        return (
          <div
            key={section.id}
            className="rounded-panel border border-rk-line bg-rk-surface"
          >
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => setOpenId(isOpen ? null : section.id)}
              className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left text-sm font-semibold text-rk-text min-h-target"
            >
              <span>{section.title}</span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 transition-transform ${
                  isOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>
            {isOpen && (
              <div
                id={panelId}
                className="flex flex-col gap-2 border-t border-rk-line px-4 py-3 text-sm text-rk-muted"
              >
                {section.paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
