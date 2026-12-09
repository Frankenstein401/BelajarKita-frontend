import { api } from '@/lib/api';
import type {
  BestAnswerResponse,
  ChatMessageItem,
  ChatMessagesResponse,
  CreateDiscussionDto,
  CreateReplyDto,
  DeleteChatMessageResponse,
  DeleteDiscussionResponse,
  DiscussionReply,
  DiscussionThreadBase,
  DiscussionThreadDetail,
  DiscussionThreadSummary,
  MarkAllReadResponse,
  PaginatedDataResponse,
  QueryChatMessagesDto,
  QueryDiscussionDto,
  QueryNotificationDto,
  SendChatMessageDto,
  UnreadCountResponse,
  UserNotification,
  VoteReplyResponse,
} from '@/types/api';

export const discussionService = {
  async list(
    params?: QueryDiscussionDto,
  ): Promise<PaginatedDataResponse<DiscussionThreadSummary>> {
    const { data } = await api.get<PaginatedDataResponse<DiscussionThreadSummary>>(
      '/discussions',
      { params },
    );
    return data;
  },
  async getById(id: number): Promise<DiscussionThreadDetail> {
    const { data } = await api.get<DiscussionThreadDetail>(`/discussions/${id}`);
    return data;
  },
  async create(dto: CreateDiscussionDto): Promise<DiscussionThreadBase> {
    const { data } = await api.post<DiscussionThreadBase>('/discussions', dto);
    return data;
  },
  async createReply(
    threadId: number,
    dto: CreateReplyDto,
  ): Promise<DiscussionReply> {
    const { data } = await api.post<DiscussionReply>(
      `/discussions/${threadId}/replies`,
      dto,
    );
    return data;
  },
  async toggleVote(replyId: number): Promise<VoteReplyResponse> {
    const { data } = await api.post<VoteReplyResponse>(
      `/discussions/replies/${replyId}/vote`,
    );
    return data;
  },
  async selectBestAnswer(
    threadId: number,
    replyId: number,
  ): Promise<BestAnswerResponse> {
    const { data } = await api.post<BestAnswerResponse>(
      `/discussions/${threadId}/best-answer/${replyId}`,
    );
    return data;
  },
  async remove(threadId: number): Promise<DeleteDiscussionResponse> {
    const { data } = await api.delete<DeleteDiscussionResponse>(
      `/discussions/${threadId}`,
    );
    return data;
  },
};

export const chatService = {
  async getMessages(params?: QueryChatMessagesDto): Promise<ChatMessagesResponse> {
    const { data } = await api.get<ChatMessagesResponse>('/chat/messages', {
      params,
    });
    return data;
  },
  async sendMessage(dto: SendChatMessageDto): Promise<ChatMessageItem> {
    const { data } = await api.post<ChatMessageItem>('/chat/messages', dto);
    return data;
  },
  async deleteMessage(id: number): Promise<DeleteChatMessageResponse> {
    const { data } = await api.delete<DeleteChatMessageResponse>(
      `/chat/messages/${id}`,
    );
    return data;
  },
};

export const notificationService = {
  async list(
    params?: QueryNotificationDto,
  ): Promise<PaginatedDataResponse<UserNotification>> {
    const { data } = await api.get<PaginatedDataResponse<UserNotification>>(
      '/notifications',
      { params },
    );
    return data;
  },
  async getUnreadCount(): Promise<UnreadCountResponse> {
    const { data } = await api.get<UnreadCountResponse>(
      '/notifications/unread-count',
    );
    return data;
  },
  async markRead(id: number): Promise<UserNotification> {
    const { data } = await api.patch<UserNotification>(`/notifications/${id}/read`);
    return data;
  },
  async markAllRead(): Promise<MarkAllReadResponse> {
    const { data } = await api.patch<MarkAllReadResponse>(
      '/notifications/read-all',
    );
    return data;
  },
};
