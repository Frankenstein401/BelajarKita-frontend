import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface WorkspaceTabItem {
  id: string;
  label: string;
  icon?: ReactNode;
  badge?: string;
  /**
   * @deprecated Counter pills on tabs are removed per Design System R2.
   * Retained solely as an optional ignored field for caller compilation compatibility.
   */
  count?: number;
}

export interface WorkspaceTabsProps {
  tabs: WorkspaceTabItem[];
  activeTab: string;
  onChange: (id: string) => void;
}

export function WorkspaceTabs({
  tabs,
  activeTab,
  onChange,
}: WorkspaceTabsProps) {
  return (
    <div className="border-b border-border/80 bg-background px-4 py-3 sm:px-6">
      <div
        role="tablist"
        aria-label="Navigasi tab workspace"
        className="no-scrollbar flex items-center gap-2 overflow-x-auto"
      >
        {tabs.map((tab) => {
          const isActive = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onChange(tab.id)}
              className={cn(
                'inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-full px-4 text-[13px] whitespace-nowrap cursor-pointer transition-colors duration-150 ease-[var(--ease-ui)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                isActive
                  ? 'bg-[#000000] font-bold text-white dark:bg-white dark:text-[#000000]'
                  : 'bg-[#F4F5FA] font-semibold text-foreground hover:bg-border/70 dark:bg-muted',
              )}
            >
              {tab.icon && (
                <span aria-hidden="true" className="inline-flex shrink-0">
                  {tab.icon}
                </span>
              )}
              <span>{tab.label}</span>
              {tab.badge && (
                <span
                  className={cn(
                    'rounded-full px-2 py-0.5 text-[11px] font-bold',
                    isActive
                      ? 'bg-[#A0FF83] text-[#000000]'
                      : 'bg-card text-muted-foreground',
                  )}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
