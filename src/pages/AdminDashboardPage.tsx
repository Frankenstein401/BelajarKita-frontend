import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AppShell } from '@/components/AppShell';
import { WorkspaceTabs } from '@/components/WorkspaceTabs';
import { HighlighterScribble } from '@/components/NotebookDoodles';
import { AdminCoursesPanel } from '@/pages/admin/AdminCoursesPanel';
import { AdminTryoutsPanel } from '@/pages/admin/AdminTryoutsPanel';
import {
  AdminCoinPackagesPanel,
  AdminMembershipsPanel,
  AdminUsersPanel,
} from '@/pages/admin/AdminCatalogUsersPanel';

type AdminTab = 'courses' | 'tryouts' | 'coins' | 'memberships' | 'users';

const VALID_TABS: readonly AdminTab[] = [
  'courses',
  'tryouts',
  'coins',
  'memberships',
  'users',
];

function isValidAdminTab(value: string | null): value is AdminTab {
  return value !== null && (VALID_TABS as readonly string[]).includes(value);
}

export function AdminDashboardPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawTab = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState<AdminTab>(
    isValidAdminTab(rawTab) ? rawTab : 'courses',
  );

  useEffect(() => {
    const t = searchParams.get('tab');
    if (isValidAdminTab(t)) {
      setActiveTab(t);
    }
  }, [searchParams]);

  const handleChangeTab = (id: string) => {
    if (!isValidAdminTab(id)) return;
    setActiveTab(id);
    setSearchParams({ tab: id }, { replace: true });
  };

  return (
    <AppShell title="Studio Kurikulum Mentor">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 pt-5 pb-2">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[24px] bg-[#F4F5FA] dark:bg-[#161822] px-5 py-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="font-display text-[20px] font-extrabold text-foreground">
                Studio Kurikulum &amp; Evaluasi
              </h2>
              <HighlighterScribble className="h-4 w-20" />
            </div>
            <p className="mt-0.5 text-[12.5px] text-muted-foreground">
              Kelola modul SMA/UTBK-SNBT, bank soal CBT, paket koin, dan akun pelajar dari satu meja kerja mentor.
            </p>
          </div>
          <span className="rounded-full bg-[#A0FF83] px-3.5 py-1 text-[11px] font-extrabold text-[#000000]">
            Akses Mentor
          </span>
        </div>
      </div>

      <WorkspaceTabs
        tabs={[
          { id: 'courses', label: 'Kursus & Materi' },
          { id: 'tryouts', label: 'Tryout & Bank Soal' },
          { id: 'coins', label: 'Paket Koin' },
          { id: 'memberships', label: 'Paket Belajar' },
          { id: 'users', label: 'Pelajar & Reputasi' },
        ]}
        activeTab={activeTab}
        onChange={handleChangeTab}
      />

      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-6 animate-fade-up">
        {activeTab === 'courses' && <AdminCoursesPanel />}
        {activeTab === 'tryouts' && <AdminTryoutsPanel />}
        {activeTab === 'coins' && <AdminCoinPackagesPanel />}
        {activeTab === 'memberships' && <AdminMembershipsPanel />}
        {activeTab === 'users' && <AdminUsersPanel />}
      </div>
    </AppShell>
  );
}
