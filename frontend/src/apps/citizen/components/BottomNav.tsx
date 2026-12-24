import { AlertTriangle, HelpCircle, Search } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const NAV_ITEMS = [
  { to: '/', label: 'Report SOS', icon: AlertTriangle, end: true },
  { to: '/track', label: 'Track', icon: Search, end: false },
  { to: '/help', label: 'Help', icon: HelpCircle, end: true },
];

export function BottomNav() {
  return (
    <nav
      aria-label="Citizen navigation"
      className="sticky bottom-0 z-20 border-t border-rk-line bg-rk-surface pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="grid grid-cols-3">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-1 py-2 text-xs font-medium transition-colors min-h-target ${
                  isActive ? 'text-sev-medium' : 'text-rk-muted hover:text-rk-text'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className="h-5 w-5" aria-hidden="true" />
                  <span aria-current={isActive ? 'page' : undefined}>{label}</span>
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
