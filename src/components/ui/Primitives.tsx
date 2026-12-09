import React from 'react';
import { XCircle } from 'lucide-react';
import { cn } from '@/lib/cn';
import { Button as ShadcnButton } from '@/components/ui/button';
import { Switch as ShadcnSwitch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?:
    | 'primary'
    | 'secondary'
    | 'ghost'
    | 'danger'
    | 'outline'
    | 'default'
    | 'destructive'
    | 'link';
  size?: 'sm' | 'md' | 'default' | 'lg' | 'icon';
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    { variant = 'primary', size = 'md', className, children, ...props },
    ref,
  ) {
    const mappedVariant =
      variant === 'primary'
        ? 'default'
        : variant === 'danger'
          ? 'destructive'
          : variant;
    const mappedSize = size === 'md' ? 'default' : size;

    return (
      <ShadcnButton
        ref={ref}
        variant={mappedVariant}
        size={mappedSize}
        className={cn(
          'rounded-xl cursor-pointer font-semibold transition-[transform,color,background-color,border-color,box-shadow] duration-150 ease-[var(--ease-ui)] active:scale-[0.98]',
          variant === 'danger' &&
            'bg-destructive text-destructive-foreground hover:bg-destructive/90 dark:bg-destructive dark:text-destructive-foreground dark:hover:bg-destructive/90',
          size === 'sm' && 'h-9 px-3.5 text-xs',
          (size === 'md' || size === 'default') && 'h-10 px-4 text-[13px]',
          size === 'icon' && 'h-9 w-9 p-0',
          className,
        )}
        {...props}
      >
        {children}
      </ShadcnButton>
    );
  },
);

export function Badge({
  children,
  variant = 'neutral',
  className,
}: {
  children: React.ReactNode;
  variant?: 'neutral' | 'primary' | 'success' | 'warning' | 'sky' | 'danger';
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-[11.5px] font-bold leading-tight',
        variant === 'neutral' &&
          'bg-[#F4F5FA] text-[#000000] dark:bg-[#1D202B] dark:text-[#F8FAFC]',
        variant === 'primary' && 'bg-[#8044FF] text-white',
        variant === 'success' && 'bg-[#A0FF83] text-[#000000]',
        variant === 'warning' && 'bg-[#ED9AFF] text-[#000000]',
        variant === 'sky' && 'bg-[#E9D5FF] text-[#000000]',
        variant === 'danger' &&
          'bg-[#EF4444]/15 text-[#B91C1C] dark:bg-[#EF4444]/22 dark:text-[#FCA5A5]',
        className,
      )}
    >
      {children}
    </span>
  );
}

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(function Input({ className, ...props }, ref) {
  return (
    <input
      ref={ref}
      className={cn(
        'h-10 w-full rounded-xl border border-input bg-card px-3.5 text-sm text-foreground placeholder:text-muted-foreground transition-[border-color,box-shadow] duration-150 ease-[var(--ease-ui)] focus-visible:border-[#8044FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8044FF]/25 disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      {...props}
    />
  );
});

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(function Textarea({ className, ...props }, ref) {
  return (
    <textarea
      ref={ref}
      className={cn(
        'w-full rounded-xl border border-input bg-card px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground transition-[border-color,box-shadow] duration-150 ease-[var(--ease-ui)] focus-visible:border-[#8044FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8044FF]/25 disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      {...props}
    />
  );
});

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(function Select({ className, children, ...props }, ref) {
  return (
    <select
      ref={ref}
      className={cn(
        'h-10 rounded-xl border border-input bg-card px-3.5 text-sm text-foreground transition-[border-color,box-shadow] duration-150 ease-[var(--ease-ui)] focus-visible:border-[#8044FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8044FF]/25 disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );
});

export function Switch({
  checked,
  onCheckedChange,
  disabled,
  label,
  id,
  className,
}: {
  checked: boolean;
  onCheckedChange: (next: boolean) => void;
  disabled?: boolean;
  label?: string;
  id?: string;
  className?: string;
}) {
  return (
    <ShadcnSwitch
      id={id}
      checked={checked}
      onCheckedChange={onCheckedChange}
      disabled={disabled}
      aria-label={label}
      className={cn(
        'cursor-pointer data-[state=checked]:border-[#8044FF] data-[state=checked]:bg-[#8044FF]',
        className,
      )}
    />
  );
}

const MODAL_WIDTH_MAP: Record<string, string> = {
  'max-w-xs': 'sm:max-w-xs',
  'max-w-sm': 'sm:max-w-sm',
  'max-w-md': 'sm:max-w-md',
  'max-w-lg': 'sm:max-w-lg',
  'max-w-xl': 'sm:max-w-xl',
  'max-w-2xl': 'sm:max-w-2xl',
  'max-w-3xl': 'sm:max-w-3xl',
  'max-w-4xl': 'sm:max-w-4xl',
  'max-w-5xl': 'sm:max-w-5xl',
};

function normalizeModalWidth(maxWidthClass: string): string {
  return maxWidthClass
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map(
      (token) =>
        MODAL_WIDTH_MAP[token] ??
        (token.startsWith('max-w-') ? `sm:${token}` : token),
    )
    .join(' ');
}

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  maxWidthClass = 'max-w-lg',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  maxWidthClass?: string;
}) {
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
    >
      <DialogContent
        {...(description ? {} : { 'aria-describedby': undefined })}
        className={cn(
          'flex max-h-[90vh] w-full flex-col gap-0 overflow-hidden rounded-[24px] border border-border bg-card p-0 text-card-foreground shadow-xl',
          normalizeModalWidth(maxWidthClass),
        )}
      >
        <DialogHeader className="border-b border-border bg-[#F4F5FA]/70 px-5 py-4 pr-12 text-left dark:bg-muted/60">
          <DialogTitle className="font-display text-base font-extrabold text-foreground">
            {title}
          </DialogTitle>
          {description && (
            <DialogDescription className="mt-0.5 text-xs text-muted-foreground">
              {description}
            </DialogDescription>
          )}
        </DialogHeader>
        <div className="overflow-y-auto overscroll-contain px-5 py-4">
          {children}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function EmptyState({
  icon,
  title = 'Konten tidak ditemukan',
  description,
  action,
  actionLabel,
  onAction,
  className,
}: {
  icon?: React.ReactNode;
  title?: string;
  description?: string;
  action?: React.ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-[24px] border border-dashed border-border bg-[#F4F5FA]/75 px-6 py-12 text-center dark:bg-[#171922]',
        className,
      )}
    >
      {icon && (
        <div
          aria-hidden="true"
          className="mb-3.5 flex h-12 w-12 items-center justify-center rounded-full bg-[#000000] text-[#A0FF83]"
        >
          {icon}
        </div>
      )}
      <h4 className="font-display text-[15px] font-extrabold text-foreground">
        {title}
      </h4>
      {description && (
        <p className="mt-1.5 max-w-md text-xs leading-relaxed text-muted-foreground">
          {description}
        </p>
      )}
      {action ? (
        <div className="mt-4">{action}</div>
      ) : actionLabel && onAction ? (
        <div className="mt-4">
          <Button variant="primary" size="sm" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      ) : null}
    </div>
  );
}

export function SkeletonCard({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'rounded-[22px] border border-border bg-card p-4',
        className,
      )}
    >
      <div className="h-[116px] w-full rounded-2xl bg-[#F4F5FA] dark:bg-muted" />
      <div className="mt-3.5 h-4 w-4/5 rounded-lg bg-[#F4F5FA] dark:bg-muted" />
      <div className="mt-2 h-4 w-2/3 rounded-lg bg-[#F4F5FA] dark:bg-muted" />
      <div className="mt-3.5 flex gap-3">
        <div className="h-8 w-20 rounded-full bg-[#F4F5FA] dark:bg-muted" />
        <div className="h-8 w-20 rounded-full bg-[#F4F5FA] dark:bg-muted" />
      </div>
    </div>
  );
}

export interface QueryErrorStateProps {
  title?: string;
  description?: string;
  onRetry: () => void;
  onLoadPreview?: () => void;
  isRetrying?: boolean;
  className?: string;
}

export function QueryErrorState({
  title = 'Gagal memuat data',
  description = 'Tidak dapat terhubung ke server BelajarKita. Periksa koneksi Anda lalu coba lagi.',
  onRetry,
  onLoadPreview,
  isRetrying = false,
  className,
}: QueryErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center justify-center rounded-[24px] border border-border bg-[#F4F5FA]/75 px-6 py-12 text-center dark:bg-[#171922]',
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="mb-3.5 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/15 text-destructive"
      >
        <XCircle className="h-5 w-5" />
      </div>
      <h4 className="font-display text-[15px] font-extrabold text-foreground">
        {title}
      </h4>
      {description && (
        <p className="mt-1.5 max-w-md text-xs leading-relaxed text-muted-foreground">
          {description}
        </p>
      )}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
        <Button
          variant="primary"
          size="sm"
          onClick={onRetry}
          disabled={isRetrying}
        >
          {isRetrying ? 'Memuat…' : 'Coba Lagi'}
        </Button>
        {onLoadPreview && (
          <Button variant="outline" size="sm" onClick={onLoadPreview}>
            Muat Data Pratinjau
          </Button>
        )}
      </div>
    </div>
  );
}
