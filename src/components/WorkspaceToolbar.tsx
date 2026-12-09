import React, { useState } from 'react';
import {
  ArrowUpDown,
  LayoutGrid,
  List,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/cn';

export interface FilterChip {
  key: string;
  label: string;
  value?: string;
}

export interface FilterOptionGroup {
  key: string;
  label: string;
  options: { label: string; value: string }[];
}

export interface SortOption {
  label: string;
  value: string;
}

export interface WorkspaceToolbarProps {
  chips: FilterChip[];
  onRemoveChip: (key: string) => void;
  onResetFilters: () => void;
  filterPopover?: React.ReactNode;
  filterGroups?: FilterOptionGroup[];
  onAddFilter?: (key: string, value: string) => void;
  sortValue?: string;
  sortOptions?: SortOption[];
  onSortChange?: (val: string) => void;
  viewMode?: 'grid' | 'list';
  onViewModeChange?: (mode: 'grid' | 'list') => void;
  totalCount: number;
  countLabel?: string;
  countUnit?: string;
  searchValue: string;
  onSearchChange: (val: string) => void;
  searchPlaceholder?: string;
}

export function WorkspaceToolbar({
  chips,
  onRemoveChip,
  onResetFilters,
  filterPopover,
  filterGroups,
  onAddFilter,
  sortValue,
  sortOptions,
  onSortChange,
  viewMode,
  onViewModeChange,
  totalCount,
  countLabel,
  countUnit,
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Cari…',
}: WorkspaceToolbarProps) {
  const [filterOpen, setFilterOpen] = useState(false);

  const resolvedCountLabel = countLabel ?? countUnit ?? 'konten';
  const hasFilterMenu = Boolean(
    filterPopover || (filterGroups && filterGroups.length > 0 && onAddFilter),
  );
  const hasSort = Boolean(sortOptions && sortOptions.length > 0 && onSortChange);
  const hasViewToggle = Boolean(viewMode && onViewModeChange);

  return (
    <div className="space-y-3 px-4 pt-4 pb-2 sm:px-6">
      {/* Row 1: Search Capsule + Filter Popover + Sort + Grid/List */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative min-w-[220px] flex-1 max-w-md">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              type="search"
              name="search"
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
              aria-label="Cari konten"
              className="h-10 rounded-full border-border bg-[#F4F5FA] pr-4 pl-10 text-xs font-medium text-foreground placeholder:text-muted-foreground focus-visible:border-[#8044FF] focus-visible:ring-2 focus-visible:ring-[#8044FF]/25 dark:bg-muted"
            />
          </div>

          {hasFilterMenu && (
            <Popover open={filterOpen} onOpenChange={setFilterOpen}>
              <PopoverTrigger asChild>
                <button
                  type="button"
                  className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#F4F5FA] px-4 text-xs font-bold text-foreground transition-colors duration-150 hover:bg-border/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:bg-muted"
                >
                  <SlidersHorizontal
                    className="h-3.5 w-3.5"
                    aria-hidden="true"
                  />
                  <span>Filter</span>
                </button>
              </PopoverTrigger>
              <PopoverContent
                align="start"
                className="w-76 overscroll-contain rounded-2xl border border-border bg-popover p-4 shadow-lg"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="font-display text-xs font-extrabold text-foreground">
                    Filter Materi
                  </span>
                  <button
                    type="button"
                    onClick={() => setFilterOpen(false)}
                    aria-label="Tutup filter"
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                {filterPopover}

                {!filterPopover && filterGroups && onAddFilter && (
                  <div className="space-y-3 text-xs">
                    {filterGroups.map((group) => (
                      <div key={group.key} className="space-y-1.5">
                        <p className="font-bold text-foreground">{group.label}</p>
                        <div className="flex flex-wrap gap-1.5">
                          {group.options.map((opt) => {
                            const isSelected = chips.some(
                              (c) =>
                                c.key === group.key && c.value === opt.value,
                            );
                            return (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() => {
                                  onAddFilter(group.key, opt.value);
                                  setFilterOpen(false);
                                }}
                                className={cn(
                                  'rounded-full px-3 py-1.5 text-xs font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                                  isSelected
                                    ? 'bg-[#000000] text-white dark:bg-[#A0FF83] dark:text-[#000000]'
                                    : 'bg-[#F4F5FA] text-foreground hover:bg-border/75 dark:bg-muted',
                                )}
                              >
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </PopoverContent>
            </Popover>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5 sm:justify-end">
          <span className="rounded-full bg-[#F4F5FA] px-3 py-1.5 text-xs font-bold text-foreground tabular-nums dark:bg-muted">
            {totalCount} {resolvedCountLabel}
          </span>

          {hasSort && sortOptions && onSortChange && (
            <Select
              value={sortValue ?? sortOptions[0]?.value}
              onValueChange={onSortChange}
            >
              <SelectTrigger
                size="sm"
                aria-label="Urutkan"
                className="h-9 gap-1.5 rounded-full border border-border bg-card px-3.5 text-xs font-semibold text-foreground hover:bg-[#F4F5FA] focus-visible:ring-2 focus-visible:ring-ring dark:hover:bg-muted"
              >
                <ArrowUpDown
                  className="h-3.5 w-3.5 text-muted-foreground"
                  aria-hidden="true"
                />
                <SelectValue />
              </SelectTrigger>
              <SelectContent position="popper" align="end" className="rounded-xl">
                {sortOptions.map((opt) => (
                  <SelectItem
                    key={opt.value}
                    value={opt.value}
                    className="rounded-lg text-xs"
                  >
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          {hasViewToggle && viewMode && onViewModeChange && (
            <div
              role="group"
              aria-label="Mode tampilan"
              className="flex items-center gap-1 rounded-full bg-[#F4F5FA] p-1 dark:bg-muted"
            >
              <button
                type="button"
                onClick={() => onViewModeChange('grid')}
                aria-label="Tampilan grid"
                aria-pressed={viewMode === 'grid'}
                className={cn(
                  'flex h-7 w-8 items-center justify-center rounded-full transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  viewMode === 'grid'
                    ? 'bg-[#000000] text-white dark:bg-white dark:text-[#000000]'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onViewModeChange('list')}
                aria-label="Tampilan daftar"
                aria-pressed={viewMode === 'list'}
                className={cn(
                  'flex h-7 w-8 items-center justify-center rounded-full transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  viewMode === 'list'
                    ? 'bg-[#000000] text-white dark:bg-white dark:text-[#000000]'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <List className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Row 2: Active Filter Chips */}
      {chips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {chips.map((chip) => (
            <span
              key={chip.key}
              className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[#A0FF83] px-3 text-xs font-bold text-[#000000]"
            >
              <span>{chip.label}</span>
              <button
                type="button"
                onClick={() => onRemoveChip(chip.key)}
                aria-label={`Hapus filter ${chip.label}`}
                className="inline-flex h-5 w-5 items-center justify-center rounded-full hover:bg-[#000000]/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#000000]"
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            </span>
          ))}

          <button
            type="button"
            onClick={onResetFilters}
            className="h-8 rounded-full px-3 text-xs font-bold text-[#6044FF] hover:bg-[#F4F5FA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-[#A0FF83] dark:hover:bg-muted"
          >
            Reset Filter
          </button>
        </div>
      )}
    </div>
  );
}
