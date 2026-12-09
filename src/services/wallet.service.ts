import { api } from '@/lib/api';
import type {
  CoinPackage,
  CoinTransaction,
  CoinWallet,
  CreateCoinPackageDto,
  CreateMembershipPlanDto,
  LockCoinDto,
  MembershipPlan,
  PaginatedItemsResponse,
  QueryCoinPackageDto,
  QueryMembershipPlanDto,
  QueryTransactionDto,
  TopUpWalletDto,
  TransferLockedCoinDto,
  TransferLockedCoinResponse,
  UnlockCoinDto,
  UpdateCoinPackageDto,
  UpdateMembershipPlanDto,
  WalletTopUpResponse,
} from '@/types/api';

export const walletService = {
  async getMe(): Promise<CoinWallet> {
    const { data } = await api.get<CoinWallet>('/wallet/me');
    return data;
  },
  async topup(dto: TopUpWalletDto): Promise<WalletTopUpResponse> {
    const { data } = await api.post<WalletTopUpResponse>('/wallet/topup', dto);
    return data;
  },
  async lock(dto: LockCoinDto): Promise<CoinWallet> {
    const { data } = await api.post<CoinWallet>('/wallet/lock', dto);
    return data;
  },
  async unlock(dto: UnlockCoinDto): Promise<CoinWallet> {
    const { data } = await api.post<CoinWallet>('/wallet/unlock', dto);
    return data;
  },
  async transferLocked(
    dto: TransferLockedCoinDto,
  ): Promise<TransferLockedCoinResponse> {
    const { data } = await api.post<TransferLockedCoinResponse>(
      '/wallet/transfer-locked',
      dto,
    );
    return data;
  },
  async getTransactions(
    params?: QueryTransactionDto,
  ): Promise<PaginatedItemsResponse<CoinTransaction>> {
    const { data } = await api.get<PaginatedItemsResponse<CoinTransaction>>(
      '/wallet/transactions',
      { params },
    );
    return data;
  },
};

export const coinPackageService = {
  async listPublic(params?: { search?: string }): Promise<CoinPackage[]> {
    const { data } = await api.get<CoinPackage[]>('/coin-packages', { params });
    return data;
  },
  async getById(id: number): Promise<CoinPackage> {
    const { data } = await api.get<CoinPackage>(`/coin-packages/${id}`);
    return data;
  },
  async adminList(
    params?: QueryCoinPackageDto,
  ): Promise<PaginatedItemsResponse<CoinPackage>> {
    const { data } = await api.get<PaginatedItemsResponse<CoinPackage>>(
      '/coin-packages/admin',
      { params },
    );
    return data;
  },
  async create(dto: CreateCoinPackageDto): Promise<CoinPackage> {
    const { data } = await api.post<CoinPackage>('/coin-packages', dto);
    return data;
  },
  async update(id: number, dto: UpdateCoinPackageDto): Promise<CoinPackage> {
    const { data } = await api.patch<CoinPackage>(`/coin-packages/${id}`, dto);
    return data;
  },
  async remove(id: number): Promise<CoinPackage> {
    const { data } = await api.delete<CoinPackage>(`/coin-packages/${id}`);
    return data;
  },
};

export const membershipService = {
  async listPublic(params?: {
    search?: string;
    planType?: MembershipPlan['planType'];
  }): Promise<MembershipPlan[]> {
    const { data } = await api.get<MembershipPlan[]>('/memberships', { params });
    return data;
  },
  async getById(id: number): Promise<MembershipPlan> {
    const { data } = await api.get<MembershipPlan>(`/memberships/${id}`);
    return data;
  },
  async adminList(
    params?: QueryMembershipPlanDto,
  ): Promise<PaginatedItemsResponse<MembershipPlan>> {
    const { data } = await api.get<PaginatedItemsResponse<MembershipPlan>>(
      '/memberships/admin',
      { params },
    );
    return data;
  },
  async create(dto: CreateMembershipPlanDto): Promise<MembershipPlan> {
    const { data } = await api.post<MembershipPlan>('/memberships', dto);
    return data;
  },
  async update(
    id: number,
    dto: UpdateMembershipPlanDto,
  ): Promise<MembershipPlan> {
    const { data } = await api.patch<MembershipPlan>(`/memberships/${id}`, dto);
    return data;
  },
  async remove(id: number): Promise<MembershipPlan> {
    const { data } = await api.delete<MembershipPlan>(`/memberships/${id}`);
    return data;
  },
};
