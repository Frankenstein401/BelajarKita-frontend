import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, Edit3, Award, Coins, Crown, Users } from 'lucide-react';
import {
  coinPackageService,
  membershipService,
} from '@/services/wallet.service';
import { userService } from '@/services/user.service';
import { useToast } from '@/contexts/ToastContext';
import { getErrorMessage } from '@/lib/api';
import { formatCoinBalance, formatIdr } from '@/lib/format';
import type {
  CoinPackage,
  MembershipPlan,
  MembershipPlanType,
  UserAccount,
} from '@/types/api';
import {
  Badge,
  Button,
  EmptyState,
  Input,
  Modal,
  QueryErrorState,
  Select,
  Switch,
} from '@/components/ui/Primitives';

const ICON_BTN_CLS =
  'inline-flex items-center justify-center rounded-lg p-1.5 text-[var(--text-muted)] transition-[color,background-color] duration-150 ease-[var(--ease-ui)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer disabled:opacity-40 disabled:pointer-events-none';

const DANGER_ICON_BTN_CLS =
  'inline-flex items-center justify-center rounded-lg p-1.5 text-[var(--text-muted)] transition-[color,background-color] duration-150 ease-[var(--ease-ui)] hover:bg-destructive/10 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer disabled:opacity-40 disabled:pointer-events-none';

function TableSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div
      className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-2.5"
      aria-busy="true"
      aria-label="Memuat data tabel"
    >
      <div className="h-8 rounded-lg bg-muted" />
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-11 rounded-lg bg-muted/70" />
      ))}
    </div>
  );
}

export function AdminCoinPackagesPanel() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CoinPackage | null>(null);
  const [name, setName] = useState('');
  const [coinAmount, setCoinAmount] = useState('100');
  const [priceIdr, setPriceIdr] = useState('15000');
  const [isActive, setIsActive] = useState(true);

  const { data, isLoading, isError, refetch, isFetching } = useQuery({
    queryKey: ['admin', 'coin-packages', page],
    queryFn: () => coinPackageService.adminList({ page, limit: 20 }),
  });

  const items = data?.items ?? [];
  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.limit)) : 1;

  const openModal = (pkg?: CoinPackage) => {
    if (pkg) {
      setEditing(pkg);
      setName(pkg.packageName);
      setCoinAmount(String(pkg.coinAmount));
      setPriceIdr(String(pkg.priceIdr));
      setIsActive(pkg.isActive);
    } else {
      setEditing(null);
      setName('');
      setCoinAmount('100');
      setPriceIdr('15000');
      setIsActive(true);
    }
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const payload = {
      packageName: name.trim(),
      coinAmount: Math.max(1, Math.trunc(Number(coinAmount) || 1)),
      priceIdr: Math.max(0, Math.trunc(Number(priceIdr) || 0)),
      isActive,
    };
    try {
      if (editing) {
        await coinPackageService.update(editing.id, payload);
        toast.success('Paket koin diperbarui');
      } else {
        await coinPackageService.create(payload);
        toast.success('Paket koin dibuat');
      }
      setModalOpen(false);
      await queryClient.invalidateQueries({ queryKey: ['admin', 'coin-packages'] });
      await queryClient.invalidateQueries({ queryKey: ['coin-packages'] });
    } catch (err) {
      toast.error('Gagal menyimpan paket koin', getErrorMessage(err));
    }
  };

  const handleDelete = async (pkg: CoinPackage) => {
    try {
      await coinPackageService.remove(pkg.id);
      toast.success('Paket koin dihapus');
      await queryClient.invalidateQueries({ queryKey: ['admin', 'coin-packages'] });
      await queryClient.invalidateQueries({ queryKey: ['coin-packages'] });
    } catch (err) {
      toast.error('Gagal menghapus paket koin', getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[15px] font-semibold">
          Manajemen Paket Koin (<span className="tabular-nums">{data?.total ?? 0}</span>)
        </h2>
        <Button size="sm" onClick={() => openModal()}>
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          Paket Koin Baru
        </Button>
      </div>

      {isLoading ? (
        <TableSkeleton />
      ) : isError ? (
        <QueryErrorState
          title="Gagal memuat paket koin"
          onRetry={() => void refetch()}
          isRetrying={isFetching}
        />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Coins className="w-4 h-4" />}
          title="Belum ada paket koin"
          description="Tambahkan paket koin pertama untuk layanan top-up pengguna."
          actionLabel="Paket Koin Baru"
          onAction={() => openModal()}
        />
      ) : (
        <div className="overflow-x-auto rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <table className="w-full text-left text-[12px]">
            <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-sidebar)] text-[var(--text-muted)]">
              <tr>
                <th className="px-4 py-3 font-medium">ID</th>
                <th className="px-4 py-3 font-medium">Nama Paket</th>
                <th className="px-4 py-3 font-medium">Koin</th>
                <th className="px-4 py-3 font-medium">Harga</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {items.map((pkg) => (
                <tr key={pkg.id}>
                  <td className="px-4 py-3 text-[var(--text-muted)] tabular-nums">
                    #{pkg.id}
                  </td>
                  <td className="px-4 py-3 font-semibold">{pkg.packageName}</td>
                  <td className="px-4 py-3 tabular-nums">{pkg.coinAmount} Koin</td>
                  <td className="px-4 py-3 tabular-nums">{formatIdr(pkg.priceIdr)}</td>
                  <td className="px-4 py-3">
                    <Badge variant={pkg.isActive ? 'success' : 'neutral'}>
                      {pkg.isActive ? 'Aktif' : 'Nonaktif'}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center justify-end gap-1">
                      <button
                        type="button"
                        aria-label={`Edit paket koin ${pkg.packageName}`}
                        onClick={() => openModal(pkg)}
                        className={ICON_BTN_CLS}
                      >
                        <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Hapus paket koin ${pkg.packageName}`}
                        onClick={() => void handleDelete(pkg)}
                        className={DANGER_ICON_BTN_CLS}
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {data && totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Sebelumnya
          </Button>
          <span className="text-[12px] text-[var(--text-muted)] tabular-nums">
            {data.page} / {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Berikutnya
          </Button>
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Paket Koin' : 'Buat Paket Koin'}
      >
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label htmlFor="coin-pkg-name" className="block text-[12px] font-medium mb-1">
              Nama Paket
            </label>
            <Input
              id="coin-pkg-name"
              name="packageName"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Mis. Paket Hemat 100 Koin"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="coin-pkg-amount" className="block text-[12px] font-medium mb-1">
                Jumlah Koin
              </label>
              <Input
                id="coin-pkg-amount"
                name="coinAmount"
                type="number"
                min={1}
                value={coinAmount}
                onChange={(e) => setCoinAmount(e.target.value)}
                className="tabular-nums"
                required
              />
            </div>
            <div>
              <label htmlFor="coin-pkg-price" className="block text-[12px] font-medium mb-1">
                Harga (IDR)
              </label>
              <Input
                id="coin-pkg-price"
                name="priceIdr"
                type="number"
                min={0}
                value={priceIdr}
                onChange={(e) => setPriceIdr(e.target.value)}
                className="tabular-nums"
                required
              />
            </div>
          </div>
          <label
            htmlFor="coin-pkg-active"
            className="flex items-center gap-2 text-[12px] font-medium cursor-pointer"
          >
            <Switch
              id="coin-pkg-active"
              checked={isActive}
              onCheckedChange={setIsActive}
            />
            Paket Aktif
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalOpen(false)}
            >
              Batal
            </Button>
            <Button type="submit">Simpan</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export function AdminMembershipsPanel() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<MembershipPlan | null>(null);
  const [planName, setPlanName] = useState('');
  const [planType, setPlanType] = useState<MembershipPlanType>('INDIVIDUAL');
  const [maxMembers, setMaxMembers] = useState('1');
  const [durationDays, setDurationDays] = useState('30');
  const [priceIdr, setPriceIdr] = useState('50000');
  const [bonusCoin, setBonusCoin] = useState('25');
  const [isActive, setIsActive] = useState(true);

  const { data, isLoading, isError, refetch, isFetching } = useQuery({
    queryKey: ['admin', 'memberships', page],
    queryFn: () => membershipService.adminList({ page, limit: 20 }),
  });

  const items = data?.items ?? [];
  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.limit)) : 1;

  const openModal = (plan?: MembershipPlan) => {
    if (plan) {
      setEditing(plan);
      setPlanName(plan.planName);
      setPlanType(plan.planType);
      setMaxMembers(String(plan.maxMembers));
      setDurationDays(String(plan.durationDays));
      setPriceIdr(String(plan.priceIdr));
      setBonusCoin(String(plan.bonusCoinPerMember));
      setIsActive(plan.isActive);
    } else {
      setEditing(null);
      setPlanName('');
      setPlanType('INDIVIDUAL');
      setMaxMembers('1');
      setDurationDays('30');
      setPriceIdr('50000');
      setBonusCoin('25');
      setIsActive(true);
    }
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!planName.trim()) return;
    const payload = {
      planName: planName.trim(),
      planType,
      maxMembers: Math.max(1, Math.trunc(Number(maxMembers) || 1)),
      durationDays: Math.max(1, Math.trunc(Number(durationDays) || 30)),
      priceIdr: Math.max(0, Math.trunc(Number(priceIdr) || 0)),
      bonusCoinPerMember: Math.max(0, Math.trunc(Number(bonusCoin) || 0)),
      isActive,
    };
    try {
      if (editing) {
        await membershipService.update(editing.id, payload);
        toast.success('Membership diperbarui');
      } else {
        await membershipService.create(payload);
        toast.success('Membership dibuat');
      }
      setModalOpen(false);
      await queryClient.invalidateQueries({ queryKey: ['admin', 'memberships'] });
      await queryClient.invalidateQueries({ queryKey: ['memberships'] });
    } catch (err) {
      toast.error('Gagal menyimpan membership', getErrorMessage(err));
    }
  };

  const handleDelete = async (plan: MembershipPlan) => {
    try {
      await membershipService.remove(plan.id);
      toast.success('Paket membership dihapus');
      await queryClient.invalidateQueries({ queryKey: ['admin', 'memberships'] });
      await queryClient.invalidateQueries({ queryKey: ['memberships'] });
    } catch (err) {
      toast.error('Gagal menghapus membership', getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[15px] font-semibold">
          Manajemen Paket Membership (<span className="tabular-nums">{data?.total ?? 0}</span>)
        </h2>
        <Button size="sm" onClick={() => openModal()}>
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          Paket Membership Baru
        </Button>
      </div>

      {isLoading ? (
        <TableSkeleton />
      ) : isError ? (
        <QueryErrorState
          title="Gagal memuat paket membership"
          onRetry={() => void refetch()}
          isRetrying={isFetching}
        />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Crown className="w-4 h-4" />}
          title="Belum ada paket membership"
          description="Buat paket membership pertama untuk akses belajar individu atau grup."
          actionLabel="Paket Membership Baru"
          onAction={() => openModal()}
        />
      ) : (
        <div className="overflow-x-auto rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <table className="w-full text-left text-[12px]">
            <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-sidebar)] text-[var(--text-muted)]">
              <tr>
                <th className="px-4 py-3 font-medium">ID</th>
                <th className="px-4 py-3 font-medium">Nama Paket</th>
                <th className="px-4 py-3 font-medium">Tipe</th>
                <th className="px-4 py-3 font-medium">Durasi</th>
                <th className="px-4 py-3 font-medium">Bonus</th>
                <th className="px-4 py-3 font-medium">Harga</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {items.map((m) => (
                <tr key={m.id}>
                  <td className="px-4 py-3 text-[var(--text-muted)] tabular-nums">
                    #{m.id}
                  </td>
                  <td className="px-4 py-3 font-semibold">{m.planName}</td>
                  <td className="px-4 py-3 tabular-nums">
                    {m.planType} ({m.maxMembers} org)
                  </td>
                  <td className="px-4 py-3 tabular-nums">{m.durationDays} hari</td>
                  <td className="px-4 py-3 tabular-nums">
                    {m.bonusCoinPerMember} Koin
                  </td>
                  <td className="px-4 py-3 tabular-nums">{formatIdr(m.priceIdr)}</td>
                  <td className="px-4 py-3">
                    <Badge variant={m.isActive ? 'success' : 'neutral'}>
                      {m.isActive ? 'Aktif' : 'Nonaktif'}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center justify-end gap-1">
                      <button
                        type="button"
                        aria-label={`Edit paket membership ${m.planName}`}
                        onClick={() => openModal(m)}
                        className={ICON_BTN_CLS}
                      >
                        <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Hapus paket membership ${m.planName}`}
                        onClick={() => void handleDelete(m)}
                        className={DANGER_ICON_BTN_CLS}
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {data && totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Sebelumnya
          </Button>
          <span className="text-[12px] text-[var(--text-muted)] tabular-nums">
            {data.page} / {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Berikutnya
          </Button>
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Paket Membership' : 'Buat Paket Membership'}
      >
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label htmlFor="membership-plan-name" className="block text-[12px] font-medium mb-1">
              Nama Paket Membership
            </label>
            <Input
              id="membership-plan-name"
              name="planName"
              value={planName}
              onChange={(e) => setPlanName(e.target.value)}
              placeholder="Mis. BelajarKita Plus 30 Hari"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="membership-plan-type" className="block text-[12px] font-medium mb-1">
                Tipe Paket
              </label>
              <Select
                id="membership-plan-type"
                name="planType"
                value={planType}
                onChange={(e) => setPlanType(e.target.value as MembershipPlanType)}
                className="w-full"
              >
                <option value="INDIVIDUAL">INDIVIDUAL</option>
                <option value="GROUP">GROUP</option>
              </Select>
            </div>
            <div>
              <label htmlFor="membership-max-members" className="block text-[12px] font-medium mb-1">
                Maks. Anggota
              </label>
              <Input
                id="membership-max-members"
                name="maxMembers"
                type="number"
                min={1}
                value={maxMembers}
                onChange={(e) => setMaxMembers(e.target.value)}
                className="tabular-nums"
                required
              />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label htmlFor="membership-duration" className="block text-[12px] font-medium mb-1">
                Durasi (hari)
              </label>
              <Input
                id="membership-duration"
                name="durationDays"
                type="number"
                min={1}
                value={durationDays}
                onChange={(e) => setDurationDays(e.target.value)}
                className="tabular-nums"
                required
              />
            </div>
            <div>
              <label htmlFor="membership-price" className="block text-[12px] font-medium mb-1">
                Harga (IDR)
              </label>
              <Input
                id="membership-price"
                name="priceIdr"
                type="number"
                min={0}
                value={priceIdr}
                onChange={(e) => setPriceIdr(e.target.value)}
                className="tabular-nums"
                required
              />
            </div>
            <div>
              <label htmlFor="membership-bonus" className="block text-[12px] font-medium mb-1">
                Bonus Koin
              </label>
              <Input
                id="membership-bonus"
                name="bonusCoinPerMember"
                type="number"
                min={0}
                value={bonusCoin}
                onChange={(e) => setBonusCoin(e.target.value)}
                className="tabular-nums"
                required
              />
            </div>
          </div>
          <label
            htmlFor="membership-active"
            className="flex items-center gap-2 text-[12px] font-medium cursor-pointer"
          >
            <Switch
              id="membership-active"
              checked={isActive}
              onCheckedChange={setIsActive}
            />
            Paket Aktif
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalOpen(false)}
            >
              Batal
            </Button>
            <Button type="submit">Simpan</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export function AdminUsersPanel() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [repTargetUser, setRepTargetUser] = useState<UserAccount | null>(null);
  const [repDelta, setRepDelta] = useState('10');

  const { data, isLoading, isError, refetch, isFetching } = useQuery({
    queryKey: ['admin', 'users', page],
    queryFn: () => userService.adminListUsers({ page, limit: 20 }),
  });

  const users = data?.data ?? [];

  const handleAdjustRep = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!repTargetUser) return;
    try {
      const res = await userService.adminAddReputation(repTargetUser.id, {
        points: Math.trunc(Number(repDelta) || 0),
      });
      toast.success(res.message);
      setRepTargetUser(null);
      await queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
    } catch (err) {
      toast.error('Gagal menyesuaikan reputasi', getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-4">
      <h2 className="text-[15px] font-semibold">
        Manajemen Pengguna &amp; Reputasi (<span className="tabular-nums">{data?.total ?? 0}</span>)
      </h2>

      {isLoading ? (
        <TableSkeleton rows={5} />
      ) : isError ? (
        <QueryErrorState
          title="Gagal memuat daftar pengguna"
          onRetry={() => void refetch()}
          isRetrying={isFetching}
        />
      ) : users.length === 0 ? (
        <EmptyState
          icon={<Users className="w-4 h-4" />}
          title="Belum ada pengguna terdaftar"
        />
      ) : (
        <div className="overflow-x-auto rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <table className="w-full text-left text-[12px]">
            <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-sidebar)] text-[var(--text-muted)]">
              <tr>
                <th className="px-4 py-3 font-medium">ID</th>
                <th className="px-4 py-3 font-medium">Pengguna</th>
                <th className="px-4 py-3 font-medium">Role</th>
                <th className="px-4 py-3 font-medium">Saldo Koin</th>
                <th className="px-4 py-3 font-medium">Reputasi</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3 text-[var(--text-muted)] tabular-nums">
                    #{u.id}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-semibold">
                      {u.profile?.fullName || u.username}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      @{u.username} • {u.email}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={u.role === 'ADMIN' ? 'primary' : 'neutral'}>
                      {u.role}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 tabular-nums">
                    {formatCoinBalance(u.wallet?.balance)} Koin
                  </td>
                  <td className="px-4 py-3 font-semibold tabular-nums">
                    {u.profile?.reputationPoints ?? 0}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={u.status ? 'success' : 'danger'}>
                      {u.status ? 'Aktif' : 'Nonaktif'}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setRepTargetUser(u);
                        setRepDelta('10');
                      }}
                    >
                      <Award className="w-3 h-3" aria-hidden="true" />
                      Ubah Rep
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {data && data.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Sebelumnya
          </Button>
          <span className="text-[12px] text-[var(--text-muted)] tabular-nums">
            {data.page} / {data.totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= data.totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Berikutnya
          </Button>
        </div>
      )}

      <Modal
        open={Boolean(repTargetUser)}
        onClose={() => setRepTargetUser(null)}
        title={
          repTargetUser
            ? `Sesuaikan Poin Reputasi #${repTargetUser.id}`
            : 'Sesuaikan Poin Reputasi'
        }
        description={
          repTargetUser
            ? `Masukkan bilangan bulat positif (mis. 10) atau negatif (mis. -5) untuk @${repTargetUser.username}.`
            : undefined
        }
      >
        <form onSubmit={handleAdjustRep} className="space-y-3">
          <div>
            <label htmlFor="reputation-points-delta" className="block text-[12px] font-medium mb-1">
              Perubahan Poin Reputasi
            </label>
            <Input
              id="reputation-points-delta"
              name="points"
              type="number"
              value={repDelta}
              onChange={(e) => setRepDelta(e.target.value)}
              className="tabular-nums"
              required
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setRepTargetUser(null)}
            >
              Batal
            </Button>
            <Button type="submit">Terapkan</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
