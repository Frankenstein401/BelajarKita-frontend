/**
 * BelajarKita: Standalone Frontend TypeScript Contract
 *
 * Target: React + Vite (TypeScript SPA)
 * Zero external dependencies: no imports from `src/generated/prisma/` or `node_modules`.
 * Verify compilation with: `bun x tsc --noEmit --ignoreConfig --strict docs/FRONTEND_TYPES.ts`
 *
 * Notes:
 * - Dates serialize from NestJS/Prisma as ISO-8601 strings (`string`).
 * - Prisma `Decimal` (`CoinWallet.balance`) serializes as a JSON `string` (e.g. `"0"`, `"150.5"`).
 * - `User.status` is a `boolean` in `prisma/schema.prisma` (there is no `UserStatus` enum).
 * - `TryoutAttemptStatus` is the exact Prisma enum name (`AttemptStatus` is exported as an alias).
 */

// ============================================================================
// 1. Enums & Union Constants (matching prisma/schema.prisma)
// ============================================================================

export type Role = 'USER' | 'ADMIN';

/**
 * Matches `NotificationType` in `prisma/schema.prisma`.
 * Note: Includes `'DISCUSSION'`, does NOT include `'CHAT'`.
 */
export type NotificationType =
  | 'SYSTEM'
  | 'ANNOUNCEMENT'
  | 'COURSE'
  | 'TRYOUT'
  | 'TRANSACTION'
  | 'DISCUSSION';

export type CoinTransactionType =
  | 'TOPUP'
  | 'REWARD'
  | 'TRYOUT_FEE'
  | 'PURCHASE'
  | 'DEDUCTION'
  | 'REFUND';

export type PaymentStatus =
  | 'PENDING'
  | 'SUCCESS'
  | 'FAILED'
  | 'EXPIRED'
  | 'CANCELLED';

export type MembershipPlanType = 'INDIVIDUAL' | 'GROUP';

export type LessonBlockType = 'TEXT' | 'IMAGE' | 'VIDEO' | 'CODE' | 'CALLOUT';

export type QuestionType =
  | 'MULTIPLE_CHOICE'
  | 'COMPLEX_MULTIPLE_CHOICE'
  | 'ESSAY';

/**
 * Exact enum name in `prisma/schema.prisma`.
 */
export type TryoutAttemptStatus = 'ONGOING' | 'SUBMITTED' | 'EVALUATED';

/**
 * Convenience alias for `TryoutAttemptStatus`.
 * Note: `prisma/schema.prisma` names this enum `TryoutAttemptStatus`,
 * and `User.status` is `boolean` (no `UserStatus` enum exists).
 */
export type AttemptStatus = TryoutAttemptStatus;

export type DiscussionCategory =
  | 'GENERAL'
  | 'TRYOUT_QUESTION'
  | 'COURSE_LESSON';

export const PRESET_AVATAR_STYLES = [
  'bottts',
  'adventurer',
  'lorelei',
  'thumbs',
  'notionists',
  'pixel-art',
] as const;

export type PresetAvatarStyle = (typeof PRESET_AVATAR_STYLES)[number];

// ============================================================================
// 2. Standard API Error & Wrapper Types
// ============================================================================

/**
 * Standard NestJS HTTP exception payload.
 * Global `ValidationPipe` returns `message: string[]`, whereas domain exceptions
 * return `message: string`.
 */
export interface ApiErrorResponse {
  statusCode: number;
  message: string | string[];
  error?: string;
}

/**
 * Used by: `GET /user`, `GET /tryouts/programs`, `GET /tryouts/packages`,
 * `GET /attempts/my-attempts`, `GET /notifications`, `GET /discussions`.
 */
export interface PaginatedDataResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/**
 * Used by: `GET /wallet/transactions`, `GET /coin-packages/admin`,
 * `GET /memberships/admin`. (Does NOT include `totalPages`.)
 */
export interface PaginatedItemsResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

/**
 * Used by: `GET /courses`. Exposes both `data` and `items` aliases without `totalPages`.
 */
export interface CourseListResponse {
  data: Course[];
  items: Course[];
  total: number;
  page: number;
  limit: number;
}

export interface SuccessResponse {
  success: boolean;
}

export interface MessageResponse {
  message: string;
}

// ============================================================================
// 3. Auth & User Entities / Responses
// ============================================================================

export interface UserProfile {
  id: number;
  uuid: string;
  userId: number;
  fullName: string;
  avatarUrl: string | null;
  noHandphone: string | null;
  bio: string | null;
  gradeLevel: string | null;
  reputationPoints: number;
  schoolName: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface CoinWallet {
  id: number;
  uuid: string;
  userId: number;
  /** Prisma `@db.Decimal(12, 2)` serializes as a JSON string (e.g. `"0"`, `"150.5"`). */
  balance: string;
  lockedBalance: number;
  createdAt: string;
  updatedAt: string;
}

export interface CoinTransaction {
  id: number;
  uuid: string;
  walletId: number;
  amount: number;
  transactionType: CoinTransactionType;
  description: string | null;
  createdAt: string;
}

export interface AuthUserSummary {
  id: number;
  uuid: string;
  username: string;
  email: string;
  role: Role;
  profile: {
    fullName: string;
    avatarUrl: string | null;
    gradeLevel?: string | null;
    schoolName?: string | null;
    reputationPoints: number;
  } | null;
  wallet: {
    /** Prisma Decimal serialized as string */
    balance: string;
    lockedBalance: number;
  } | null;
}

export interface AuthResponse {
  message: string;
  accessToken: string;
  user: AuthUserSummary;
}

export interface UserAccount {
  id: number;
  uuid: string;
  username: string;
  email: string;
  role: Role;
  status: boolean;
  createdAt: string;
  profile: UserProfile | null;
  wallet: CoinWallet | null;
}

export type AuthMeResponse = UserAccount;

/**
 * Returned by `GET /user/:id` (Admin).
 * Warning: backend currently returns full Prisma `User` including `passwordHash`.
 */
export interface AdminUserDetail extends UserAccount {
  passwordHash: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface PublicUserProfile {
  uuid: string;
  username: string;
  role: Role;
  createdAt: string;
  profile: {
    fullName: string;
    avatarUrl: string | null;
    bio: string | null;
    gradeLevel: string | null;
    schoolName: string | null;
    reputationPoints: number;
  } | null;
}

export interface UpdateProfileResponse {
  message: string;
  profile: UserProfile;
}

export interface UpdateAvatarResponse {
  message: string;
  avatarUrl: string | null;
}

export interface ChangeEmailResponse {
  message: string;
  user: {
    id: number;
    uuid: string;
    email: string;
  };
}

export interface AddReputationResponse {
  message: string;
  currentReputationPoints: number;
}

export interface AdminCreatedUserResponse {
  id: number;
  uuid: string;
  username: string;
  email: string;
  role: Role;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// 4. Wallet, Coin Package & Membership Entities / Responses
// ============================================================================

export interface WalletTopUpResponse {
  wallet: CoinWallet;
  transaction: CoinTransaction;
}

export interface TransferLockedCoinResponse {
  sourceWallet: CoinWallet;
  targetWallet: CoinWallet;
  transaction: CoinTransaction;
}

export interface CoinPackage {
  id: number;
  uuid: string;
  packageName: string;
  coinAmount: number;
  priceIdr: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface TopUpPayment {
  id: number;
  uuid: string;
  walletId: number;
  packageId: number;
  paymentGatewayRef: string | null;
  paymentMethod: string | null;
  totalPrice: number;
  paymentUrl: string | null;
  status: PaymentStatus;
  paidAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface MembershipPlan {
  id: number;
  uuid: string;
  planName: string;
  planType: MembershipPlanType;
  maxMembers: number;
  durationDays: number;
  priceIdr: number;
  bonusCoinPerMember: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

// ============================================================================
// 5. LMS Courses, Modules, Lessons, Blocks & Progress
// ============================================================================

export interface Course {
  id: number;
  uuid: string;
  title: string;
  slug: string;
  description: string;
  category: string;
  thumbnailUrl: string | null;
  level: string;
  isFree: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface CourseModule {
  id: number;
  uuid: string;
  courseId: number;
  title: string;
  orderIndex: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface LessonMaterial {
  id: number;
  uuid: string;
  moduleId: number;
  title: string;
  slug: string;
  estimatedReadMinutes: number;
  orderIndex: number;
  isPreviewFree: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface CourseModuleWithLessons extends CourseModule {
  lessons: LessonMaterial[];
}

export interface CourseDetail extends Course {
  modules: CourseModuleWithLessons[];
}

export interface LessonContentBlock {
  id: number;
  uuid: string;
  lessonId: number;
  blockType: LessonBlockType;
  textContent: string | null;
  mediaUrl: string | null;
  caption: string | null;
  orderIndex: number;
  createdAt: string;
  updatedAt: string;
}

export interface LessonDetail extends LessonMaterial {
  blocks: LessonContentBlock[];
}

export interface UserLessonProgress {
  id: number;
  uuid: string;
  userId: number;
  lessonId: number;
  isCompleted: boolean;
  lastWatchedSecond: number;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CourseProgressSummary {
  courseId: number;
  totalLessons: number;
  completedLessons: number;
  /** Integer percentage clamped to [0, 100]. */
  percentage: number;
  isCompleted: boolean;
}

// ============================================================================
// 6. CBT Tryout & Attempt Entities / Responses
// ============================================================================

export interface LearningProgram {
  id: number;
  uuid: string;
  name: string;
  slug: string;
  description: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface TryoutPackage {
  id: number;
  uuid: string;
  programId: number;
  title: string;
  description: string;
  totalDurationMinutes: number;
  isFree: boolean;
  startTime: string | null;
  endTime: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface TryoutSubtest {
  id: number;
  uuid: string;
  packageId: number;
  subtestName: string;
  durationMinutes: number;
  questionCount: number;
  orderIndex: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface TryoutPackageDetail extends TryoutPackage {
  program: LearningProgram;
  subtests: TryoutSubtest[];
}

export interface TryoutOption {
  id: number;
  uuid: string;
  questionId: number;
  optionLabel: string;
  optionText: string;
  imageUrl: string | null;
  isCorrect: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

/** Option shape exposed during active exam / public question preview (no `isCorrect`). */
export type SanitizedTryoutOption = Omit<TryoutOption, 'isCorrect'>;

export interface TryoutQuestion {
  id: number;
  uuid: string;
  subtestId: number;
  questionText: string;
  imageUrl: string | null;
  questionType: QuestionType;
  explanationText: string | null;
  difficultyWeight: number;
  orderIndex: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  options: TryoutOption[];
}

/** Question shape exposed during active exam / public preview (no `explanationText` or `options[].isCorrect`). */
export interface SanitizedTryoutQuestion
  extends Omit<TryoutQuestion, 'explanationText' | 'options'> {
  options: SanitizedTryoutOption[];
}

export interface UserTryoutAttempt {
  id: number;
  uuid: string;
  userId: number;
  packageId: number;
  status: TryoutAttemptStatus;
  totalScore: number;
  totalCorrect: number;
  totalWrong: number;
  startedAt: string;
  finishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UserTryoutAnswer {
  id: number;
  uuid: string;
  attemptId: number;
  questionId: number;
  selectedOptionId: number | null;
  isDoubtful: boolean;
  isCorrect: boolean;
  answeredAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface AttemptListItem extends UserTryoutAttempt {
  tryoutPackage: {
    id: number;
    uuid: string;
    title: string;
    totalDurationMinutes: number;
  };
}

export interface ExamSubtest<Q = SanitizedTryoutQuestion> extends TryoutSubtest {
  questions: Q[];
}

export interface AttemptDetailResponse extends UserTryoutAttempt {
  /** Included only when `status === 'ONGOING'`. */
  remainingSeconds?: number;
  tryoutPackage: TryoutPackage & {
    subtests: Array<ExamSubtest<SanitizedTryoutQuestion | TryoutQuestion>>;
  };
}

export interface AttemptExamResponse {
  id: number;
  uuid: string;
  userId: number;
  packageId: number;
  status: TryoutAttemptStatus;
  startedAt: string;
  remainingSeconds: number;
  tryoutPackage: TryoutPackage & {
    subtests: Array<ExamSubtest<SanitizedTryoutQuestion>>;
  };
  subtests: Array<ExamSubtest<SanitizedTryoutQuestion>>;
}

export interface AttemptReviewAnswer extends UserTryoutAnswer {
  selectedOption: TryoutOption | null;
  question: TryoutQuestion;
}

export interface AttemptReviewResponse extends UserTryoutAttempt {
  tryoutPackage: TryoutPackage;
  answers: AttemptReviewAnswer[];
}

export interface LeaderboardEntry {
  rank: number;
  attemptId: number;
  userId: number;
  username: string;
  totalScore: number;
  totalCorrect: number;
  totalWrong: number;
  durationSeconds: number;
  durationMs: number;
  startedAt: string;
  finishedAt: string | null;
}

/**
 * Used by `GET /tryouts/packages/:id/leaderboard`. Exposes both `data` and `rankings` aliases.
 */
export interface LeaderboardResponse {
  data: LeaderboardEntry[];
  rankings: LeaderboardEntry[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// ============================================================================
// 7. Notifications, Discussion Q&A, and Global Chat Entities / Responses
// ============================================================================

export interface UserNotification {
  id: number;
  uuid: string;
  recipientId: number;
  title: string;
  message: string;
  notificationType: NotificationType;
  targetUrl: string | null;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
}

export interface UnreadCountResponse {
  unreadCount: number;
}

export interface MarkAllReadResponse {
  message: string;
  updatedCount: number;
}

export interface DiscussionAuthorSummary {
  id: number;
  uuid: string;
  username: string;
  profile: {
    fullName: string;
    avatarUrl: string | null;
    reputationPoints: number;
  } | null;
}

export interface DiscussionThreadBase {
  id: number;
  uuid: string;
  authorId: number;
  title: string;
  content: string;
  category: DiscussionCategory;
  tryoutQuestionId: number | null;
  lessonId: number | null;
  bountyCoins: number;
  isResolved: boolean;
  bestReplyId: number | null;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
  author: DiscussionAuthorSummary;
}

export interface DiscussionThreadSummary extends DiscussionThreadBase {
  _count: {
    replies: number;
  };
}

export interface DiscussionLinkedQuestion {
  id: number;
  uuid: string;
  subtestId: number;
  questionText: string;
  imageUrl: string | null;
  questionType: QuestionType;
}

export interface DiscussionLinkedLesson {
  id: number;
  uuid: string;
  moduleId: number;
  title: string;
  slug: string;
  estimatedReadMinutes: number;
  isPreviewFree: boolean;
}

export interface DiscussionReply {
  id: number;
  uuid: string;
  threadId: number;
  authorId: number;
  parentReplyId: number | null;
  content: string;
  isBestAnswer: boolean;
  upvoteCount: number;
  createdAt: string;
  updatedAt: string;
  author: DiscussionAuthorSummary;
}

export interface DiscussionReplyNode extends DiscussionReply {
  childReplies: DiscussionReplyNode[];
}

export interface DiscussionThreadDetail extends DiscussionThreadBase {
  tryoutQuestion: DiscussionLinkedQuestion | null;
  lesson: DiscussionLinkedLesson | null;
  replies: DiscussionReplyNode[];
}

export interface VoteReplyResponse {
  voted: boolean;
  upvoteCount: number;
}

export interface BestAnswerResponse {
  message: string;
  threadId: number;
  bestReplyId: number;
  bountyCoinsAwarded: number;
  reputationAwarded: number;
}

export interface DeleteDiscussionResponse {
  message: string;
  id: number;
  unlockedBountyCoins: number;
}

export interface ChatSenderSummary {
  id: number;
  uuid: string;
  username: string;
  role: Role;
  profile: {
    fullName: string;
    avatarUrl: string | null;
    reputationPoints: number;
  } | null;
}

export interface ChatReplyPreview {
  id: number;
  uuid: string;
  message: string;
  sender: ChatSenderSummary;
}

export interface ChatMessageItem {
  id: number;
  uuid: string;
  room: string;
  message: string;
  senderId: number;
  replyToId: number | null;
  createdAt: string;
  sender: ChatSenderSummary;
  /** `null` if no parent message or if the replied-to message was soft-deleted. */
  replyTo: ChatReplyPreview | null;
}

export interface ChatMessagesResponse {
  room: string;
  data: ChatMessageItem[];
  hasMore: boolean;
}

export interface DeleteChatMessageResponse {
  message: string;
  id: number;
  uuid: string;
  room: string;
}

// ============================================================================
// 8. Request DTOs (all 12 modules)
// ============================================================================

// --- Auth ---
export interface RegisterDto {
  /** Min length 3 */
  username: string;
  email: string;
  /** Min length 6 */
  password: string;
  /** Defaults to `username` if omitted/blank */
  fullName?: string;
}

export interface LoginDto {
  /** Username or email */
  identifier: string;
  password: string;
}

// --- User ---
export interface UpdateProfileDto {
  fullName?: string;
  noHandphone?: string;
  /** Max length 500 */
  bio?: string;
  gradeLevel?: string;
  schoolName?: string;
}

export interface UpdateAvatarDto {
  avatarUrl?: string;
  presetStyle?: PresetAvatarStyle;
  presetSeed?: string;
}

export interface ChangePasswordDto {
  currentPassword: string;
  /** Min length 6 */
  newPassword: string;
}

export interface ChangeEmailDto {
  newEmail: string;
  password: string;
}

export interface AddReputationDto {
  /** Integer (positive, zero, or negative) */
  points: number;
}

/**
 * WARNING: Backend `CreateUserDto` currently lacks `class-validator` decorators,
 * so global `ValidationPipe({ forbidNonWhitelisted: true })` rejects these properties with 400.
 * Use `POST /auth/register` (`RegisterDto`) for creating users.
 */
export interface CreateUserDto {
  username: string;
  email: string;
  password: string;
  role?: Role;
}

// --- Wallet ---
export interface TopUpWalletDto {
  /** Integer 1..2147483647 */
  amount: number;
  description?: string;
}

export interface LockCoinDto {
  /** Integer 1..2147483647 */
  amount: number;
}

export interface UnlockCoinDto {
  /** Integer 1..2147483647 */
  amount: number;
}

export interface TransferLockedCoinDto {
  targetWalletUuid: string;
  /** Integer 1..2147483647 */
  amount: number;
  description?: string;
}

export interface QueryTransactionDto {
  /** Integer >= 1 (default 1) */
  page?: number;
  /** Integer >= 1 (default 10) */
  limit?: number;
  type?: CoinTransactionType;
}

// --- Coin Package ---
export interface CreateCoinPackageDto {
  /** Max length 100 */
  packageName: string;
  /** Integer >= 1 */
  coinAmount: number;
  /** Integer >= 0 */
  priceIdr: number;
  isActive?: boolean;
}

export type UpdateCoinPackageDto = Partial<CreateCoinPackageDto>;

export interface QueryCoinPackageDto {
  search?: string;
  isActive?: boolean;
  page?: number;
  limit?: number;
}

// --- Membership Plan ---
export interface CreateMembershipPlanDto {
  /** Max length 100 */
  planName: string;
  planType?: MembershipPlanType;
  /** Integer >= 1 (default 1) */
  maxMembers?: number;
  /** Integer >= 1 (default 30) */
  durationDays?: number;
  /** Integer >= 0 */
  priceIdr: number;
  /** Integer >= 0 (default 0) */
  bonusCoinPerMember?: number;
  isActive?: boolean;
}

export type UpdateMembershipPlanDto = Partial<CreateMembershipPlanDto>;

export interface QueryMembershipPlanDto {
  search?: string;
  planType?: MembershipPlanType;
  isActive?: boolean;
  page?: number;
  limit?: number;
}

// --- Course & Module ---
export interface CreateCourseDto {
  /** Max length 255 */
  title: string;
  /** Optional kebab-case slug (`^[a-z0-9]+(?:-[a-z0-9]+)*$`) */
  slug?: string;
  description: string;
  /** Max length 100 */
  category: string;
  /** Max length 50 */
  level: string;
  isFree?: boolean;
  thumbnailUrl?: string;
}

export type UpdateCourseDto = Partial<CreateCourseDto>;

export interface QueryCourseDto {
  search?: string;
  category?: string;
  level?: string;
  isFree?: boolean;
  page?: number;
  limit?: number;
}

export interface CreateModuleDto {
  /** Max length 255 */
  title: string;
  /** Integer >= 0 */
  orderIndex?: number;
}

export interface UpdateModuleDto {
  /** Max length 255 */
  title?: string;
  /** Integer >= 0 */
  orderIndex?: number;
}

export interface ReorderModulesDto {
  /** Non-empty array of unique module IDs belonging to the course */
  orderedIds: number[];
}

// --- Lesson, Content Block & Progress ---
export interface CreateLessonDto {
  title: string;
  slug?: string;
  /** Integer >= 0 (default 0) */
  estimatedReadMinutes?: number;
  /** Integer >= 0 */
  orderIndex?: number;
  isPreviewFree?: boolean;
}

export type UpdateLessonDto = Partial<CreateLessonDto>;

export interface CreateBlockDto {
  blockType: LessonBlockType;
  /** Required for `TEXT`, `CODE`, and `CALLOUT` */
  textContent?: string;
  /** Required for `IMAGE` and `VIDEO` */
  mediaUrl?: string;
  caption?: string;
  /** Integer >= 0 */
  orderIndex?: number;
}

/** Discriminated helper representing the polymorphic `@ValidateIf` rules of `CreateBlockDto`. */
export type CreateBlockInput =
  | {
      blockType: 'TEXT' | 'CODE' | 'CALLOUT';
      textContent: string;
      mediaUrl?: string;
      caption?: string;
      orderIndex?: number;
    }
  | {
      blockType: 'IMAGE' | 'VIDEO';
      mediaUrl: string;
      textContent?: string;
      caption?: string;
      orderIndex?: number;
    };

export interface UpdateBlockDto {
  textContent?: string;
  mediaUrl?: string;
  caption?: string;
  orderIndex?: number;
}

export interface ReorderBlocksDto {
  /** Non-empty array of unique block IDs belonging to the lesson */
  orderedIds: number[];
}

export interface TrackProgressDto {
  /** Integer >= 0 */
  lastWatchedSecond: number;
}

// --- Tryout & CBT ---
export interface CreateProgramDto {
  name: string;
  slug?: string;
  description?: string;
  isActive?: boolean;
}

export type UpdateProgramDto = Partial<CreateProgramDto>;

export interface CreatePackageDto {
  /** Positive integer */
  programId: number;
  title: string;
  description: string;
  /** Integer >= 1 */
  totalDurationMinutes: number;
  isFree?: boolean;
  /** ISO-8601 date string */
  startTime?: string;
  /** ISO-8601 date string */
  endTime?: string;
  isActive?: boolean;
}

export type UpdatePackageDto = Partial<CreatePackageDto>;

export interface QueryPackageDto {
  programId?: number;
  programSlug?: string;
  isFree?: boolean;
  isActive?: boolean;
  page?: number;
  limit?: number;
}

export interface CreateSubtestDto {
  subtestName: string;
  /** Integer >= 1 */
  durationMinutes: number;
  /** Integer >= 0 (default 0) */
  questionCount?: number;
  /** Integer >= 0 (default 0) */
  orderIndex?: number;
}

export type UpdateSubtestDto = Partial<CreateSubtestDto>;

export interface CreateOptionItemDto {
  optionLabel: string;
  optionText: string;
  imageUrl?: string;
  isCorrect?: boolean;
}

export interface CreateQuestionDto {
  questionText: string;
  imageUrl?: string;
  questionType?: QuestionType;
  explanationText?: string;
  /** Number >= 0 (default 1.0) */
  difficultyWeight?: number;
  /** Integer >= 0 (default 0) */
  orderIndex?: number;
  /** Minimum 1 option required (even for `ESSAY`). */
  options: CreateOptionItemDto[];
}

export interface UpdateQuestionDto {
  questionText?: string;
  imageUrl?: string;
  questionType?: QuestionType;
  explanationText?: string;
  difficultyWeight?: number;
  orderIndex?: number;
}

export interface UpdateOptionDto {
  optionLabel?: string;
  optionText?: string;
  imageUrl?: string;
  isCorrect?: boolean;
}

export interface QueryLeaderboardDto {
  page?: number;
  limit?: number;
}

// --- Attempt ---
export interface StartAttemptDto {
  packageId: number;
}

export interface SaveAnswerDto {
  questionId: number;
  /** Pass `null` to clear a previously selected option. */
  selectedOptionId?: number | null;
  isDoubtful?: boolean;
}

// --- Notification ---
export interface QueryNotificationDto {
  unreadOnly?: boolean;
  /** Integer 1..1000000 (default 1) */
  page?: number;
  /** Integer 1..2147483647 (silently clamped to max 100 in service) */
  limit?: number;
}

// --- Discussion ---
export interface QueryDiscussionDto {
  category?: DiscussionCategory;
  /** Integer 1..2147483647 */
  tryoutQuestionId?: number;
  /** Integer 1..2147483647 */
  lessonId?: number;
  search?: string;
  isResolved?: boolean;
  /** Integer 1..1000000 (default 1) */
  page?: number;
  /** Integer 1..2147483647 (silently clamped to max 100 in service) */
  limit?: number;
}

export interface CreateDiscussionDto {
  /** Max length 191 */
  title: string;
  content: string;
  category?: DiscussionCategory;
  /** Integer 1..2147483647. Required for `TRYOUT_QUESTION`, forbidden for `GENERAL` and `COURSE_LESSON` */
  tryoutQuestionId?: number | null;
  /** Integer 1..2147483647. Required for `COURSE_LESSON`, forbidden for `GENERAL` and `TRYOUT_QUESTION` */
  lessonId?: number | null;
  /** Integer 0..2147483647 (default 0). Locked from wallet atomically on creation. */
  bountyCoins?: number;
}

export interface CreateReplyDto {
  content: string;
  /** Integer 1..2147483647 */
  parentReplyId?: number | null;
}

// --- Chat (REST) ---
export interface QueryChatMessagesDto {
  /** Defaults to `'GLOBAL'`, max length 191 */
  room?: string;
  /** Integer 1..100 (default 50). Enforced with `@Max(100)` (400 if > 100). */
  limit?: number;
  /** Cursor ID (`id < beforeId`, 1..2147483647) for fetching older messages */
  beforeId?: number;
}

export interface SendChatMessageDto {
  /** Defaults to `'GLOBAL'`, max length 191 */
  room?: string;
  message: string;
  /** Integer 1..2147483647 (must belong to the same `room`) */
  replyToId?: number | null;
}

// ============================================================================
// 9. Socket.IO `/chat` Namespace Event & Ack Types
// ============================================================================

export interface JoinRoomPayload {
  room?: string;
}

export interface SendSocketMessagePayload {
  room?: string;
  message: string;
  replyToId?: number | null;
}

export interface TypingPayload {
  room?: string;
  isTyping?: boolean;
}

export type ChatSocketAckOk<T extends Record<string, unknown>> = {
  status: 'ok';
} & T;

export interface ChatSocketAckError {
  status: 'error';
  message: string;
}

export type ChatSocketAck<T extends Record<string, unknown>> =
  | ChatSocketAckOk<T>
  | ChatSocketAckError;

export interface JoinedRoomEvent {
  room: string;
}

export interface ChatMessageDeletedPayload {
  id: number;
  uuid: string;
  room: string;
}

export interface UserTypingEvent {
  userId: number;
  uuid: string;
  username: string;
  room: string;
  isTyping: boolean;
}

export interface ChatSocketErrorEvent {
  message: string;
}

/**
 * Typed interface compatible with `Socket<ServerToClientEvents, ClientToServerEvents>`
 * from `socket.io-client`.
 */
export interface ClientToServerEvents {
  joinRoom: (
    payload: JoinRoomPayload,
    ack?: (response: ChatSocketAck<{ room: string }>) => void,
  ) => void;
  sendMessage: (
    payload: SendSocketMessagePayload,
    ack?: (response: ChatSocketAck<{ data: ChatMessageItem }>) => void,
  ) => void;
  typing: (
    payload: TypingPayload,
    ack?: (response: ChatSocketAck<{ room: string; isTyping: boolean }>) => void,
  ) => void;
}

export interface ServerToClientEvents {
  joinedRoom: (payload: JoinedRoomEvent) => void;
  newMessage: (payload: ChatMessageItem) => void;
  messageDeleted: (payload: ChatMessageDeletedPayload) => void;
  userTyping: (payload: UserTypingEvent) => void;
  error: (payload: ChatSocketErrorEvent) => void;
}
