import { api } from '@/lib/api';
import type {
  AddReputationDto,
  AddReputationResponse,
  AdminUserDetail,
  AuthMeResponse,
  AuthResponse,
  ChangeEmailDto,
  ChangeEmailResponse,
  ChangePasswordDto,
  LoginDto,
  MessageResponse,
  PaginatedDataResponse,
  PublicUserProfile,
  RegisterDto,
  UpdateAvatarDto,
  UpdateAvatarResponse,
  UpdateProfileDto,
  UpdateProfileResponse,
  UserAccount,
} from '@/types/api';

export const authService = {
  async login(dto: LoginDto): Promise<AuthResponse> {
    const { data } = await api.post<AuthResponse>('/auth/login', dto);
    return data;
  },
  async register(dto: RegisterDto): Promise<AuthResponse> {
    const { data } = await api.post<AuthResponse>('/auth/register', dto);
    return data;
  },
  async me(): Promise<AuthMeResponse> {
    const { data } = await api.get<AuthMeResponse>('/auth/me');
    return data;
  },
};

export const userService = {
  async getProfile(): Promise<UserAccount> {
    const { data } = await api.get<UserAccount>('/user/profile');
    return data;
  },
  async updateProfile(dto: UpdateProfileDto): Promise<UpdateProfileResponse> {
    const { data } = await api.patch<UpdateProfileResponse>('/user/profile', dto);
    return data;
  },
  async updateAvatar(dto: UpdateAvatarDto): Promise<UpdateAvatarResponse> {
    const { data } = await api.patch<UpdateAvatarResponse>('/user/avatar', dto);
    return data;
  },
  async uploadAvatarFile(file: File): Promise<UpdateAvatarResponse> {
    const formData = new FormData();
    formData.append('file', file);
    const { data } = await api.post<UpdateAvatarResponse>(
      '/user/avatar/upload',
      formData,
      {
        headers: { 'Content-Type': 'multipart/form-data' },
      },
    );
    return data;
  },
  async changePassword(dto: ChangePasswordDto): Promise<MessageResponse> {
    const { data } = await api.patch<MessageResponse>('/user/change-password', dto);
    return data;
  },
  async changeEmail(dto: ChangeEmailDto): Promise<ChangeEmailResponse> {
    const { data } = await api.patch<ChangeEmailResponse>('/user/change-email', dto);
    return data;
  },
  async deleteAccount(): Promise<MessageResponse> {
    const { data } = await api.delete<MessageResponse>('/user/account');
    return data;
  },
  async getPublicProfile(uuid: string): Promise<PublicUserProfile> {
    const { data } = await api.get<PublicUserProfile>(`/user/public/${uuid}`);
    return data;
  },
  async adminListUsers(params?: {
    page?: number;
    limit?: number;
  }): Promise<PaginatedDataResponse<UserAccount>> {
    const { data } = await api.get<PaginatedDataResponse<UserAccount>>('/user', {
      params,
    });
    return data;
  },
  async adminGetUser(id: number): Promise<Omit<AdminUserDetail, 'passwordHash'>> {
    const { data } = await api.get<AdminUserDetail>(`/user/${id}`);
    const { passwordHash: _omitted, ...safeUser } = data;
    return safeUser;
  },
  async adminAddReputation(
    id: number,
    dto: AddReputationDto,
  ): Promise<AddReputationResponse> {
    const { data } = await api.post<AddReputationResponse>(
      `/user/${id}/reputation`,
      dto,
    );
    return data;
  },
};
