import React, { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Wallet,
  Plus,
  Lock,
  Unlock,
  Send,
  Copy,
  Check,
  Coins,
  Crown,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { getErrorMessage } from '@/lib/api';
import { formatCoinBalance, formatDateTime, formatIdr } from '@/lib/format';
import {
  coinPackageService,
  membershipService,
  walletService,
} from '@/services/wallet.service';
import type { CoinTransactionType } from '@/types/api';
import { AppShell } from '@/components/AppShell';
import { WorkspaceTabs } from '@/components/WorkspaceTabs';
import {
  HighlighterScribble,
  getNotebookCardTone,
} from '@/components/NotebookDoodles';
import {
  Button,
  EmptyState,
  Input,
  Modal,
  QueryErrorState,
  Select,
  SkeletonCard,
} from '@/components/ui/Primitives';
import { cn } from '@/lib/cn';

type WalletTab = 'transactions' | 'coin-packages' | 'memberships';

const TX_TYPE_LABELS: Record<CoinTransactionType, string> = {
  TOPUP: 'Top Up',
  REWARD: 'Hadiah',
  TRYOUT_FEE: 'Tryout',
  PURCHASE: 'Pembelian',
  DEDUCTION: 'Escrow/Potongan',
  REFUND: 'Refund',
};

export function WalletPage() {
  const { refreshMe } = useAuth();
  const toast = useToast();
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();

  const paramTab = searchParams.get('tab') as WalletTab | null;
  const [activeTab, setActiveTab] = useState<WalletTab>(
    paramTab && ['transactions', 'coin-packages', 'memberships'].includes(paramTab)
      ? paramTab
      : 'transactions',
  );

  useEffect(() => {
    const t = searchParams.get('tab') as WalletTab | null;
    if (t && ['transactions', 'coin-packages', 'memberships'].includes(t)) {
      setActiveTab(t);
    }
  }, [searchParams]);

  const [txPage, setTxPage] = useState(1);
  const [txType, setTxType] = useState<CoinTransactionType | ''>('');
  const [copiedUuid, setCopiedUuid] = useState(false);

  const [modalMode, setModalMode] = useState<
    'topup' | 'lock' | 'unlock' | 'transfer' | null
  >(null);
  const [amountInput, setAmountInput] = useState('');
  const [descInput, setDescInput] = useState('');
  const [targetUuidInput, setTargetUuidInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const openModal = (mode: 'topup' | 'lock' | 'unlock' | 'transfer') => {
    setAmountInput('');
    setDescInput('');
    setTargetUuidInput('');
    setModalMode(mode);
  };

  const closeModal = () => {
    setModalMode(null);
    setAmountInput('');
    setDescInput('');
    setTargetUuidInput('');
  };

  const {
    data: wallet,
    isLoading: loadingWallet,
    isError: walletError,
    isFetching: fetchingWallet,
    refetch: refetchWallet,
  } = useQuery({
    queryKey: ['wallet', 'me'],
    queryFn: () => walletService.getMe(),
  });

  const {
    data: txRes,
    isLoading: loadingTx,
    isError: txError,
    isFetching: fetchingTx,
    refetch: refetchTx,
  } = useQuery({
    queryKey: ['wallet', 'transactions', txPage, txType],
    queryFn: () =>
      walletService.getTransactions({
        page: txPage,
        limit: 12,
        ...(txType ? { type: txType } : {}),
      }),
    enabled: activeTab === 'transactions',
  });

  const {
    data: coinPackages,
    isLoading: loadingPackages,
    isError: packagesError,
    isFetching: fetchingPackages,
    refetch: refetchPackages,
  } = useQuery({
    queryKey: ['coin-packages', 'public'],
    queryFn: () => coinPackageService.listPublic(),
    enabled: activeTab === 'coin-packages',
  });

  const {
    data: memberships,
    isLoading: loadingMemberships,
    isError: membershipsError,
    isFetching: fetchingMemberships,
    refetch: refetchMemberships,
  } = useQuery({
    queryKey: ['memberships', 'public'],
    queryFn: () => membershipService.listPublic(),
    enabled: activeTab === 'memberships',
  });

  const refreshWalletData = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['wallet'] }),
      refreshMe(),
    ]);
  };

  const handleWalletAction = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Math.floor(Number(amountInput));
    if (!amount || amount < 1) {
      toast.error('Jumlah koin minimal 1');
      return;
    }

    if (modalMode === 'transfer' && !targetUuidInput.trim()) {
      toast.error('UUID dompet tujuan wajib diisi');
      return;
    }

    setSubmitting(true);
    try {
      if (modalMode === 'topup') {
        await walletService.topup({
          amount,
          ...(descInput.trim() ? { description: descInput.trim() } : {}),
        });
        toast.success(`Berhasil top-up ${amount} koin`);
      } else if (modalMode === 'lock') {
        await walletService.lock({ amount });
        toast.success(`${amount} koin berhasil dikunci`);
      } else if (modalMode === 'unlock') {
        await walletService.unlock({ amount });
        toast.success(`${amount} koin berhasil dibuka kembali`);
      } else if (modalMode === 'transfer') {
        await walletService.transferLocked({
          targetWalletUuid: targetUuidInput.trim(),
          amount,
          ...(descInput.trim() ? { description: descInput.trim() } : {}),
        });
        toast.success(`Transfer ${amount} koin terkunci berhasil`);
      }
      await refreshWalletData();
      setModalMode(null);
      setAmountInput('');
      setDescInput('');
      setTargetUuidInput('');
    } catch (err) {
      toast.error('Operasi dompet gagal', getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const copyUuid = async () => {
    if (!wallet?.uuid) return;
    try {
      await navigator.clipboard.writeText(wallet.uuid);
      setCopiedUuid(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedUuid(false);
        copyTimerRef.current = null;
      }, 1800);
    } catch {
      toast.error('Gagal menyalin UUID dompet');
    }
  };

  const txTotalPages = txRes ? Math.max(1, Math.ceil(txRes.total / txRes.limit)) : 1;
  const availableBalance = wallet ? Number(wallet.balance) : 0;

  return (
    <AppShell title="Dompet Koin & Paket Belajar">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 pt-5 pb-3">
        {/* Ronas IT Ink Black & Mint Wallet Hero Card */}
        {loadingWallet ? (
          <div
            aria-label="Memuat dompet…"
            className="rounded-[28px] bg-muted/60 p-6 space-y-3"
          >
            <div className="h-5 w-40 rounded-full bg-muted" />
            <div className="flex flex-wrap gap-6">
              <div className="h-10 w-44 rounded-xl bg-muted" />
              <div className="h-10 w-36 rounded-xl bg-muted" />
            </div>
            <div className="h-5 w-64 rounded-full bg-muted" />
          </div>
        ) : walletError ? (
          <QueryErrorState
            onRetry={() => void refetchWallet()}
            isRetrying={fetchingWallet}
          />
        ) : (
          <section className="animate-fade-up rounded-[28px] bg-[#000000] dark:bg-[#14161F] dark:border-2 dark:border-white/12 p-6 sm:p-8 text-white shadow-[0_14px_36px_rgba(0,0,0,0.12)] flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/12 px-3.5 py-1 text-[11px] font-extrabold text-[#A0FF83]">
                <Wallet className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Dompet Koin BelajarKita</span>
              </div>

              <div className="flex flex-wrap items-baseline gap-6">
                <div>
                  <div className="text-[12px] font-semibold text-white/70">
                    Saldo Tersedia
                  </div>
                  <div className="font-display text-[30px] sm:text-[36px] font-extrabold leading-tight text-[#A0FF83] tabular-nums">
                    {formatCoinBalance(availableBalance)} Koin
                  </div>
                </div>

                <div className="border-l border-white/15 pl-6">
                  <div className="text-[12px] font-semibold text-white/70">
                    Terkunci (Bounty Forum)
                  </div>
                  <div className="font-display text-[22px] sm:text-[26px] font-extrabold text-[#ED9AFF] tabular-nums">
                    {formatCoinBalance(wallet?.lockedBalance)} Koin
                  </div>
                </div>
              </div>

              {wallet?.uuid && (
                <div className="flex flex-wrap items-center gap-2 text-[11px] text-white/75">
                  <span>ID Dompet:</span>
                  <code className="rounded-full bg-white/10 px-3 py-0.5 font-mono text-white">
                    {wallet.uuid}
                  </code>
                  <button
                    type="button"
                    onClick={() => void copyUuid()}
                    className="inline-flex items-center gap-1 rounded-full bg-white/12 px-2.5 py-0.5 font-bold text-[#A0FF83] hover:bg-white/20 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    {copiedUuid ? (
                      <>
                        <Check className="h-3 w-3" aria-hidden="true" /> Disalin
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" aria-hidden="true" /> Salin
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                onClick={() => openModal('topup')}
                className="h-11 rounded-full bg-[#A0FF83] px-5 font-display text-[13px] font-extrabold text-[#000000] hover:bg-[#8DF570]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Top Up Koin
              </Button>
              <button
                type="button"
                onClick={() => openModal('lock')}
                className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 text-[12px] font-bold text-white transition-colors duration-150 hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer"
              >
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                Kunci
              </button>
              <button
                type="button"
                onClick={() => openModal('unlock')}
                className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 text-[12px] font-bold text-white transition-colors duration-150 hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer"
              >
                <Unlock className="h-3.5 w-3.5" aria-hidden="true" />
                Buka
              </button>
              <button
                type="button"
                onClick={() => openModal('transfer')}
                className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 text-[12px] font-bold text-white transition-colors duration-150 hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                Transfer
              </button>
            </div>
          </section>
        )}
      </div>

      <WorkspaceTabs
        tabs={[
          { id: 'transactions', label: 'Mutasi Koin' },
          { id: 'coin-packages', label: 'Paket Koin' },
          { id: 'memberships', label: 'Paket Belajar' },
        ]}
        activeTab={activeTab}
        onChange={(id) => {
          const next = id as WalletTab;
          setActiveTab(next);
          setSearchParams({ tab: next }, { replace: true });
        }}
      />

      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-5 space-y-4">
        {activeTab === 'transactions' && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <h2 className="font-display text-[18px] font-extrabold text-foreground">
                  Riwayat Mutasi Koin
                </h2>
                <HighlighterScribble className="h-4 w-20" />
              </div>

              <Select
                id="wallet-tx-type"
                name="txType"
                aria-label="Filter tipe transaksi"
                value={txType}
                onChange={(e) => {
                  setTxType(e.target.value as CoinTransactionType | '');
                  setTxPage(1);
                }}
                className="rounded-full bg-[#F4F5FA] dark:bg-[#1D202B] px-4 font-bold"
              >
                <option value="">Semua Tipe</option>
                <option value="TOPUP">Top Up</option>
                <option value="REWARD">Hadiah</option>
                <option value="TRYOUT_FEE">Tryout</option>
                <option value="PURCHASE">Pembelian</option>
                <option value="DEDUCTION">Escrow / Potongan</option>
                <option value="REFUND">Refund</option>
              </Select>
            </div>

            {loadingTx ? (
              <div
                aria-label="Memuat riwayat transaksi…"
                className="rounded-[24px] border border-border bg-card p-5 space-y-3"
              >
                {Array.from({ length: 4 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-4 gap-4 items-center py-2 border-b last:border-b-0 border-border"
                  >
                    <div className="h-6 w-24 rounded-full bg-muted" />
                    <div className="h-4 w-20 rounded-md bg-muted" />
                    <div className="h-4 w-44 rounded-md bg-muted" />
                    <div className="h-4 w-24 rounded-md bg-muted" />
                  </div>
                ))}
              </div>
            ) : txError ? (
              <QueryErrorState
                onRetry={() => void refetchTx()}
                isRetrying={fetchingTx}
              />
            ) : !txRes?.items.length ? (
              <EmptyState
                icon={<Wallet className="h-5 w-5" />}
                title="Belum ada transaksi tercatat"
                description="Mutasi top-up, hadiah peringkat tryout, dan bounty diskusi akan tercatat di sini."
                {...(txType
                  ? {
                      actionLabel: 'Reset Filter',
                      onAction: () => {
                        setTxType('');
                        setTxPage(1);
                      },
                    }
                  : {})}
              />
            ) : (
              <>
                <div className="overflow-x-auto rounded-[24px] border-2 border-[#000000]/10 dark:border-border bg-card animate-fade-up">
                  <table className="w-full text-left text-[12.5px] tabular-nums">
                    <thead className="border-b border-[#000000]/10 dark:border-border bg-[#F4F5FA] dark:bg-[#181B26] font-display text-[11px] font-extrabold text-foreground">
                      <tr>
                        <th className="px-4 py-3.5">Kategori</th>
                        <th className="px-4 py-3.5">Nominal</th>
                        <th className="px-4 py-3.5">Keterangan</th>
                        <th className="px-4 py-3.5">Waktu</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#000000]/8 dark:divide-border">
                      {txRes.items.map((tx) => {
                        const isDebit =
                          tx.transactionType === 'DEDUCTION' ||
                          tx.transactionType === 'PURCHASE' ||
                          tx.transactionType === 'TRYOUT_FEE' ||
                          Number(tx.amount) < 0;
                        return (
                          <tr
                            key={tx.id}
                            className="hover:bg-[#F4F5FA]/60 dark:hover:bg-white/5"
                          >
                            <td className="px-4 py-3.5">
                              <span
                                className={cn(
                                  'inline-flex rounded-full px-3 py-0.5 text-[11px] font-extrabold text-[#000000]',
                                  isDebit ? 'bg-[#ED9AFF]' : 'bg-[#A0FF83]',
                                )}
                              >
                                {TX_TYPE_LABELS[tx.transactionType] ??
                                  tx.transactionType}
                              </span>
                            </td>
                            <td className="px-4 py-3.5 font-display font-extrabold text-foreground tabular-nums">
                              {Number(tx.amount) > 0 ? '+' : ''}
                              {formatCoinBalance(tx.amount)} Koin
                            </td>
                            <td className="px-4 py-3.5 text-muted-foreground">
                              {tx.description || '-'}
                            </td>
                            <td className="px-4 py-3.5 text-muted-foreground tabular-nums">
                              {formatDateTime(tx.createdAt)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {txTotalPages > 1 && (
                  <div className="flex items-center justify-center gap-2.5 pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={txPage <= 1}
                      onClick={() => setTxPage((p) => p - 1)}
                      className="rounded-full px-4 font-bold"
                    >
                      Sebelumnya
                    </Button>
                    <span className="rounded-full bg-[#F4F5FA] dark:bg-[#1D202B] px-3.5 py-1 text-[12px] font-bold text-foreground tabular-nums">
                      Hal. {txRes.page} / {txTotalPages}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={txPage >= txTotalPages}
                      onClick={() => setTxPage((p) => p + 1)}
                      className="rounded-full px-4 font-bold"
                    >
                      Berikutnya
                    </Button>
                  </div>
                )}
              </>
            )}
          </>
        )}

        {activeTab === 'coin-packages' &&
          (loadingPackages ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 3 }).map((_, idx) => (
                <SkeletonCard key={idx} />
              ))}
            </div>
          ) : packagesError ? (
            <QueryErrorState
              onRetry={() => void refetchPackages()}
              isRetrying={fetchingPackages}
            />
          ) : !coinPackages?.length ? (
            <EmptyState
              icon={<Coins className="h-5 w-5" />}
              title="Paket koin belum tersedia"
              description="Belum ada pilihan paket isi ulang koin saat ini."
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {coinPackages.map((pkg, idx) => {
                const tone = getNotebookCardTone(idx);
                return (
                  <div
                    key={pkg.id}
                    className={cn(
                      `animate-fade-up stagger-${Math.min(idx + 1, 6)} flex flex-col justify-between gap-5 rounded-[26px] p-6`,
                      tone.bgClass,
                    )}
                  >
                    <div>
                      <span
                        className={cn(
                          'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-[11px] font-extrabold tabular-nums',
                          tone.pillClass,
                        )}
                      >
                        <Coins className="h-3.5 w-3.5" aria-hidden="true" />
                        +{formatCoinBalance(pkg.coinAmount)} Koin
                      </span>
                      <h3 className="mt-3 font-display text-[18px] font-extrabold text-[#000000]">
                        {pkg.packageName}
                      </h3>
                      <div className="mt-1 font-display text-[24px] font-extrabold text-[#000000] tabular-nums">
                        {formatIdr(pkg.priceIdr)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setModalMode('topup');
                        setAmountInput(String(pkg.coinAmount));
                        setDescInput(`Top-up ${pkg.packageName}`);
                      }}
                      className="inline-flex h-11 w-full items-center justify-center rounded-full bg-[#000000] px-5 font-display text-[13px] font-extrabold text-white transition-colors duration-150 hover:bg-[#8044FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black cursor-pointer"
                    >
                      Top Up Paket Ini
                    </button>
                  </div>
                );
              })}
            </div>
          ))}

        {activeTab === 'memberships' &&
          (loadingMemberships ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 3 }).map((_, idx) => (
                <SkeletonCard key={idx} />
              ))}
            </div>
          ) : membershipsError ? (
            <QueryErrorState
              onRetry={() => void refetchMemberships()}
              isRetrying={fetchingMemberships}
            />
          ) : !memberships?.length ? (
            <EmptyState
              icon={<Crown className="h-5 w-5" />}
              title="Paket belajar belum tersedia"
              description="Belum ada program langganan belajar saat ini."
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {memberships.map((plan, idx) => {
                const tone = getNotebookCardTone(idx + 1);
                return (
                  <div
                    key={plan.id}
                    className={`animate-fade-up stagger-${Math.min(idx + 1, 6)} flex flex-col justify-between gap-4 rounded-[26px] border-2 border-[#000000]/10 dark:border-border bg-card p-6`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={cn(
                            'rounded-full px-3 py-1 text-[11px] font-extrabold',
                            tone.pillClass,
                          )}
                        >
                          {plan.planType === 'GROUP' ? 'Kelompok Belajar' : 'Mandiri'}
                        </span>
                        <span className="rounded-full bg-[#F4F5FA] dark:bg-[#232736] px-3 py-1 text-[11px] font-bold text-foreground tabular-nums">
                          {plan.durationDays} hari
                        </span>
                      </div>
                      <h3 className="mt-3 font-display text-[18px] font-extrabold text-foreground">
                        {plan.planName}
                      </h3>
                      <div className="mt-1 font-display text-[24px] font-extrabold text-[#8044FF] dark:text-[#A0FF83] tabular-nums">
                        {formatIdr(plan.priceIdr)}
                      </div>
                      <ul className="mt-3.5 space-y-1.5 rounded-2xl bg-[#F4F5FA] dark:bg-[#191C26] p-3.5 text-[12px] font-medium text-foreground/85 tabular-nums">
                        <li>Kuota peserta: maks. {plan.maxMembers} pelajar</li>
                        <li>Bonus saldo: +{plan.bonusCoinPerMember} koin / pelajar</li>
                      </ul>
                    </div>

                    <Button
                      onClick={() => {
                        setModalMode('topup');
                        setAmountInput(String(plan.bonusCoinPerMember));
                        setDescInput(`Bonus koin ${plan.planName}`);
                      }}
                      className="h-11 w-full rounded-full bg-[#000000] font-display text-[13px] font-extrabold text-white hover:bg-[#8044FF] dark:bg-[#8044FF]"
                    >
                      Klaim Simulasi Paket (+{plan.bonusCoinPerMember} Koin)
                    </Button>
                  </div>
                );
              })}
            </div>
          ))}
      </div>

      <Modal
        open={Boolean(modalMode)}
        onClose={closeModal}
        title={
          modalMode === 'topup'
            ? 'Top Up Saldo Koin'
            : modalMode === 'lock'
              ? 'Kunci Koin (Escrow Bounty)'
              : modalMode === 'unlock'
                ? 'Buka Koin Terkunci'
                : 'Transfer Koin Terkunci'
        }
      >
        <form onSubmit={handleWalletAction} className="space-y-3.5">
          {modalMode === 'transfer' && (
            <div>
              <label
                htmlFor="wallet-target-uuid"
                className="mb-1 block text-[12px] font-bold text-foreground"
              >
                ID UUID Dompet Tujuan
              </label>
              <Input
                id="wallet-target-uuid"
                name="targetWalletUuid"
                value={targetUuidInput}
                onChange={(e) => setTargetUuidInput(e.target.value)}
                placeholder="UUID dompet penerima"
                spellCheck={false}
                autoComplete="off"
                className="rounded-xl"
                required
              />
            </div>
          )}

          <div>
            <label
              htmlFor="wallet-amount"
              className="mb-1 block text-[12px] font-bold text-foreground"
            >
              Jumlah Koin
            </label>
            <Input
              id="wallet-amount"
              name="amount"
              type="number"
              min={1}
              max={2147483647}
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value)}
              placeholder="100"
              className="rounded-xl tabular-nums"
              required
            />
          </div>

          {(modalMode === 'topup' || modalMode === 'transfer') && (
            <div>
              <label
                htmlFor="wallet-description"
                className="mb-1 block text-[12px] font-bold text-foreground"
              >
                Catatan Transaksi (opsional)
              </label>
              <Input
                id="wallet-description"
                name="description"
                value={descInput}
                onChange={(e) => setDescInput(e.target.value)}
                placeholder="Mis. Top-up latihan tryout SNBT"
                autoComplete="off"
                className="rounded-xl"
              />
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={closeModal}
              className="rounded-full px-4 font-bold"
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={submitting}
              className="rounded-full bg-[#000000] px-5 font-display font-extrabold text-white hover:bg-[#8044FF] dark:bg-[#8044FF]"
            >
              {submitting ? 'Memproses…' : 'Konfirmasi'}
            </Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
