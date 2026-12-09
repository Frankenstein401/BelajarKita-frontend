import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, CheckCheck } from 'lucide-react';
import { notificationService } from '@/services/community.service';
import { useToast } from '@/contexts/ToastContext';
import { getErrorMessage } from '@/lib/api';
import { formatRelativeTime } from '@/lib/format';
import type { NotificationType } from '@/types/api';
import { AppShell } from '@/components/AppShell';
import { WorkspaceTabs } from '@/components/WorkspaceTabs';
import {
  Button,
  EmptyState,
  QueryErrorState,
} from '@/components/ui/Primitives';
import { cn } from '@/lib/cn';

const NOTIF_LABELS: Record<NotificationType, string> = {
  SYSTEM: 'Sistem',
  ANNOUNCEMENT: 'Pengumuman',
  COURSE: 'Materi',
  TRYOUT: 'Tryout',
  TRANSACTION: 'Dompet Koin',
  DISCUSSION: 'Forum Q&A',
};

export function NotificationsPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const queryClient = useQueryClient();
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [page, setPage] = useState(1);

  const { data, isLoading, isError, isFetching, refetch } = useQuery({
    queryKey: ['notifications', 'page', unreadOnly, page],
    queryFn: () =>
      notificationService.list({
        page,
        limit: 20,
        ...(unreadOnly ? { unreadOnly: true } : {}),
      }),
  });

  const handleMarkAll = async () => {
    try {
      await notificationService.markAllRead();
      await queryClient.invalidateQueries({ queryKey: ['notifications'] });
    } catch (err) {
      toast.error('Gagal menandai notifikasi', getErrorMessage(err));
    }
  };

  const handleOpen = async (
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
    if (targetUrl) navigate(targetUrl);
  };

  return (
    <AppShell
      title="Pusat Notifikasi"
      headerRight={
        <Button
          variant="outline"
          size="sm"
          onClick={() => void handleMarkAll()}
          className="rounded-full px-4 font-bold"
        >
          <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
          Tandai Semua Dibaca
        </Button>
      }
    >
      <WorkspaceTabs
        tabs={[
          { id: 'all', label: 'Semua Notifikasi' },
          { id: 'unread', label: 'Belum Dibaca' },
        ]}
        activeTab={unreadOnly ? 'unread' : 'all'}
        onChange={(id) => {
          setUnreadOnly(id === 'unread');
          setPage(1);
        }}
      />

      <div className="mx-auto max-w-4xl px-4 sm:px-6 py-5 space-y-4">
        {isLoading ? (
          <div aria-label="Memuat notifikasi…" className="space-y-2.5">
            {[0, 1, 2, 3].map((idx) => (
              <div
                key={idx}
                aria-hidden="true"
                className="rounded-[22px] border border-border bg-card p-4 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div className="h-5 w-24 rounded-full bg-muted" />
                  <div className="h-4 w-16 rounded-full bg-muted" />
                </div>
                <div className="h-4 w-2/3 rounded bg-muted" />
                <div className="h-3 w-5/6 rounded bg-muted" />
              </div>
            ))}
          </div>
        ) : isError ? (
          <QueryErrorState
            onRetry={() => void refetch()}
            isRetrying={isFetching}
          />
        ) : !data?.data.length ? (
          <EmptyState
            icon={<Bell className="h-5 w-5" />}
            title="Belum ada notifikasi"
            description="Kabar balasan diskusi, pencairan bounty koin, jadwal tryout, dan bab baru akan muncul di sini."
            actionLabel={unreadOnly ? 'Lihat Semua Notifikasi' : undefined}
            onAction={
              unreadOnly
                ? () => {
                    setUnreadOnly(false);
                    setPage(1);
                  }
                : undefined
            }
          />
        ) : (
          <>
            <div className="space-y-2.5 animate-fade-up">
              {data.data.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    void handleOpen(item.id, item.isRead, item.targetUrl)
                  }
                  className={cn(
                    'flex w-full items-start justify-between gap-4 rounded-[22px] p-4 sm:p-5 text-left transition-colors duration-150 ease-[var(--ease-ui)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer',
                    !item.isRead
                      ? 'border-2 border-[#000000]/20 dark:border-[#A0FF83]/55 bg-[#A0FF83]/18 dark:bg-[#A0FF83]/10 hover:bg-[#A0FF83]/28'
                      : 'border border-[#000000]/10 dark:border-border bg-card hover:bg-[#F4F5FA] dark:hover:bg-[#191C26]',
                  )}
                >
                  <span className="block min-w-0 space-y-1.5">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[#8044FF] px-3 py-0.5 text-[10px] font-extrabold text-white">
                        {NOTIF_LABELS[item.notificationType] ??
                          item.notificationType}
                      </span>
                      {!item.isRead && (
                        <span className="rounded-full bg-[#A0FF83] px-2.5 py-0.5 text-[10px] font-extrabold text-[#000000]">
                          Baru
                        </span>
                      )}
                    </span>
                    <span className="block font-display text-[14px] font-extrabold text-foreground">
                      {item.title}
                    </span>
                    <span className="block text-[12.5px] leading-relaxed text-muted-foreground">
                      {item.message}
                    </span>
                  </span>
                  <span className="shrink-0 rounded-full bg-[#F4F5FA] dark:bg-[#232736] px-2.5 py-1 text-[11px] font-semibold text-muted-foreground tabular-nums">
                    {formatRelativeTime(item.createdAt)}
                  </span>
                </button>
              ))}
            </div>

            {data.totalPages > 1 && (
              <div className="flex items-center justify-center gap-2.5 pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="rounded-full px-4 font-bold"
                >
                  Sebelumnya
                </Button>
                <span className="rounded-full bg-[#F4F5FA] dark:bg-[#1D202B] px-3.5 py-1 text-[12px] font-bold text-foreground tabular-nums">
                  Hal. {data.page} / {data.totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= data.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="rounded-full px-4 font-bold"
                >
                  Berikutnya
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </AppShell>
  );
}
