import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Award, GraduationCap, School } from 'lucide-react';
import { userService } from '@/services/user.service';
import { formatDateTime, getAvatarUrl } from '@/lib/format';
import { MOCK_PUBLIC_PROFILES } from '@/lib/mockFallback';
import { AppShell } from '@/components/AppShell';
import { NotebookFlowerDoodle } from '@/components/NotebookDoodles';
import { EmptyState, QueryErrorState } from '@/components/ui/Primitives';

export function PublicProfilePage() {
  const { uuid } = useParams<{ uuid: string }>();
  const [useSampleData, setUseSampleData] = useState(false);

  useEffect(() => {
    setUseSampleData(false);
  }, [uuid]);

  const { data, isLoading, isError, isFetching, refetch } = useQuery({
    queryKey: ['public-profile', uuid],
    queryFn: () => userService.getPublicProfile(uuid!),
    enabled: Boolean(uuid),
  });

  const sampleProfile = useSampleData
    ? (MOCK_PUBLIC_PROFILES[uuid ?? ''] ?? Object.values(MOCK_PUBLIC_PROFILES)[0])
    : undefined;
  const profileData = data ?? sampleProfile;

  return (
    <AppShell title="Profil Pelajar">
      <div className="mx-auto max-w-2xl px-4 sm:px-6 py-6 space-y-5">
        <Link
          to="/community"
          className="inline-flex min-h-[38px] items-center gap-2 rounded-full bg-[#F4F5FA] dark:bg-[#1D202B] px-4 py-1.5 text-[12px] font-bold text-foreground hover:bg-[#000000] hover:text-white dark:hover:bg-[#A0FF83] dark:hover:text-[#000000] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Kembali ke Komunitas
        </Link>

        {isLoading ? (
          <div
            aria-label="Memuat profil pelajar…"
            className="overflow-hidden rounded-[28px] border border-border bg-card p-6 space-y-5"
          >
            <div className="flex flex-wrap items-center gap-4">
              <div className="h-20 w-20 shrink-0 rounded-full bg-muted" />
              <div className="min-w-[200px] flex-1 space-y-2">
                <div className="h-6 w-48 rounded-lg bg-muted" />
                <div className="h-4 w-56 rounded-lg bg-muted" />
                <div className="h-7 w-32 rounded-full bg-muted" />
              </div>
            </div>
            <div className="h-14 w-full rounded-2xl bg-muted" />
          </div>
        ) : isError && !profileData ? (
          <QueryErrorState
            onRetry={() => {
              setUseSampleData(false);
              void refetch();
            }}
            onLoadPreview={() => setUseSampleData(true)}
            isRetrying={isFetching}
          />
        ) : !profileData ? (
          <EmptyState
            title="Profil pelajar tidak ditemukan"
            description="Akun pelajar yang kamu cari tidak tersedia."
          />
        ) : (
          <article className="animate-fade-up overflow-hidden rounded-[28px] border-2 border-[#000000]/12 dark:border-border bg-card shadow-[0_12px_32px_rgba(0,0,0,0.05)]">
            {/* Ronas IT Electric Violet Top Banner */}
            <div className="relative h-24 bg-[#8044FF] px-6">
              <NotebookFlowerDoodle className="pointer-events-none absolute -top-3 right-5 h-20 w-20 opacity-90" />
            </div>

            <div className="px-6 pb-6">
              <div className="-mt-11 flex flex-wrap items-end justify-between gap-4">
                <img
                  src={getAvatarUrl(
                    profileData.profile?.avatarUrl,
                    profileData.profile?.fullName || profileData.username,
                  )}
                  alt={profileData.username}
                  width={88}
                  height={88}
                  className="h-22 w-22 rounded-full border-4 border-card bg-[#E9D5FF] object-cover"
                />

                <div className="inline-flex items-center gap-1.5 rounded-full bg-[#A0FF83] px-3.5 py-1.5 text-[12px] font-extrabold text-[#000000] tabular-nums">
                  <Award className="h-4 w-4" aria-hidden="true" />
                  {profileData.profile?.reputationPoints ?? 0} Poin Reputasi
                </div>
              </div>

              <div className="mt-3.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-display text-[22px] font-extrabold text-foreground">
                    {profileData.profile?.fullName || profileData.username}
                  </h1>
                  <span className="rounded-full bg-[#ED9AFF] px-3 py-0.5 text-[11px] font-extrabold text-[#000000]">
                    {profileData.role === 'ADMIN' ? 'Mentor' : 'Pelajar'}
                  </span>
                </div>
                <p className="mt-0.5 text-[12.5px] font-medium text-muted-foreground tabular-nums">
                  @{profileData.username} · Bergabung {formatDateTime(profileData.createdAt)}
                </p>
              </div>

              {profileData.profile?.bio && (
                <div className="mt-4 rounded-2xl bg-[#F4F5FA] dark:bg-[#181B26] p-4 text-[13.5px] leading-relaxed text-foreground/90">
                  {profileData.profile.bio}
                </div>
              )}

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-[12.5px]">
                <div className="flex items-center gap-2.5 rounded-2xl border border-[#000000]/8 dark:border-border bg-[#F4F5FA] dark:bg-[#181B26] px-4 py-3">
                  <GraduationCap
                    className="h-4 w-4 shrink-0 text-[#8044FF] dark:text-[#A0FF83]"
                    aria-hidden="true"
                  />
                  <span className="font-bold text-foreground">
                    Kelas: {profileData.profile?.gradeLevel || '-'}
                  </span>
                </div>
                <div className="flex items-center gap-2.5 rounded-2xl border border-[#000000]/8 dark:border-border bg-[#F4F5FA] dark:bg-[#181B26] px-4 py-3">
                  <School
                    className="h-4 w-4 shrink-0 text-[#8044FF] dark:text-[#ED9AFF]"
                    aria-hidden="true"
                  />
                  <span className="truncate font-bold text-foreground">
                    {profileData.profile?.schoolName || '-'}
                  </span>
                </div>
              </div>
            </div>
          </article>
        )}
      </div>
    </AppShell>
  );
}
