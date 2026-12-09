import { api } from '@/lib/api';
import type {
  AttemptDetailResponse,
  AttemptExamResponse,
  AttemptListItem,
  AttemptReviewResponse,
  CreatePackageDto,
  CreateProgramDto,
  CreateQuestionDto,
  CreateSubtestDto,
  LeaderboardResponse,
  LearningProgram,
  MessageResponse,
  PaginatedDataResponse,
  QueryLeaderboardDto,
  QueryPackageDto,
  SanitizedTryoutQuestion,
  SaveAnswerDto,
  StartAttemptDto,
  TryoutOption,
  TryoutPackage,
  TryoutPackageDetail,
  TryoutQuestion,
  TryoutSubtest,
  UpdateOptionDto,
  UpdatePackageDto,
  UpdateProgramDto,
  UpdateQuestionDto,
  UpdateSubtestDto,
  UserTryoutAnswer,
  UserTryoutAttempt,
} from '@/types/api';

export const tryoutService = {
  async listPrograms(params?: {
    page?: number;
    limit?: number;
  }): Promise<PaginatedDataResponse<LearningProgram>> {
    const { data } = await api.get<PaginatedDataResponse<LearningProgram>>(
      '/tryouts/programs',
      { params },
    );
    return data;
  },
  async createProgram(dto: CreateProgramDto): Promise<LearningProgram> {
    const { data } = await api.post<LearningProgram>('/tryouts/programs', dto);
    return data;
  },
  async updateProgram(
    id: number,
    dto: UpdateProgramDto,
  ): Promise<LearningProgram> {
    const { data } = await api.patch<LearningProgram>(
      `/tryouts/programs/${id}`,
      dto,
    );
    return data;
  },

  async listPackages(
    params?: QueryPackageDto,
  ): Promise<PaginatedDataResponse<TryoutPackage>> {
    const { data } = await api.get<PaginatedDataResponse<TryoutPackage>>(
      '/tryouts/packages',
      { params },
    );
    return data;
  },
  async getPackage(id: number): Promise<TryoutPackageDetail> {
    const { data } = await api.get<TryoutPackageDetail>(
      `/tryouts/packages/${id}`,
    );
    return data;
  },
  async createPackage(dto: CreatePackageDto): Promise<TryoutPackage> {
    const { data } = await api.post<TryoutPackage>('/tryouts/packages', dto);
    return data;
  },
  async updatePackage(
    id: number,
    dto: UpdatePackageDto,
  ): Promise<TryoutPackage> {
    const { data } = await api.patch<TryoutPackage>(
      `/tryouts/packages/${id}`,
      dto,
    );
    return data;
  },
  async removePackage(id: number): Promise<MessageResponse> {
    const { data } = await api.delete<MessageResponse>(`/tryouts/packages/${id}`);
    return data;
  },
  async startFromPackage(packageId: number): Promise<UserTryoutAttempt> {
    const { data } = await api.post<UserTryoutAttempt>(
      `/tryouts/packages/${packageId}/start`,
    );
    return data;
  },
  async getLeaderboard(
    packageId: number,
    params?: QueryLeaderboardDto,
  ): Promise<LeaderboardResponse> {
    const { data } = await api.get<LeaderboardResponse>(
      `/tryouts/packages/${packageId}/leaderboard`,
      { params },
    );
    return data;
  },

  // Subtests
  async listSubtests(packageId: number): Promise<TryoutSubtest[]> {
    const { data } = await api.get<TryoutSubtest[]>(
      `/tryouts/packages/${packageId}/subtests`,
    );
    return data;
  },
  async createSubtest(
    packageId: number,
    dto: CreateSubtestDto,
  ): Promise<TryoutSubtest> {
    const { data } = await api.post<TryoutSubtest>(
      `/tryouts/packages/${packageId}/subtests`,
      dto,
    );
    return data;
  },
  async updateSubtest(id: number, dto: UpdateSubtestDto): Promise<TryoutSubtest> {
    const { data } = await api.patch<TryoutSubtest>(
      `/tryouts/subtests/${id}`,
      dto,
    );
    return data;
  },
  async removeSubtest(id: number): Promise<MessageResponse> {
    const { data } = await api.delete<MessageResponse>(`/tryouts/subtests/${id}`);
    return data;
  },

  // Questions & Options
  async listQuestions(subtestId: number): Promise<SanitizedTryoutQuestion[]> {
    const { data } = await api.get<SanitizedTryoutQuestion[]>(
      `/tryouts/subtests/${subtestId}/questions`,
    );
    return data;
  },
  async createQuestion(
    subtestId: number,
    dto: CreateQuestionDto,
  ): Promise<TryoutQuestion> {
    const { data } = await api.post<TryoutQuestion>(
      `/tryouts/subtests/${subtestId}/questions`,
      dto,
    );
    return data;
  },
  async updateQuestion(
    id: number,
    dto: UpdateQuestionDto,
  ): Promise<TryoutQuestion> {
    const { data } = await api.patch<TryoutQuestion>(
      `/tryouts/questions/${id}`,
      dto,
    );
    return data;
  },
  async removeQuestion(id: number): Promise<MessageResponse> {
    const { data } = await api.delete<MessageResponse>(`/tryouts/questions/${id}`);
    return data;
  },
  async updateOption(id: number, dto: UpdateOptionDto): Promise<TryoutOption> {
    const { data } = await api.patch<TryoutOption>(`/tryouts/options/${id}`, dto);
    return data;
  },
};

export const attemptService = {
  async start(dto: StartAttemptDto): Promise<UserTryoutAttempt> {
    const { data } = await api.post<UserTryoutAttempt>('/attempts/start', dto);
    return data;
  },
  async myAttempts(params?: {
    page?: number;
    limit?: number;
  }): Promise<PaginatedDataResponse<AttemptListItem>> {
    const { data } = await api.get<PaginatedDataResponse<AttemptListItem>>(
      '/attempts/my-attempts',
      { params },
    );
    return data;
  },
  async getById(id: number): Promise<AttemptDetailResponse> {
    const { data } = await api.get<AttemptDetailResponse>(`/attempts/${id}`);
    return data;
  },
  async getExam(id: number): Promise<AttemptExamResponse> {
    const { data } = await api.get<AttemptExamResponse>(`/attempts/${id}/exam`);
    return data;
  },
  async saveAnswer(
    attemptId: number,
    dto: SaveAnswerDto,
  ): Promise<UserTryoutAnswer> {
    const { data } = await api.post<UserTryoutAnswer>(
      `/attempts/${attemptId}/answers`,
      dto,
    );
    return data;
  },
  async getAnswers(attemptId: number): Promise<UserTryoutAnswer[]> {
    const { data } = await api.get<UserTryoutAnswer[]>(
      `/attempts/${attemptId}/answers`,
    );
    return data;
  },
  async submit(attemptId: number): Promise<UserTryoutAttempt> {
    const { data } = await api.post<UserTryoutAttempt>(
      `/attempts/${attemptId}/submit`,
    );
    return data;
  },
  async getReview(attemptId: number): Promise<AttemptReviewResponse> {
    const { data } = await api.get<AttemptReviewResponse>(
      `/attempts/${attemptId}/review`,
    );
    return data;
  },
};
