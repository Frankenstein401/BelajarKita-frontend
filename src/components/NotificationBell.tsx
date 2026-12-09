import { useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { notificationService } from '@/services/community.service';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { getErrorMessage } from '@/lib/api';
import { formatRelativeTime } from '@/lib/format';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/cn';

export function NotificationBell() {
  const { isAuthenticated } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);

  const { data: unreadData } = useQuery({
    queryKey: ['notifications', 'unread-count'],
    queryFn: () => notificationService.getUnreadCount(),
    enabled: isAuthenticated,
    refetchInterval: 20_000,
  });

  const {
    data: recentData,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['notifications', 'popover'],
    queryFn: () => notificationService.list({ page: 1, limit: 6 }),
    enabled: isAuthenticated && open,
  });

  if (!isAuthenticated) return null;

  const unreadCount = unreadData?.unreadCount ?? 0;

  const handleMarkAll = async () => {
    try {
      await notificationService.markAllRead();
      await queryClient.invalidateQueries({ queryKey: ['notifications'] });
    } catch (err) {
      toast.error('Gagal menandai notifikasi', getErrorMessage(err));
    }
  };

  const handleClickItem = async (
    id: number,
    isRead: boolean,
    targetUrl: string | null,
  ) => {
    if (!isRead) {
      try {
        await notificationService.markRead(id);
        await queryClient.invalidateQueries({ queryKey: ['notifications'] });
      } catch (err) {
        toast.error('Gagal menandai notifikasi', getErrorMessage(err));
      }
    }
    setOpen(false);
    if (targetUrl) {
      navigate(targetUrl);
    } else {
      navigate('/notifications');
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={
            unreadCount > 0
              ? `Notifikasi (${unreadCount} belum dibaca)`
              : 'Notifikasi'
          }
          className="relative flex h-10 w-10 items-center justify-center rounded-full bg-[#F4F5FA] text-foreground transition-colors duration-150 hover:bg-border/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:bg-muted"
        >
          <Bell className="h-4.5 w-4.5" aria-hidden="true" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-[#8044FF] px-1 text-[10px] font-extrabold text-white tabular-nums">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </button>
      </PopoverTrigger>

      <PopoverContent
        align="end"
        sideOffset={8}
        className="w-82 gap-0 overflow-hidden rounded-[22px] border border-border p-0 shadow-xl sm:w-96"
      >
        <div className="flex items-center justify-between border-b border-border bg-[#F4F5FA]/70 px-4 py-3 dark:bg-muted/60">
          <span className="font-display text-sm font-extrabold text-foreground">
            Notifikasi
          </span>
          <button
            type="button"
            onClick={() => void handleMarkAll()}
            className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold text-[#6044FF] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-[#A0FF83]"
          >
            <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Tandai dibaca
          </button>
        </div>

        <div className="max-h-80 divide-y divide-border/70 overflow-y-auto overscroll-contain">
          {isLoading ? (
            <div className="p-5 text-center text-xs text-muted-foreground">
              Memuat notifikasi…
            </div>
          ) : isError ? (
            <div className="space-y-2 p-5 text-center">
              <p className="text-xs text-muted-foreground">
                Gagal memuat notifikasi.
              </p>
              <button
                type="button"
                onClick={() => void refetch()}
                className="rounded-full bg-[#000000] px-3 py-1 text-[11px] font-bold text-white"
              >
                Coba Lagi
              </button>
            </div>
          ) : !recentData?.data.length ? (
            <div className="p-6 text-center text-xs text-muted-foreground">
              Belum ada pemberitahuan baru untukmu.
            </div>
          ) : (
            recentData.data.map((notif) => (
              <button
                key={notif.id}
                type="button"
                onClick={() =>
                  void handleClickItem(notif.id, notif.isRead, notif.targetUrl)
                }
                className={cn(
                  'block w-full px-4 py-3 text-left transition-colors duration-150 hover:bg-[#F4F5FA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring dark:hover:bg-muted',
                  !notif.isRead && 'bg-[#A0FF83]/18 dark:bg-[#8044FF]/15',
                )}
              >
                <span className="flex items-start justify-between gap-2">
                  <span className="line-clamp-1 font-display text-xs font-bold text-foreground">
                    {notif.title}
                  </span>
                  <span className="shrink-0 text-[10px] text-muted-foreground tabular-nums">
                    {formatRelativeTime(notif.createdAt)}
                  </span>
                </span>
                <span className="mt-1 block line-clamp-2 text-[11.5px] leading-relaxed text-muted-foreground">
                  {notif.message}
                </span>
              </button>
            ))
          )}
        </div>

        <div className="border-t border-border bg-[#F4F5FA]/60 px-4 py-2.5 text-center dark:bg-muted/40">
          <Link
            to="/notifications"
            onClick={() => setOpen(false)}
            className="inline-block rounded-full px-3 py-0.5 text-xs font-bold text-[#6044FF] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-[#A0FF83]"
          >
            Lihat semua notifikasi
          </Link>
        </div>
      </PopoverContent>
    </Popover>
  );
}
