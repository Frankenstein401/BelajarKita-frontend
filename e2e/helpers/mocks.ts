import type { Page, Route, WebSocketRoute } from 'playwright-core';
import { E2E_CONFIG } from './env.ts';

export interface MockUserRecord {
  id: number;
  uuid: string;
  username: string;
  email: string;
  password: string;
  passwordHash: string;
  role: 'USER' | 'ADMIN';
  status: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  profile: {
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
  };
  wallet: {
    id: number;
    uuid: string;
    userId: number;
    balance: string;
    lockedBalance: number;
    createdAt: string;
    updatedAt: string;
  };
}

export interface MockCourseBlock {
  id: number;
  uuid: string;
  lessonId: number;
  blockType: 'TEXT' | 'IMAGE' | 'VIDEO' | 'CODE' | 'CALLOUT';
  textContent: string | null;
  mediaUrl: string | null;
  caption: string | null;
  orderIndex: number;
  createdAt: string;
  updatedAt: string;
}

export interface MockCourseLesson {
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
  blocks: MockCourseBlock[];
}

export interface MockCourseModule {
  id: number;
  uuid: string;
  courseId: number;
  title: string;
  orderIndex: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  lessons: MockCourseLesson[];
}

export interface MockCourse {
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
  modules: MockCourseModule[];
}

export interface MockTryoutOption {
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

export interface MockTryoutQuestion {
  id: number;
  uuid: string;
  subtestId: number;
  questionText: string;
  imageUrl: string | null;
  questionType: 'MULTIPLE_CHOICE' | 'COMPLEX_MULTIPLE_CHOICE' | 'ESSAY';
  explanationText: string | null;
  difficultyWeight: number;
  orderIndex: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  options: MockTryoutOption[];
}

export interface MockTryoutSubtest {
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
  questions: MockTryoutQuestion[];
}

export interface MockTryoutPackage {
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
  subtests: MockTryoutSubtest[];
}

export interface MockAttemptAnswer {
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

export interface MockAttempt {
  id: number;
  uuid: string;
  userId: number;
  packageId: number;
  status: 'ONGOING' | 'SUBMITTED' | 'EVALUATED';
  totalScore: number;
  totalCorrect: number;
  totalWrong: number;
  startedAt: string;
  finishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  answers: MockAttemptAnswer[];
}

export interface MockReply {
  id: number;
  uuid: string;
  threadId: number;
  authorId: number;
  parentReplyId: number | null;
  content: string;
  isBestAnswer: boolean;
  upvoteCount: number;
  votedByUserIds: number[];
  createdAt: string;
  updatedAt: string;
}

export interface MockDiscussion {
  id: number;
  uuid: string;
  authorId: number;
  title: string;
  content: string;
  category: 'GENERAL' | 'TRYOUT_QUESTION' | 'COURSE_LESSON';
  tryoutQuestionId: number | null;
  lessonId: number | null;
  bountyCoins: number;
  isResolved: boolean;
  bestReplyId: number | null;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  replies: MockReply[];
}

export interface MockChatMessage {
  id: number;
  uuid: string;
  room: string;
  message: string;
  senderId: number;
  replyToId: number | null;
  createdAt: string;
  deletedAt: string | null;
}

export interface MockNotification {
  id: number;
  uuid: string;
  recipientId: number;
  title: string;
  message: string;
  notificationType:
    | 'SYSTEM'
    | 'ANNOUNCEMENT'
    | 'COURSE'
    | 'TRYOUT'
    | 'TRANSACTION'
    | 'DISCUSSION';
  targetUrl: string | null;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
}

export interface MockTransaction {
  id: number;
  uuid: string;
  walletId: number;
  amount: number;
  transactionType:
    | 'TOPUP'
    | 'REWARD'
    | 'TRYOUT_FEE'
    | 'PURCHASE'
    | 'DEDUCTION'
    | 'REFUND';
  description: string | null;
  createdAt: string;
}

export interface MockDbState {
  nextId: number;
  users: MockUserRecord[];
  transactions: MockTransaction[];
  coinPackages: Array<{
    id: number;
    uuid: string;
    packageName: string;
    coinAmount: number;
    priceIdr: number;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
    deletedAt: string | null;
  }>;
  memberships: Array<{
    id: number;
    uuid: string;
    planName: string;
    planType: 'INDIVIDUAL' | 'GROUP';
    maxMembers: number;
    durationDays: number;
    priceIdr: number;
    bonusCoinPerMember: number;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
    deletedAt: string | null;
  }>;
  courses: MockCourse[];
  lessonProgress: Array<{
    id: number;
    uuid: string;
    userId: number;
    lessonId: number;
    isCompleted: boolean;
    lastWatchedSecond: number;
    completedAt: string | null;
    createdAt: string;
    updatedAt: string;
  }>;
  programs: Array<{
    id: number;
    uuid: string;
    name: string;
    slug: string;
    description: string | null;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
    deletedAt: string | null;
  }>;
  packages: MockTryoutPackage[];
  attempts: MockAttempt[];
  discussions: MockDiscussion[];
  chatMessages: MockChatMessage[];
  notifications: MockNotification[];
}

export interface ContractMockOverrides {
  force?: boolean;
  seedMutator?: (state: MockDbState) => void;
}

export interface ContractMockController {
  active: boolean;
  state: MockDbState | null;
  reset: () => void;
  broadcastMessage: (msg: {
    room?: string;
    message: string;
    senderId?: number;
    replyToId?: number | null;
  }) => void;
}

function nowIso(): string {
  return new Date().toISOString();
}

function createInitialMockDb(): MockDbState {
  const t0 = '2026-11-20T08:00:00.000Z';
  const t1 = '2026-11-21T09:00:00.000Z';

  const users: MockUserRecord[] = [
    {
      id: 1,
      uuid: '11111111-1111-4111-8111-111111111111',
      username: 'siti',
      email: 'siti@belajarkita.id',
      password: 'password123',
      passwordHash: '$2b$10$mockhashedpasswordsiti000000000000000',
      role: 'USER',
      status: true,
      createdAt: t0,
      updatedAt: t1,
      deletedAt: null,
      profile: {
        id: 1,
        uuid: '11111111-aaaa-4111-8111-111111111111',
        userId: 1,
        fullName: 'Siti Rahmawati',
        avatarUrl: 'https://api.dicebear.com/9.x/lorelei/svg?seed=siti',
        noHandphone: '081234567890',
        bio: 'Pejuang SNBT 2027 fokus Penalaran Umum dan Kuantitatif.',
        gradeLevel: '12 SMA',
        reputationPoints: 140,
        schoolName: 'SMAN 1 Bandung',
        createdAt: t0,
        updatedAt: t1,
        deletedAt: null,
      },
      wallet: {
        id: 1,
        uuid: 'w1111111-1111-4111-8111-111111111111',
        userId: 1,
        balance: '500.00',
        lockedBalance: 50,
        createdAt: t0,
        updatedAt: t1,
      },
    },
    {
      id: 2,
      uuid: '22222222-2222-4222-8222-222222222222',
      username: 'budi',
      email: 'budi@belajarkita.id',
      password: 'password123',
      passwordHash: '$2b$10$mockhashedpasswordbudi000000000000000',
      role: 'USER',
      status: true,
      createdAt: t0,
      updatedAt: t1,
      deletedAt: null,
      profile: {
        id: 2,
        uuid: '22222222-aaaa-4222-8222-222222222222',
        userId: 2,
        fullName: 'Budi Santoso',
        avatarUrl: 'https://api.dicebear.com/9.x/bottts/svg?seed=budi',
        noHandphone: '081298765432',
        bio: 'Mentor sebaya matematika dan logika.',
        gradeLevel: '12 SMA',
        reputationPoints: 260,
        schoolName: 'SMAN 3 Jakarta',
        createdAt: t0,
        updatedAt: t1,
        deletedAt: null,
      },
      wallet: {
        id: 2,
        uuid: 'w2222222-2222-4222-8222-222222222222',
        userId: 2,
        balance: '250.00',
        lockedBalance: 0,
        createdAt: t0,
        updatedAt: t1,
      },
    },
    {
      id: 3,
      uuid: '33333333-3333-4333-8333-333333333333',
      username: 'admin',
      email: 'admin@belajarkita.id',
      password: 'admin123',
      passwordHash: '$2b$10$mockhashedpasswordadmin00000000000000',
      role: 'ADMIN',
      status: true,
      createdAt: t0,
      updatedAt: t1,
      deletedAt: null,
      profile: {
        id: 3,
        uuid: '33333333-aaaa-4333-8333-333333333333',
        userId: 3,
        fullName: 'Admin BelajarKita',
        avatarUrl: 'https://api.dicebear.com/9.x/notionists/svg?seed=admin',
        noHandphone: null,
        bio: 'Kurator materi dan soal tryout BelajarKita.',
        gradeLevel: null,
        reputationPoints: 980,
        schoolName: 'BelajarKita HQ',
        createdAt: t0,
        updatedAt: t1,
        deletedAt: null,
      },
      wallet: {
        id: 3,
        uuid: 'w3333333-3333-4333-8333-333333333333',
        userId: 3,
        balance: '1000.00',
        lockedBalance: 0,
        createdAt: t0,
        updatedAt: t1,
      },
    },
  ];

  const courses: MockCourse[] = [
    {
      id: 1,
      uuid: 'c1111111-1111-4111-8111-111111111111',
      title: 'Penalaran Umum UTBK SNBT',
      slug: 'penalaran-umum-utbk',
      description:
        'Strategi penalaran induktif, deduktif, dan kuantitatif dengan latihan soal terstruktur.',
      category: 'UTBK SNBT',
      thumbnailUrl: null,
      level: 'Menengah',
      isFree: true,
      createdAt: t0,
      updatedAt: t1,
      deletedAt: null,
      modules: [
        {
          id: 1,
          uuid: 'm1111111-1111-4111-8111-111111111111',
          courseId: 1,
          title: 'Dasar Logika Deduktif',
          orderIndex: 0,
          createdAt: t0,
          updatedAt: t1,
          deletedAt: null,
          lessons: [
            {
              id: 1,
              uuid: 'l1111111-1111-4111-8111-111111111111',
              moduleId: 1,
              title: 'Silogisme dan Penarikan Kesimpulan',
              slug: 'silogisme-kesimpulan',
              estimatedReadMinutes: 10,
              orderIndex: 0,
              isPreviewFree: true,
              createdAt: t0,
              updatedAt: t1,
              deletedAt: null,
              blocks: [
                {
                  id: 1,
                  uuid: 'b1111111-1111-4111-8111-111111111111',
                  lessonId: 1,
                  blockType: 'TEXT',
                  textContent:
                    'Silogisme menghubungkan dua premis untuk menarik kesimpulan yang sah secara logis.',
                  mediaUrl: null,
                  caption: null,
                  orderIndex: 0,
                  createdAt: t0,
                  updatedAt: t1,
                },
                {
                  id: 2,
                  uuid: 'b1111111-2222-4111-8111-111111111111',
                  lessonId: 1,
                  blockType: 'CALLOUT',
                  textContent:
                    'Periksa kuantor semua/sebagian sebelum menyimpulkan hubungan himpunan.',
                  mediaUrl: null,
                  caption: 'Tips Cepat',
                  orderIndex: 1,
                  createdAt: t0,
                  updatedAt: t1,
                },
                {
                  id: 3,
                  uuid: 'b1111111-3333-4111-8111-111111111111',
                  lessonId: 1,
                  blockType: 'CODE',
                  textContent: 'Premis 1: P -> Q\nPremis 2: P\nKesimpulan: Q',
                  mediaUrl: null,
                  caption: 'Modus Ponens',
                  orderIndex: 2,
                  createdAt: t0,
                  updatedAt: t1,
                },
                {
                  id: 4,
                  uuid: 'b1111111-4444-4111-8111-111111111111',
                  lessonId: 1,
                  blockType: 'IMAGE',
                  textContent: null,
                  mediaUrl:
                    'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22640%22 height=%22320%22%3E%3Crect width=%22640%22 height=%22320%22 fill=%22%23EDE9FE%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 dominant-baseline=%22middle%22 text-anchor=%22middle%22 fill=%22%237C3AED%22 font-family=%22sans-serif%22 font-size=%2224%22%3EDiagram Himpunan Silogisme%3C/text%3E%3C/svg%3E',
                  caption: 'Diagram Venn Silogisme',
                  orderIndex: 3,
                  createdAt: t0,
                  updatedAt: t1,
                },
                {
                  id: 5,
                  uuid: 'b1111111-5555-4111-8111-111111111111',
                  lessonId: 1,
                  blockType: 'VIDEO',
                  textContent: null,
                  mediaUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
                  caption: 'Pembahasan Video Silogisme',
                  orderIndex: 4,
                  createdAt: t0,
                  updatedAt: t1,
                },
              ],
            },
            {
              id: 2,
              uuid: 'l2222222-2222-4222-8222-222222222222',
              moduleId: 1,
              title: 'Ekuivalensi Logika & Kontraposisi',
              slug: 'ekuivalensi-kontraposisi',
              estimatedReadMinutes: 14,
              orderIndex: 1,
              isPreviewFree: false,
              createdAt: t0,
              updatedAt: t1,
              deletedAt: null,
              blocks: [
                {
                  id: 6,
                  uuid: 'b2222222-1111-4222-8222-222222222222',
                  lessonId: 2,
                  blockType: 'TEXT',
                  textContent:
                    'Implikasi P -> Q selalu ekuivalen dengan kontraposisinya yaitu ~Q -> ~P.',
                  mediaUrl: null,
                  caption: null,
                  orderIndex: 0,
                  createdAt: t0,
                  updatedAt: t1,
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: 2,
      uuid: 'c2222222-2222-4222-8222-222222222222',
      title: 'Pengetahuan Kuantitatif & Aljabar',
      slug: 'pengetahuan-kuantitatif-aljabar',
      description:
        'Pendalaman fungsi, pertidaksamaan, dan peluang untuk seleksi masuk PTN.',
      category: 'Matematika',
      thumbnailUrl: null,
      level: 'Lanjutan',
      isFree: false,
      createdAt: t0,
      updatedAt: t1,
      deletedAt: null,
      modules: [
        {
          id: 2,
          uuid: 'm2222222-2222-4222-8222-222222222222',
          courseId: 2,
          title: 'Fungsi Kuadrat & Grafik',
          orderIndex: 0,
          createdAt: t0,
          updatedAt: t1,
          deletedAt: null,
          lessons: [
            {
              id: 3,
              uuid: 'l3333333-3333-4333-8333-333333333333',
              moduleId: 2,
              title: 'Titik Puncak dan Diskriminan',
              slug: 'titik-puncak-diskriminan',
              estimatedReadMinutes: 12,
              orderIndex: 0,
              isPreviewFree: true,
              createdAt: t0,
              updatedAt: t1,
              deletedAt: null,
              blocks: [
                {
                  id: 7,
                  uuid: 'b3333333-1111-4333-8333-333333333333',
                  lessonId: 3,
                  blockType: 'TEXT',
                  textContent:
                    'Nilai diskriminan D = b^2 - 4ac menentukan jumlah titik potong kurva dengan sumbu X.',
                  mediaUrl: null,
                  caption: null,
                  orderIndex: 0,
                  createdAt: t0,
                  updatedAt: t1,
                },
              ],
            },
          ],
        },
      ],
    },
  ];

  const programs = [
    {
      id: 1,
      uuid: 'p1111111-1111-4111-8111-111111111111',
      name: 'UTBK SNBT 2027',
      slug: 'utbk-snbt-2027',
      description: 'Program persiapan komprehensif SNBT.',
      isActive: true,
      createdAt: t0,
      updatedAt: t1,
      deletedAt: null,
    },
    {
      id: 2,
      uuid: 'p2222222-2222-4222-8222-222222222222',
      name: 'Olimpiade Sains',
      slug: 'olimpiade-sains',
      description: 'Latihan intensif tingkat kota dan provinsi.',
      isActive: true,
      createdAt: t0,
      updatedAt: t1,
      deletedAt: null,
    },
  ];

  const packages: MockTryoutPackage[] = [
    {
      id: 1,
      uuid: 'tp111111-1111-4111-8111-111111111111',
      programId: 1,
      title: 'Tryout Nasional SNBT Gelombang 1',
      description: 'Simulasi CBT lengkap TPS dan Literasi sesuai kisi-kisi terbaru.',
      totalDurationMinutes: 60,
      isFree: true,
      startTime: '2026-01-01T00:00:00.000Z',
      endTime: '2028-12-31T23:59:59.000Z',
      isActive: true,
      createdAt: t0,
      updatedAt: t1,
      deletedAt: null,
      subtests: [
        {
          id: 1,
          uuid: 'st111111-1111-4111-8111-111111111111',
          packageId: 1,
          subtestName: 'Penalaran Umum',
          durationMinutes: 30,
          questionCount: 2,
          orderIndex: 0,
          createdAt: t0,
          updatedAt: t1,
          deletedAt: null,
          questions: [
            {
              id: 1,
              uuid: 'q1111111-1111-4111-8111-111111111111',
              subtestId: 1,
              questionText:
                'Semua peserta ujian membawa kartu identitas. Sebagian mahasiswa membawa pensil. Kesimpulan yang paling tepat adalah…',
              imageUrl: null,
              questionType: 'MULTIPLE_CHOICE',
              explanationText:
                'Hanya mahasiswa yang juga peserta ujian yang pasti membawa kartu identitas.',
              difficultyWeight: 1.5,
              orderIndex: 0,
              createdAt: t0,
              updatedAt: t1,
              deletedAt: null,
              options: [
                {
                  id: 101,
                  uuid: 'o101',
                  questionId: 1,
                  optionLabel: 'A',
                  optionText: 'Semua mahasiswa membawa kartu identitas',
                  imageUrl: null,
                  isCorrect: false,
                  createdAt: t0,
                  updatedAt: t1,
                  deletedAt: null,
                },
                {
                  id: 102,
                  uuid: 'o102',
                  questionId: 1,
                  optionLabel: 'B',
                  optionText:
                    'Peserta ujian yang merupakan mahasiswa pasti membawa kartu identitas',
                  imageUrl: null,
                  isCorrect: true,
                  createdAt: t0,
                  updatedAt: t1,
                  deletedAt: null,
                },
                {
                  id: 103,
                  uuid: 'o103',
                  questionId: 1,
                  optionLabel: 'C',
                  optionText: 'Semua pembawa pensil adalah peserta ujian',
                  imageUrl: null,
                  isCorrect: false,
                  createdAt: t0,
                  updatedAt: t1,
                  deletedAt: null,
                },
              ],
            },
            {
              id: 2,
              uuid: 'q2222222-2222-4222-8222-222222222222',
              subtestId: 1,
              questionText: 'Jika 3x + 6 = 21, berapakah nilai 2x - 1?',
              imageUrl: null,
              questionType: 'MULTIPLE_CHOICE',
              explanationText: '3x = 15 maka x = 5, sehingga 2(5) - 1 = 9.',
              difficultyWeight: 1.0,
              orderIndex: 1,
              createdAt: t0,
              updatedAt: t1,
              deletedAt: null,
              options: [
                {
                  id: 201,
                  uuid: 'o201',
                  questionId: 2,
                  optionLabel: 'A',
                  optionText: '7',
                  imageUrl: null,
                  isCorrect: false,
                  createdAt: t0,
                  updatedAt: t1,
                  deletedAt: null,
                },
                {
                  id: 202,
                  uuid: 'o202',
                  questionId: 2,
                  optionLabel: 'B',
                  optionText: '9',
                  imageUrl: null,
                  isCorrect: true,
                  createdAt: t0,
                  updatedAt: t1,
                  deletedAt: null,
                },
                {
                  id: 203,
                  uuid: 'o203',
                  questionId: 2,
                  optionLabel: 'C',
                  optionText: '11',
                  imageUrl: null,
                  isCorrect: false,
                  createdAt: t0,
                  updatedAt: t1,
                  deletedAt: null,
                },
              ],
            },
          ],
        },
        {
          id: 2,
          uuid: 'st222222-2222-4222-8222-222222222222',
          packageId: 1,
          subtestName: 'Pengetahuan Kuantitatif',
          durationMinutes: 30,
          questionCount: 1,
          orderIndex: 1,
          createdAt: t0,
          updatedAt: t1,
          deletedAt: null,
          questions: [
            {
              id: 3,
              uuid: 'q3333333-3333-4333-8333-333333333333',
              subtestId: 2,
              questionText:
                'Sebuah persegi panjang memiliki panjang 12 cm dan lebar 5 cm. Berapakah panjang diagonalnya?',
              imageUrl: null,
              questionType: 'MULTIPLE_CHOICE',
              explanationText: 'Triple Pythagoras 5, 12, 13.',
              difficultyWeight: 1.2,
              orderIndex: 0,
              createdAt: t0,
              updatedAt: t1,
              deletedAt: null,
              options: [
                {
                  id: 301,
                  uuid: 'o301',
                  questionId: 3,
                  optionLabel: 'A',
                  optionText: '13 cm',
                  imageUrl: null,
                  isCorrect: true,
                  createdAt: t0,
                  updatedAt: t1,
                  deletedAt: null,
                },
                {
                  id: 302,
                  uuid: 'o302',
                  questionId: 3,
                  optionLabel: 'B',
                  optionText: '15 cm',
                  imageUrl: null,
                  isCorrect: false,
                  createdAt: t0,
                  updatedAt: t1,
                  deletedAt: null,
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: 2,
      uuid: 'tp222222-2222-4222-8222-222222222222',
      programId: 1,
      title: 'Tryout Intensif Kuantitatif Pro',
      description: 'Paket tryout premium untuk penguasaan literasi numerasi.',
      totalDurationMinutes: 45,
      isFree: false,
      startTime: '2026-01-01T00:00:00.000Z',
      endTime: '2028-12-31T23:59:59.000Z',
      isActive: true,
      createdAt: t0,
      updatedAt: t1,
      deletedAt: null,
      subtests: [],
    },
  ];

  const attempts: MockAttempt[] = [
    {
      id: 90,
      uuid: 'att-90',
      userId: 2,
      packageId: 1,
      status: 'EVALUATED',
      totalScore: 845.5,
      totalCorrect: 3,
      totalWrong: 0,
      startedAt: t0,
      finishedAt: '2026-11-20T08:42:00.000Z',
      createdAt: t0,
      updatedAt: t1,
      answers: [
        {
          id: 901,
          uuid: 'ans-901',
          attemptId: 90,
          questionId: 1,
          selectedOptionId: 102,
          isDoubtful: false,
          isCorrect: true,
          answeredAt: t0,
          createdAt: t0,
          updatedAt: t0,
        },
      ],
    },
  ];

  const discussions: MockDiscussion[] = [
    {
      id: 1,
      uuid: 'd1111111-1111-4111-8111-111111111111',
      authorId: 1,
      title: 'Cara membedakan implikasi dan biimplikasi pada soal SNBT',
      content:
        'Saya sering tertukar saat membaca kalimat jika dan hanya jika pada soal penalaran umum. Ada trik cepatnya?',
      category: 'GENERAL',
      tryoutQuestionId: null,
      lessonId: null,
      bountyCoins: 25,
      isResolved: false,
      bestReplyId: null,
      viewCount: 18,
      createdAt: t0,
      updatedAt: t1,
      deletedAt: null,
      replies: [
        {
          id: 1,
          uuid: 'r1111111-1111-4111-8111-111111111111',
          threadId: 1,
          authorId: 2,
          parentReplyId: null,
          content:
            'Cek kata kunci: "jika P maka Q" satu arah, sedangkan "P jika dan hanya jika Q" berlaku dua arah.',
          isBestAnswer: false,
          upvoteCount: 3,
          votedByUserIds: [1],
          createdAt: t1,
          updatedAt: t1,
        },
      ],
    },
    {
      id: 2,
      uuid: 'd2222222-2222-4222-8222-222222222222',
      authorId: 2,
      title: 'Pembahasan soal silogisme nomor 1 Gelombang 1',
      content: 'Mengapa opsi A salah pada soal silogisme peserta ujian?',
      category: 'TRYOUT_QUESTION',
      tryoutQuestionId: 1,
      lessonId: null,
      bountyCoins: 0,
      isResolved: true,
      bestReplyId: 2,
      viewCount: 42,
      createdAt: t0,
      updatedAt: t1,
      deletedAt: null,
      replies: [
        {
          id: 2,
          uuid: 'r2222222-2222-4222-8222-222222222222',
          threadId: 2,
          authorId: 1,
          parentReplyId: null,
          content:
            'Karena tidak semua mahasiswa disebut sebagai peserta ujian pada premis pertama.',
          isBestAnswer: true,
          upvoteCount: 5,
          votedByUserIds: [2],
          createdAt: t1,
          updatedAt: t1,
        },
      ],
    },
  ];

  const chatMessages: MockChatMessage[] = [
    {
      id: 1,
      uuid: 'chat-1',
      room: 'GLOBAL',
      message: 'Selamat datang di ruang diskusi belajar BelajarKita.',
      senderId: 2,
      replyToId: null,
      createdAt: t0,
      deletedAt: null,
    },
  ];

  const notifications: MockNotification[] = [
    {
      id: 1,
      uuid: 'notif-1',
      recipientId: 1,
      title: 'Balasan Baru di Forum',
      message: 'Budi Santoso membalas pertanyaan Anda tentang implikasi.',
      notificationType: 'DISCUSSION',
      targetUrl: '/discussions/1',
      isRead: false,
      readAt: null,
      createdAt: t1,
    },
  ];

  const coinPackages = [
    {
      id: 1,
      uuid: 'cp-1',
      packageName: 'Paket Koin Pemula',
      coinAmount: 100,
      priceIdr: 15000,
      isActive: true,
      createdAt: t0,
      updatedAt: t1,
      deletedAt: null,
    },
    {
      id: 2,
      uuid: 'cp-2',
      packageName: 'Paket Koin Fokus',
      coinAmount: 500,
      priceIdr: 65000,
      isActive: true,
      createdAt: t0,
      updatedAt: t1,
      deletedAt: null,
    },
  ];

  const memberships = [
    {
      id: 1,
      uuid: 'mp-1',
      planName: 'Pro Bulanan',
      planType: 'INDIVIDUAL' as const,
      maxMembers: 1,
      durationDays: 30,
      priceIdr: 49000,
      bonusCoinPerMember: 50,
      isActive: true,
      createdAt: t0,
      updatedAt: t1,
      deletedAt: null,
    },
    {
      id: 2,
      uuid: 'mp-2',
      planName: 'Kelompok Belajar',
      planType: 'GROUP' as const,
      maxMembers: 5,
      durationDays: 90,
      priceIdr: 179000,
      bonusCoinPerMember: 100,
      isActive: true,
      createdAt: t0,
      updatedAt: t1,
      deletedAt: null,
    },
  ];

  const transactions: MockTransaction[] = [
    {
      id: 1,
      uuid: 'tx-1',
      walletId: 1,
      amount: 500,
      transactionType: 'TOPUP',
      description: 'Top up awal semester',
      createdAt: t0,
    },
  ];

  return {
    nextId: 1000,
    users,
    transactions,
    coinPackages,
    memberships,
    courses,
    lessonProgress: [
      {
        id: 1,
        uuid: 'lp-1',
        userId: 1,
        lessonId: 1,
        isCompleted: false,
        lastWatchedSecond: 45,
        completedAt: null,
        createdAt: t1,
        updatedAt: t1,
      },
    ],
    programs,
    packages,
    attempts,
    discussions,
    chatMessages,
    notifications,
  };
}

function buildCorsHeaders(route: Route): Record<string, string> {
  const reqOrigin = route.request().headers().origin;
  return {
    'Access-Control-Allow-Origin': reqOrigin || E2E_CONFIG.frontendUrl,
    'Access-Control-Allow-Credentials': 'true',
    'Access-Control-Allow-Methods': 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization,Accept',
  };
}

async function sendJson(
  route: Route,
  status: number,
  payload: unknown,
): Promise<void> {
  await route.fulfill({
    status,
    headers: {
      'Content-Type': 'application/json',
      ...buildCorsHeaders(route),
    },
    body: JSON.stringify(payload),
  });
}

function sendError(
  route: Route,
  status: number,
  message: string | string[],
  errorName = 'Error',
): Promise<void> {
  return sendJson(route, status, {
    statusCode: status,
    message,
    error: errorName,
  });
}

function toAuthorSummary(user: MockUserRecord) {
  return {
    id: user.id,
    uuid: user.uuid,
    username: user.username,
    profile: {
      fullName: user.profile.fullName,
      avatarUrl: user.profile.avatarUrl,
      reputationPoints: user.profile.reputationPoints,
    },
  };
}

function toChatSenderSummary(user: MockUserRecord) {
  return {
    id: user.id,
    uuid: user.uuid,
    username: user.username,
    role: user.role,
    profile: {
      fullName: user.profile.fullName,
      avatarUrl: user.profile.avatarUrl,
      reputationPoints: user.profile.reputationPoints,
    },
  };
}

function toUserAccount(user: MockUserRecord) {
  return {
    id: user.id,
    uuid: user.uuid,
    username: user.username,
    email: user.email,
    role: user.role,
    status: user.status,
    createdAt: user.createdAt,
    profile: user.profile,
    wallet: user.wallet,
  };
}

function toAuthSummary(user: MockUserRecord) {
  return {
    id: user.id,
    uuid: user.uuid,
    username: user.username,
    email: user.email,
    role: user.role,
    profile: {
      fullName: user.profile.fullName,
      avatarUrl: user.profile.avatarUrl,
      gradeLevel: user.profile.gradeLevel,
      schoolName: user.profile.schoolName,
      reputationPoints: user.profile.reputationPoints,
    },
    wallet: {
      balance: user.wallet.balance,
      lockedBalance: user.wallet.lockedBalance,
    },
  };
}

function sanitizeQuestion(q: MockTryoutQuestion) {
  return {
    id: q.id,
    uuid: q.uuid,
    subtestId: q.subtestId,
    questionText: q.questionText,
    imageUrl: q.imageUrl,
    questionType: q.questionType,
    difficultyWeight: q.difficultyWeight,
    orderIndex: q.orderIndex,
    createdAt: q.createdAt,
    updatedAt: q.updatedAt,
    deletedAt: q.deletedAt,
    options: q.options
      .filter((o) => o.deletedAt === null)
      .map((o) => ({
        id: o.id,
        uuid: o.uuid,
        questionId: o.questionId,
        optionLabel: o.optionLabel,
        optionText: o.optionText,
        imageUrl: o.imageUrl,
        createdAt: o.createdAt,
        updatedAt: o.updatedAt,
        deletedAt: o.deletedAt,
      })),
  };
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'item';
}

function parseJsonBody(route: Route): Record<string, unknown> {
  const raw = route.request().postData();
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object'
      ? (parsed as Record<string, unknown>)
      : {};
  } catch {
    return {};
  }
}

export async function installOfflineAbort(page: Page): Promise<void> {
  const abortRoute = async (route: Route) => {
    await route.abort('connectionrefused');
  };

  await page.route('http://localhost:3000/**', abortRoute);
  await page.route('http://127.0.0.1:3000/**', abortRoute);

  const configuredApi = E2E_CONFIG.apiUrl.replace(/\/$/, '');
  if (
    configuredApi !== 'http://localhost:3000' &&
    configuredApi !== 'http://127.0.0.1:3000'
  ) {
    await page.route(`${configuredApi}/**`, abortRoute);
  }

  await page.routeWebSocket(/\/socket\.io\//, (ws) => {
    ws.close();
  });
}

export async function installContractMocks(
  page: Page,
  overrides: ContractMockOverrides = {},
): Promise<ContractMockController> {
  if (E2E_CONFIG.mode === 'live' && !overrides.force) {
    return {
      active: false,
      state: null,
      reset: () => {},
      broadcastMessage: () => {},
    };
  }

  let db = createInitialMockDb();
  overrides.seedMutator?.(db);

  const allocId = () => {
    db.nextId += 1;
    return db.nextId;
  };

  const resolveUserByToken = (
    tokenRaw: string | null | undefined,
  ): MockUserRecord | null => {
    if (!tokenRaw) return null;
    const token = tokenRaw.replace(/^Bearer\s+/i, '').trim();
    const match = /^mock-token-(\d+)$/.exec(token);
    if (!match) return null;
    const userId = Number(match[1]);
    return db.users.find((u) => u.id === userId && u.status) ?? null;
  };

  const getCaller = (route: Route): MockUserRecord | null => {
    const headers = route.request().headers();
    return resolveUserByToken(headers.authorization);
  };

  const formatChatMessage = (m: MockChatMessage) => {
    const sender = db.users.find((u) => u.id === m.senderId) ?? db.users[0];
    const parent = m.replyToId
      ? db.chatMessages.find(
          (p) => p.id === m.replyToId && p.deletedAt === null,
        ) ?? null
      : null;
    const parentSender = parent
      ? db.users.find((u) => u.id === parent.senderId) ?? db.users[0]
      : null;

    return {
      id: m.id,
      uuid: m.uuid,
      room: m.room,
      message: m.message,
      senderId: m.senderId,
      replyToId: m.replyToId,
      createdAt: m.createdAt,
      sender: toChatSenderSummary(sender),
      replyTo:
        parent && parentSender
          ? {
              id: parent.id,
              uuid: parent.uuid,
              message: parent.message,
              sender: toChatSenderSummary(parentSender),
            }
          : null,
    };
  };

  interface ActiveSocketClient {
    ws: WebSocketRoute;
    user: MockUserRecord | null;
    rooms: Set<string>;
  }
  const activeSockets = new Set<ActiveSocketClient>();

  const emitToRoom = (
    room: string,
    event: string,
    payload: unknown,
    exclude?: ActiveSocketClient,
  ) => {
    const packet = `42/chat,${JSON.stringify([event, payload])}`;
    for (const client of activeSockets) {
      if (exclude && client === exclude) continue;
      if (!client.user || !client.rooms.has(room)) continue;
      try {
        client.ws.send(packet);
      } catch {
        // ignore closed socket
      }
    }
  };

  await page.routeWebSocket(/\/socket\.io\//, (ws) => {
    const client: ActiveSocketClient = {
      ws,
      user: null,
      rooms: new Set<string>(),
    };
    activeSockets.add(client);

    ws.send(
      `0${JSON.stringify({
        sid: `mock-eio-${allocId()}`,
        upgrades: [],
        pingInterval: 25000,
        pingTimeout: 20000,
        maxPayload: 1000000,
      })}`,
    );

    ws.onMessage((raw) => {
      const msg = typeof raw === 'string' ? raw : raw.toString('utf8');
      if (msg === '2') {
        ws.send('3');
        return;
      }
      if (msg === '41/chat' || msg === '41') {
        activeSockets.delete(client);
        ws.close();
        return;
      }

      if (msg.startsWith('40/chat')) {
        const jsonPart = msg.slice('40/chat'.length).replace(/^,/, '');
        let authToken: string | null = null;
        if (jsonPart) {
          try {
            const parsed = JSON.parse(jsonPart) as { token?: string };
            authToken = parsed.token ?? null;
          } catch {
            authToken = null;
          }
        }
        const user = resolveUserByToken(authToken);
        if (!user) {
          ws.send(
            `44/chat,${JSON.stringify({
              message: 'Token autentikasi tidak ditemukan',
            })}`,
          );
          activeSockets.delete(client);
          ws.close();
          return;
        }
        client.user = user;
        client.rooms.add('GLOBAL');
        ws.send(`40/chat,${JSON.stringify({ sid: `mock-sio-${user.id}` })}`);
        return;
      }

      if (msg.startsWith('42/chat,')) {
        if (!client.user) {
          ws.send(
            `42/chat,${JSON.stringify([
              'error',
              { message: 'Autentikasi WebSocket diperlukan' },
            ])}`,
          );
          return;
        }
        const rest = msg.slice('42/chat,'.length);
        const bracketIdx = rest.indexOf('[');
        if (bracketIdx < 0) return;
        const ackStr = rest.slice(0, bracketIdx);
        const ackId = ackStr.length > 0 && /^\d+$/.test(ackStr) ? Number(ackStr) : null;

        let parsedArr: unknown[];
        try {
          parsedArr = JSON.parse(rest.slice(bracketIdx)) as unknown[];
        } catch {
          return;
        }
        const eventName = String(parsedArr[0] ?? '');
        const payload =
          parsedArr[1] && typeof parsedArr[1] === 'object'
            ? (parsedArr[1] as Record<string, unknown>)
            : {};

        const sendAck = (data: Record<string, unknown>) => {
          if (ackId !== null) {
            ws.send(`43/chat,${ackId}${JSON.stringify([data])}`);
          }
        };

        if (eventName === 'joinRoom') {
          const roomName =
            typeof payload.room === 'string' && payload.room.trim()
              ? payload.room.trim().slice(0, 191)
              : 'GLOBAL';
          client.rooms.add(roomName);
          sendAck({ status: 'ok', room: roomName });
          ws.send(
            `42/chat,${JSON.stringify(['joinedRoom', { room: roomName }])}`,
          );
          return;
        }

        if (eventName === 'sendMessage') {
          const roomName =
            typeof payload.room === 'string' && payload.room.trim()
              ? payload.room.trim().slice(0, 191)
              : 'GLOBAL';
          const text =
            typeof payload.message === 'string' ? payload.message.trim() : '';
          if (!text) {
            sendAck({
              status: 'error',
              message: 'Pesan chat tidak boleh kosong',
            });
            return;
          }
          const replyToId =
            typeof payload.replyToId === 'number' ? payload.replyToId : null;
          if (replyToId !== null) {
            const parent = db.chatMessages.find(
              (m) => m.id === replyToId && m.deletedAt === null,
            );
            if (!parent || parent.room !== roomName) {
              sendAck({
                status: 'error',
                message: 'Pesan yang dibalas tidak berada di room yang sama',
              });
              return;
            }
          }

          const created: MockChatMessage = {
            id: allocId(),
            uuid: `chat-${db.nextId}`,
            room: roomName,
            message: text,
            senderId: client.user.id,
            replyToId,
            createdAt: nowIso(),
            deletedAt: null,
          };
          db.chatMessages.push(created);
          client.rooms.add(roomName);
          const item = formatChatMessage(created);
          sendAck({ status: 'ok', data: item });
          emitToRoom(roomName, 'newMessage', item);
          return;
        }

        if (eventName === 'typing') {
          const roomName =
            typeof payload.room === 'string' && payload.room.trim()
              ? payload.room.trim().slice(0, 191)
              : 'GLOBAL';
          const isTyping = Boolean(payload.isTyping);
          sendAck({ status: 'ok', room: roomName, isTyping });
          emitToRoom(
            roomName,
            'userTyping',
            {
              userId: client.user.id,
              uuid: client.user.uuid,
              username: client.user.username,
              room: roomName,
              isTyping,
            },
            client,
          );
        }
      }
    });

    ws.onClose(() => {
      activeSockets.delete(client);
    });
  });

  const handleApiRoute = async (route: Route) => {
    const req = route.request();
    const method = req.method().toUpperCase();
    const url = new URL(req.url());
    const pathname = url.pathname;

    if (pathname.startsWith('/socket.io')) {
      await route.abort('connectionrefused');
      return;
    }

    if (method === 'OPTIONS') {
      await route.fulfill({
        status: 204,
        headers: buildCorsHeaders(route),
        body: '',
      });
      return;
    }

    const caller = getCaller(route);
    const body =
      method === 'POST' || method === 'PATCH' || method === 'PUT'
        ? parseJsonBody(route)
        : {};

    const requireAuth = (): MockUserRecord | null => {
      if (!caller) {
        void sendError(route, 401, 'Unauthorized', 'Unauthorized');
        return null;
      }
      return caller;
    };

    const requireAdmin = (): MockUserRecord | null => {
      const user = requireAuth();
      if (!user) return null;
      if (user.role !== 'ADMIN') {
        void sendError(
          route,
          403,
          'Akses ditolak: membutuhkan role [ADMIN]',
          'Forbidden',
        );
        return null;
      }
      return user;
    };

    // ==================== A. AUTH ====================
    if (method === 'POST' && pathname === '/auth/register') {
      const username = String(body.username ?? '').trim();
      const email = String(body.email ?? '').trim();
      const password = String(body.password ?? '');
      const fullName =
        String(body.fullName ?? '').trim() || username;

      if (username.length < 3 || !email || password.length < 6) {
        return sendError(
          route,
          400,
          ['username minimal 3 karakter, email wajib diisi, password minimal 6 karakter'],
          'Bad Request',
        );
      }
      if (db.users.some((u) => u.username === username)) {
        return sendError(route, 409, 'Username sudah digunakan', 'Conflict');
      }
      if (db.users.some((u) => u.email === email)) {
        return sendError(route, 409, 'Email sudah digunakan', 'Conflict');
      }

      const id = allocId();
      const ts = nowIso();
      const newUser: MockUserRecord = {
        id,
        uuid: `u-${id}-0000-4000-8000-000000000000`,
        username,
        email,
        password,
        passwordHash: `$2b$10$mockhash${id}`,
        role: 'USER',
        status: true,
        createdAt: ts,
        updatedAt: ts,
        deletedAt: null,
        profile: {
          id,
          uuid: `up-${id}`,
          userId: id,
          fullName,
          avatarUrl: `https://api.dicebear.com/9.x/thumbs/svg?seed=${encodeURIComponent(username)}`,
          noHandphone: null,
          bio: null,
          gradeLevel: null,
          reputationPoints: 0,
          schoolName: null,
          createdAt: ts,
          updatedAt: ts,
          deletedAt: null,
        },
        wallet: {
          id,
          uuid: `w-${id}`,
          userId: id,
          balance: '0.00',
          lockedBalance: 0,
          createdAt: ts,
          updatedAt: ts,
        },
      };
      db.users.push(newUser);
      return sendJson(route, 201, {
        message: 'Registrasi berhasil',
        accessToken: `mock-token-${newUser.id}`,
        user: toAuthSummary(newUser),
      });
    }

    if (method === 'POST' && pathname === '/auth/login') {
      const identifier = String(body.identifier ?? '').trim();
      const password = String(body.password ?? '');
      const found = db.users.find(
        (u) => u.username === identifier || u.email === identifier,
      );
      if (!found || found.password !== password) {
        return sendError(
          route,
          401,
          'Kredensial login tidak valid',
          'Unauthorized',
        );
      }
      if (!found.status) {
        return sendError(
          route,
          401,
          'Akun Anda dinonaktifkan. Silakan hubungi admin',
          'Unauthorized',
        );
      }
      return sendJson(route, 201, {
        message: 'Login berhasil',
        accessToken: `mock-token-${found.id}`,
        user: toAuthSummary(found),
      });
    }

    if (method === 'GET' && pathname === '/auth/me') {
      const user = requireAuth();
      if (!user) return;
      return sendJson(route, 200, toUserAccount(user));
    }

    // ==================== B. USER & PROFILE ====================
    if (method === 'GET' && pathname === '/user/profile') {
      const user = requireAuth();
      if (!user) return;
      return sendJson(route, 200, toUserAccount(user));
    }

    if (method === 'PATCH' && pathname === '/user/profile') {
      const user = requireAuth();
      if (!user) return;
      if (typeof body.fullName === 'string') user.profile.fullName = body.fullName;
      if (body.noHandphone !== undefined)
        user.profile.noHandphone =
          body.noHandphone === null ? null : String(body.noHandphone);
      if (body.bio !== undefined)
        user.profile.bio = body.bio === null ? null : String(body.bio);
      if (body.gradeLevel !== undefined)
        user.profile.gradeLevel =
          body.gradeLevel === null ? null : String(body.gradeLevel);
      if (body.schoolName !== undefined)
        user.profile.schoolName =
          body.schoolName === null ? null : String(body.schoolName);
      user.profile.updatedAt = nowIso();
      return sendJson(route, 200, {
        message: 'Profil berhasil diperbarui',
        profile: user.profile,
      });
    }

    if (method === 'PATCH' && pathname === '/user/avatar') {
      const user = requireAuth();
      if (!user) return;
      let avatarUrl = user.profile.avatarUrl;
      if (typeof body.avatarUrl === 'string' && body.avatarUrl.trim()) {
        avatarUrl = body.avatarUrl.trim();
      } else if (typeof body.presetStyle === 'string') {
        const seed = encodeURIComponent(
          String(body.presetSeed || user.username),
        );
        avatarUrl = `https://api.dicebear.com/9.x/${body.presetStyle}/svg?seed=${seed}`;
      }
      user.profile.avatarUrl = avatarUrl;
      user.profile.updatedAt = nowIso();
      return sendJson(route, 200, {
        message: 'Avatar berhasil diperbarui',
        avatarUrl,
      });
    }

    if (method === 'PATCH' && pathname === '/user/change-password') {
      const user = requireAuth();
      if (!user) return;
      const currentPassword = String(body.currentPassword ?? '');
      const newPassword = String(body.newPassword ?? '');
      if (currentPassword !== user.password) {
        return sendError(
          route,
          401,
          'Kata sandi saat ini salah',
          'Unauthorized',
        );
      }
      if (newPassword === currentPassword) {
        return sendError(
          route,
          400,
          'Kata sandi baru tidak boleh sama dengan kata sandi lama',
          'Bad Request',
        );
      }
      if (newPassword.length < 6) {
        return sendError(
          route,
          400,
          ['newPassword minimal 6 karakter'],
          'Bad Request',
        );
      }
      user.password = newPassword;
      return sendJson(route, 200, { message: 'Kata sandi berhasil diubah' });
    }

    if (method === 'PATCH' && pathname === '/user/change-email') {
      const user = requireAuth();
      if (!user) return;
      const newEmail = String(body.newEmail ?? '').trim();
      const password = String(body.password ?? '');
      if (password !== user.password) {
        return sendError(
          route,
          401,
          'Kata sandi verifikasi salah',
          'Unauthorized',
        );
      }
      if (db.users.some((u) => u.id !== user.id && u.email === newEmail)) {
        return sendError(
          route,
          409,
          'Email baru sudah digunakan pengguna lain',
          'Conflict',
        );
      }
      user.email = newEmail;
      return sendJson(route, 200, {
        message: 'Email berhasil diubah',
        user: { id: user.id, uuid: user.uuid, email: user.email },
      });
    }

    if (method === 'DELETE' && pathname === '/user/account') {
      const user = requireAuth();
      if (!user) return;
      user.status = false;
      user.deletedAt = nowIso();
      return sendJson(route, 200, { message: 'Akun berhasil dinonaktifkan' });
    }

    {
      const m = /^\/user\/public\/([^/]+)$/.exec(pathname);
      if (method === 'GET' && m) {
        const uuid = decodeURIComponent(m[1]);
        const target = db.users.find((u) => u.uuid === uuid);
        if (!target) {
          return sendError(route, 404, 'Pengguna tidak ditemukan', 'Not Found');
        }
        return sendJson(route, 200, {
          uuid: target.uuid,
          username: target.username,
          role: target.role,
          createdAt: target.createdAt,
          profile: {
            fullName: target.profile.fullName,
            avatarUrl: target.profile.avatarUrl,
            bio: target.profile.bio,
            gradeLevel: target.profile.gradeLevel,
            schoolName: target.profile.schoolName,
            reputationPoints: target.profile.reputationPoints,
          },
        });
      }
    }

    {
      const m = /^\/user\/(\d+)\/reputation$/.exec(pathname);
      if (method === 'POST' && m) {
        const admin = requireAdmin();
        if (!admin) return;
        const target = db.users.find((u) => u.id === Number(m[1]));
        if (!target) {
          return sendError(
            route,
            404,
            'Profil pengguna tidak ditemukan',
            'Not Found',
          );
        }
        const points = Number(body.points ?? 0);
        target.profile.reputationPoints += points;
        return sendJson(route, 201, {
          message: 'Poin reputasi berhasil diperbarui',
          currentReputationPoints: target.profile.reputationPoints,
        });
      }
    }

    if (method === 'GET' && pathname === '/user') {
      const admin = requireAdmin();
      if (!admin) return;
      const page = Math.max(1, Number(url.searchParams.get('page') ?? 1));
      const limit = Math.max(1, Number(url.searchParams.get('limit') ?? 20));
      const items = db.users.map(toUserAccount);
      const start = (page - 1) * limit;
      return sendJson(route, 200, {
        data: items.slice(start, start + limit),
        total: items.length,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(items.length / limit)),
      });
    }

    if (method === 'POST' && pathname === '/user') {
      const admin = requireAdmin();
      if (!admin) return;
      const firstKey = Object.keys(body)[0] ?? 'username';
      return sendError(
        route,
        400,
        [`property ${firstKey} should not exist`],
        'Bad Request',
      );
    }

    {
      const m = /^\/user\/(\d+)$/.exec(pathname);
      if (method === 'GET' && m) {
        const admin = requireAdmin();
        if (!admin) return;
        const id = Number(m[1]);
        const target = db.users.find((u) => u.id === id);
        if (!target) {
          return sendError(
            route,
            404,
            `Pengguna dengan ID ${id} tidak ditemukan`,
            'Not Found',
          );
        }
        return sendJson(route, 200, {
          ...toUserAccount(target),
          passwordHash: target.passwordHash,
          updatedAt: target.updatedAt,
          deletedAt: target.deletedAt,
        });
      }
    }

    // ==================== C. WALLET & COIN ====================
    if (method === 'GET' && pathname === '/wallet/me') {
      const user = requireAuth();
      if (!user) return;
      return sendJson(route, 200, user.wallet);
    }

    if (method === 'POST' && pathname === '/wallet/topup') {
      const user = requireAuth();
      if (!user) return;
      const amount = Number(body.amount ?? 0);
      if (!Number.isInteger(amount) || amount <= 0) {
        return sendError(
          route,
          400,
          'Jumlah koin harus lebih besar dari 0',
          'Bad Request',
        );
      }
      const nextBal = Number(user.wallet.balance) + amount;
      user.wallet.balance = nextBal.toFixed(2);
      user.wallet.updatedAt = nowIso();
      const tx: MockTransaction = {
        id: allocId(),
        uuid: `tx-${db.nextId}`,
        walletId: user.wallet.id,
        amount,
        transactionType: 'TOPUP',
        description:
          typeof body.description === 'string'
            ? body.description
            : 'Top up koin',
        createdAt: nowIso(),
      };
      db.transactions.unshift(tx);
      return sendJson(route, 201, { wallet: user.wallet, transaction: tx });
    }

    if (method === 'POST' && pathname === '/wallet/lock') {
      const user = requireAuth();
      if (!user) return;
      const amount = Number(body.amount ?? 0);
      if (!Number.isInteger(amount) || amount <= 0) {
        return sendError(
          route,
          400,
          'Jumlah koin harus lebih besar dari 0',
          'Bad Request',
        );
      }
      const bal = Number(user.wallet.balance);
      if (bal < amount) {
        return sendError(
          route,
          400,
          'Saldo koin tidak mencukupi untuk dikunci',
          'Bad Request',
        );
      }
      user.wallet.balance = (bal - amount).toFixed(2);
      user.wallet.lockedBalance += amount;
      user.wallet.updatedAt = nowIso();
      return sendJson(route, 200, user.wallet);
    }

    if (method === 'POST' && pathname === '/wallet/unlock') {
      const user = requireAuth();
      if (!user) return;
      const amount = Number(body.amount ?? 0);
      if (!Number.isInteger(amount) || amount <= 0) {
        return sendError(
          route,
          400,
          'Jumlah koin harus lebih besar dari 0',
          'Bad Request',
        );
      }
      if (user.wallet.lockedBalance < amount) {
        return sendError(
          route,
          400,
          'Saldo terkunci tidak mencukupi untuk dibuka',
          'Bad Request',
        );
      }
      user.wallet.lockedBalance -= amount;
      user.wallet.balance = (Number(user.wallet.balance) + amount).toFixed(2);
      user.wallet.updatedAt = nowIso();
      return sendJson(route, 200, user.wallet);
    }

    if (method === 'POST' && pathname === '/wallet/transfer-locked') {
      const user = requireAuth();
      if (!user) return;
      const targetWalletUuid = String(body.targetWalletUuid ?? '').trim();
      const amount = Number(body.amount ?? 0);
      if (targetWalletUuid === user.wallet.uuid) {
        return sendError(
          route,
          400,
          'Tidak dapat mentransfer ke dompet sendiri',
          'Bad Request',
        );
      }
      const targetUser = db.users.find(
        (u) => u.wallet.uuid === targetWalletUuid,
      );
      if (!targetUser) {
        return sendError(
          route,
          400,
          'Dompet tujuan tidak valid atau tidak ditemukan',
          'Bad Request',
        );
      }
      if (user.wallet.lockedBalance < amount) {
        return sendError(
          route,
          400,
          'Saldo terkunci tidak mencukupi',
          'Bad Request',
        );
      }
      user.wallet.lockedBalance -= amount;
      targetUser.wallet.balance = (
        Number(targetUser.wallet.balance) + amount
      ).toFixed(2);
      const tx: MockTransaction = {
        id: allocId(),
        uuid: `tx-${db.nextId}`,
        walletId: targetUser.wallet.id,
        amount,
        transactionType: 'REWARD',
        description:
          typeof body.description === 'string'
            ? body.description
            : 'Transfer koin terkunci',
        createdAt: nowIso(),
      };
      db.transactions.unshift(tx);
      return sendJson(route, 200, {
        sourceWallet: user.wallet,
        targetWallet: targetUser.wallet,
        transaction: tx,
      });
    }

    if (method === 'GET' && pathname === '/wallet/transactions') {
      const user = requireAuth();
      if (!user) return;
      const page = Math.max(1, Number(url.searchParams.get('page') ?? 1));
      const limit = Math.max(1, Number(url.searchParams.get('limit') ?? 10));
      const type = url.searchParams.get('type');
      const filtered = db.transactions.filter(
        (t) => t.walletId === user.wallet.id && (!type || t.transactionType === type),
      );
      const start = (page - 1) * limit;
      return sendJson(route, 200, {
        items: filtered.slice(start, start + limit),
        total: filtered.length,
        page,
        limit,
      });
    }

    // ==================== D. COIN PACKAGES ====================
    if (method === 'GET' && pathname === '/coin-packages') {
      const search = (url.searchParams.get('search') ?? '').toLowerCase();
      const list = db.coinPackages
        .filter(
          (p) =>
            p.deletedAt === null &&
            p.isActive &&
            (!search || p.packageName.toLowerCase().includes(search)),
        )
        .sort((a, b) => a.priceIdr - b.priceIdr);
      return sendJson(route, 200, list);
    }

    if (method === 'GET' && pathname === '/coin-packages/admin') {
      const admin = requireAdmin();
      if (!admin) return;
      const page = Math.max(1, Number(url.searchParams.get('page') ?? 1));
      const limit = Math.max(1, Number(url.searchParams.get('limit') ?? 10));
      const items = db.coinPackages.filter((p) => p.deletedAt === null);
      const start = (page - 1) * limit;
      return sendJson(route, 200, {
        items: items.slice(start, start + limit),
        total: items.length,
        page,
        limit,
      });
    }

    {
      const m = /^\/coin-packages\/(\d+)$/.exec(pathname);
      if (m) {
        const id = Number(m[1]);
        const pkg = db.coinPackages.find((p) => p.id === id && p.deletedAt === null);
        if (method === 'GET') {
          if (!pkg) {
            return sendError(
              route,
              404,
              `Paket koin dengan ID ${id} tidak ditemukan`,
              'Not Found',
            );
          }
          return sendJson(route, 200, pkg);
        }
        if (method === 'PATCH') {
          const admin = requireAdmin();
          if (!admin) return;
          if (!pkg) {
            return sendError(
              route,
              404,
              `Paket koin dengan ID ${id} tidak ditemukan`,
              'Not Found',
            );
          }
          if (typeof body.packageName === 'string') pkg.packageName = body.packageName;
          if (body.coinAmount !== undefined) pkg.coinAmount = Number(body.coinAmount);
          if (body.priceIdr !== undefined) pkg.priceIdr = Number(body.priceIdr);
          if (body.isActive !== undefined) pkg.isActive = Boolean(body.isActive);
          pkg.updatedAt = nowIso();
          return sendJson(route, 200, pkg);
        }
        if (method === 'DELETE') {
          const admin = requireAdmin();
          if (!admin) return;
          if (!pkg) {
            return sendError(
              route,
              404,
              `Paket koin dengan ID ${id} tidak ditemukan`,
              'Not Found',
            );
          }
          pkg.deletedAt = nowIso();
          return sendJson(route, 200, pkg);
        }
      }
    }

    if (method === 'POST' && pathname === '/coin-packages') {
      const admin = requireAdmin();
      if (!admin) return;
      const id = allocId();
      const ts = nowIso();
      const created = {
        id,
        uuid: `cp-${id}`,
        packageName: String(body.packageName ?? 'Paket Baru'),
        coinAmount: Number(body.coinAmount ?? 100),
        priceIdr: Number(body.priceIdr ?? 10000),
        isActive: body.isActive !== undefined ? Boolean(body.isActive) : true,
        createdAt: ts,
        updatedAt: ts,
        deletedAt: null,
      };
      db.coinPackages.push(created);
      return sendJson(route, 201, created);
    }

    // ==================== E. MEMBERSHIPS ====================
    if (method === 'GET' && pathname === '/memberships') {
      const search = (url.searchParams.get('search') ?? '').toLowerCase();
      const planType = url.searchParams.get('planType');
      const list = db.memberships
        .filter(
          (p) =>
            p.deletedAt === null &&
            p.isActive &&
            (!search || p.planName.toLowerCase().includes(search)) &&
            (!planType || p.planType === planType),
        )
        .sort((a, b) => a.priceIdr - b.priceIdr);
      return sendJson(route, 200, list);
    }

    if (method === 'GET' && pathname === '/memberships/admin') {
      const admin = requireAdmin();
      if (!admin) return;
      const page = Math.max(1, Number(url.searchParams.get('page') ?? 1));
      const limit = Math.max(1, Number(url.searchParams.get('limit') ?? 10));
      const items = db.memberships.filter((p) => p.deletedAt === null);
      const start = (page - 1) * limit;
      return sendJson(route, 200, {
        items: items.slice(start, start + limit),
        total: items.length,
        page,
        limit,
      });
    }

    {
      const m = /^\/memberships\/(\d+)$/.exec(pathname);
      if (m) {
        const id = Number(m[1]);
        const plan = db.memberships.find((p) => p.id === id && p.deletedAt === null);
        if (method === 'GET') {
          if (!plan) {
            return sendError(
              route,
              404,
              `Paket membership dengan ID ${id} tidak ditemukan`,
              'Not Found',
            );
          }
          return sendJson(route, 200, plan);
        }
        if (method === 'PATCH') {
          const admin = requireAdmin();
          if (!admin) return;
          if (!plan) {
            return sendError(
              route,
              404,
              `Paket membership dengan ID ${id} tidak ditemukan`,
              'Not Found',
            );
          }
          if (typeof body.planName === 'string') plan.planName = body.planName;
          if (body.planType === 'INDIVIDUAL' || body.planType === 'GROUP')
            plan.planType = body.planType;
          if (body.maxMembers !== undefined) plan.maxMembers = Number(body.maxMembers);
          if (body.durationDays !== undefined)
            plan.durationDays = Number(body.durationDays);
          if (body.priceIdr !== undefined) plan.priceIdr = Number(body.priceIdr);
          if (body.bonusCoinPerMember !== undefined)
            plan.bonusCoinPerMember = Number(body.bonusCoinPerMember);
          if (body.isActive !== undefined) plan.isActive = Boolean(body.isActive);
          plan.updatedAt = nowIso();
          return sendJson(route, 200, plan);
        }
        if (method === 'DELETE') {
          const admin = requireAdmin();
          if (!admin) return;
          if (!plan) {
            return sendError(
              route,
              404,
              `Paket membership dengan ID ${id} tidak ditemukan`,
              'Not Found',
            );
          }
          plan.deletedAt = nowIso();
          return sendJson(route, 200, plan);
        }
      }
    }

    if (method === 'POST' && pathname === '/memberships') {
      const admin = requireAdmin();
      if (!admin) return;
      const id = allocId();
      const ts = nowIso();
      const created = {
        id,
        uuid: `mp-${id}`,
        planName: String(body.planName ?? 'Membership Baru'),
        planType:
          body.planType === 'GROUP' ? ('GROUP' as const) : ('INDIVIDUAL' as const),
        maxMembers: Number(body.maxMembers ?? 1),
        durationDays: Number(body.durationDays ?? 30),
        priceIdr: Number(body.priceIdr ?? 50000),
        bonusCoinPerMember: Number(body.bonusCoinPerMember ?? 0),
        isActive: body.isActive !== undefined ? Boolean(body.isActive) : true,
        createdAt: ts,
        updatedAt: ts,
        deletedAt: null,
      };
      db.memberships.push(created);
      return sendJson(route, 201, created);
    }

    // ==================== F. COURSES & MODULES ====================
    const serializeCourseSummary = (c: MockCourse) => ({
      id: c.id,
      uuid: c.uuid,
      title: c.title,
      slug: c.slug,
      description: c.description,
      category: c.category,
      thumbnailUrl: c.thumbnailUrl,
      level: c.level,
      isFree: c.isFree,
      createdAt: c.createdAt,
      updatedAt: c.updatedAt,
      deletedAt: c.deletedAt,
    });

    const serializeCourseDetail = (c: MockCourse) => ({
      ...serializeCourseSummary(c),
      modules: c.modules
        .filter((m) => m.deletedAt === null)
        .sort((a, b) => a.orderIndex - b.orderIndex)
        .map((mod) => ({
          id: mod.id,
          uuid: mod.uuid,
          courseId: mod.courseId,
          title: mod.title,
          orderIndex: mod.orderIndex,
          createdAt: mod.createdAt,
          updatedAt: mod.updatedAt,
          deletedAt: mod.deletedAt,
          lessons: mod.lessons
            .filter((l) => l.deletedAt === null)
            .sort((a, b) => a.orderIndex - b.orderIndex)
            .map((l) => ({
              id: l.id,
              uuid: l.uuid,
              moduleId: l.moduleId,
              title: l.title,
              slug: l.slug,
              estimatedReadMinutes: l.estimatedReadMinutes,
              orderIndex: l.orderIndex,
              isPreviewFree: l.isPreviewFree,
              createdAt: l.createdAt,
              updatedAt: l.updatedAt,
              deletedAt: l.deletedAt,
            })),
        })),
    });

    if (method === 'GET' && pathname === '/courses') {
      const page = Math.max(1, Number(url.searchParams.get('page') ?? 1));
      const limit = Math.max(1, Number(url.searchParams.get('limit') ?? 10));
      const search = (url.searchParams.get('search') ?? '').toLowerCase();
      const category = url.searchParams.get('category');
      const level = url.searchParams.get('level');
      const isFreeParam = url.searchParams.get('isFree');

      const filtered = db.courses
        .filter((c) => {
          if (c.deletedAt !== null) return false;
          if (
            search &&
            !c.title.toLowerCase().includes(search) &&
            !c.description.toLowerCase().includes(search)
          )
            return false;
          if (category && c.category !== category) return false;
          if (level && c.level !== level) return false;
          if (isFreeParam !== null && isFreeParam !== '') {
            const wantFree = isFreeParam === 'true';
            if (c.isFree !== wantFree) return false;
          }
          return true;
        })
        .map(serializeCourseSummary);

      const start = (page - 1) * limit;
      const slice = filtered.slice(start, start + limit);
      return sendJson(route, 200, {
        data: slice,
        items: slice,
        total: filtered.length,
        page,
        limit,
      });
    }

    if (method === 'POST' && pathname === '/courses') {
      const admin = requireAdmin();
      if (!admin) return;
      const title = String(body.title ?? '').trim();
      const hasExplicitSlug =
        body.slug !== undefined && body.slug !== null;
      const slug = hasExplicitSlug
        ? String(body.slug).trim()
        : slugify(title);
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
        return sendError(
          route,
          400,
          'Slug kursus tidak valid (harus kebab-case huruf kecil dan angka)',
          'Bad Request',
        );
      }
      if (db.courses.some((c) => c.slug === slug && c.deletedAt === null)) {
        return sendError(route, 409, 'Slug kursus sudah digunakan', 'Conflict');
      }
      const id = allocId();
      const ts = nowIso();
      const course: MockCourse = {
        id,
        uuid: `c-${id}`,
        title,
        slug,
        description: String(body.description ?? ''),
        category: String(body.category ?? 'Umum'),
        thumbnailUrl: body.thumbnailUrl ? String(body.thumbnailUrl) : null,
        level: String(body.level ?? 'Pemula'),
        isFree: body.isFree !== undefined ? Boolean(body.isFree) : true,
        createdAt: ts,
        updatedAt: ts,
        deletedAt: null,
        modules: [],
      };
      db.courses.push(course);
      return sendJson(route, 201, serializeCourseSummary(course));
    }

    {
      const m = /^\/courses\/id\/(\d+)$/.exec(pathname);
      if (method === 'GET' && m) {
        const id = Number(m[1]);
        const c = db.courses.find((item) => item.id === id && item.deletedAt === null);
        if (!c) {
          return sendError(
            route,
            404,
            `Kursus dengan ID ${id} tidak ditemukan`,
            'Not Found',
          );
        }
        return sendJson(route, 200, serializeCourseDetail(c));
      }
    }

    {
      const m = /^\/courses\/(\d+)\/modules$/.exec(pathname);
      if (m) {
        const courseId = Number(m[1]);
        const course = db.courses.find(
          (c) => c.id === courseId && c.deletedAt === null,
        );
        if (!course) {
          return sendError(
            route,
            404,
            `Kursus dengan ID ${courseId} tidak ditemukan`,
            'Not Found',
          );
        }
        if (method === 'GET') {
          return sendJson(
            route,
            200,
            course.modules
              .filter((mod) => mod.deletedAt === null)
              .sort((a, b) => a.orderIndex - b.orderIndex)
              .map((mod) => ({
                id: mod.id,
                uuid: mod.uuid,
                courseId: mod.courseId,
                title: mod.title,
                orderIndex: mod.orderIndex,
                createdAt: mod.createdAt,
                updatedAt: mod.updatedAt,
                deletedAt: mod.deletedAt,
              })),
          );
        }
        if (method === 'POST') {
          const admin = requireAdmin();
          if (!admin) return;
          const id = allocId();
          const ts = nowIso();
          const mod: MockCourseModule = {
            id,
            uuid: `mod-${id}`,
            courseId,
            title: String(body.title ?? 'Modul Baru'),
            orderIndex:
              body.orderIndex !== undefined
                ? Number(body.orderIndex)
                : course.modules.length,
            createdAt: ts,
            updatedAt: ts,
            deletedAt: null,
            lessons: [],
          };
          course.modules.push(mod);
          return sendJson(route, 201, {
            id: mod.id,
            uuid: mod.uuid,
            courseId: mod.courseId,
            title: mod.title,
            orderIndex: mod.orderIndex,
            createdAt: mod.createdAt,
            updatedAt: mod.updatedAt,
            deletedAt: mod.deletedAt,
          });
        }
      }
    }

    {
      const m = /^\/courses\/(\d+)\/modules\/reorder$/.exec(pathname);
      if (method === 'POST' && m) {
        const admin = requireAdmin();
        if (!admin) return;
        const courseId = Number(m[1]);
        const course = db.courses.find(
          (c) => c.id === courseId && c.deletedAt === null,
        );
        if (!course) {
          return sendError(route, 404, 'Kursus tidak ditemukan', 'Not Found');
        }
        const orderedIds = Array.isArray(body.orderedIds)
          ? body.orderedIds.map((id) => Number(id))
          : [];
        if (orderedIds.length === 0) {
          return sendError(
            route,
            400,
            'orderedIds tidak boleh kosong',
            'Bad Request',
          );
        }
        if (new Set(orderedIds).size !== orderedIds.length) {
          return sendError(
            route,
            400,
            'orderedIds tidak boleh mengandung ID duplikat',
            'Bad Request',
          );
        }
        const validModuleIds = new Set(
          course.modules
            .filter((x) => x.deletedAt === null)
            .map((x) => x.id),
        );
        if (
          orderedIds.some(
            (modId) => !Number.isInteger(modId) || !validModuleIds.has(modId),
          )
        ) {
          return sendError(
            route,
            400,
            'Terdapat modul yang tidak valid atau bukan milik kursus ini',
            'Bad Request',
          );
        }
        orderedIds.forEach((modId, idx) => {
          const mod = course.modules.find(
            (x) => x.id === modId && x.deletedAt === null,
          );
          if (mod) mod.orderIndex = idx;
        });
        return sendJson(route, 200, { success: true });
      }
    }

    {
      const m = /^\/courses\/(\d+)\/modules\/(\d+)$/.exec(pathname);
      if (m) {
        const admin = requireAdmin();
        if (!admin) return;
        const courseId = Number(m[1]);
        const moduleId = Number(m[2]);
        const course = db.courses.find((c) => c.id === courseId);
        const mod = course?.modules.find(
          (x) => x.id === moduleId && x.deletedAt === null,
        );
        if (!mod) {
          return sendError(
            route,
            404,
            `Modul dengan ID ${moduleId} tidak ditemukan pada kursus ini`,
            'Not Found',
          );
        }
        if (method === 'PATCH') {
          if (typeof body.title === 'string') mod.title = body.title;
          if (body.orderIndex !== undefined)
            mod.orderIndex = Number(body.orderIndex);
          mod.updatedAt = nowIso();
          return sendJson(route, 200, mod);
        }
        if (method === 'DELETE') {
          mod.deletedAt = nowIso();
          return sendJson(route, 200, mod);
        }
      }
    }

    {
      const m = /^\/courses\/(\d+)\/progress$/.exec(pathname);
      if (method === 'GET' && m) {
        const user = requireAuth();
        if (!user) return;
        const courseId = Number(m[1]);
        const course = db.courses.find(
          (c) => c.id === courseId && c.deletedAt === null,
        );
        if (!course) {
          return sendError(
            route,
            404,
            `Course with ID ${courseId} not found`,
            'Not Found',
          );
        }
        const lessons = course.modules.flatMap((mod) =>
          mod.lessons.filter((l) => l.deletedAt === null),
        );
        const lessonIds = new Set(lessons.map((l) => l.id));
        const completed = db.lessonProgress.filter(
          (lp) =>
            lp.userId === user.id && lp.isCompleted && lessonIds.has(lp.lessonId),
        ).length;
        const totalLessons = lessons.length;
        const percentage =
          totalLessons > 0
            ? Math.min(100, Math.round((completed / totalLessons) * 100))
            : 0;
        return sendJson(route, 200, {
          courseId,
          totalLessons,
          completedLessons: completed,
          percentage,
          isCompleted: totalLessons > 0 && completed >= totalLessons,
        });
      }
    }

    {
      const m = /^\/courses\/(\d+)\/my-progress$/.exec(pathname);
      if (method === 'GET' && m) {
        const user = requireAuth();
        if (!user) return;
        const courseId = Number(m[1]);
        const course = db.courses.find(
          (c) => c.id === courseId && c.deletedAt === null,
        );
        if (!course) {
          return sendError(
            route,
            404,
            `Course with ID ${courseId} not found`,
            'Not Found',
          );
        }
        const lessonIds = new Set(
          course.modules.flatMap((mod) =>
            mod.lessons.filter((l) => l.deletedAt === null).map((l) => l.id),
          ),
        );
        return sendJson(
          route,
          200,
          db.lessonProgress.filter(
            (lp) => lp.userId === user.id && lessonIds.has(lp.lessonId),
          ),
        );
      }
    }

    {
      const m = /^\/courses\/([^/]+)$/.exec(pathname);
      if (m) {
        const slugOrId = decodeURIComponent(m[1]);
        if (method === 'GET') {
          const c = db.courses.find(
            (item) => item.slug === slugOrId && item.deletedAt === null,
          );
          if (!c) {
            return sendError(
              route,
              404,
              `Kursus dengan slug "${slugOrId}" tidak ditemukan`,
              'Not Found',
            );
          }
          return sendJson(route, 200, serializeCourseDetail(c));
        }
        if (method === 'PATCH' && /^\d+$/.test(slugOrId)) {
          const admin = requireAdmin();
          if (!admin) return;
          const c = db.courses.find(
            (item) => item.id === Number(slugOrId) && item.deletedAt === null,
          );
          if (!c) {
            return sendError(route, 404, 'Kursus tidak ditemukan', 'Not Found');
          }
          if (typeof body.title === 'string') c.title = body.title;
          if (body.slug !== undefined) {
            const nextSlug =
              typeof body.slug === 'string' ? body.slug.trim() : '';
            if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(nextSlug)) {
              return sendError(
                route,
                400,
                'Slug kursus tidak valid (harus kebab-case huruf kecil dan angka)',
                'Bad Request',
              );
            }
            if (
              db.courses.some(
                (item) =>
                  item.id !== c.id &&
                  item.slug === nextSlug &&
                  item.deletedAt === null,
              )
            ) {
              return sendError(
                route,
                409,
                'Slug kursus sudah digunakan',
                'Conflict',
              );
            }
            c.slug = nextSlug;
          }
          if (typeof body.description === 'string')
            c.description = body.description;
          if (typeof body.category === 'string') c.category = body.category;
          if (typeof body.level === 'string') c.level = body.level;
          if (body.thumbnailUrl !== undefined)
            c.thumbnailUrl = body.thumbnailUrl
              ? String(body.thumbnailUrl)
              : null;
          if (body.isFree !== undefined) c.isFree = Boolean(body.isFree);
          c.updatedAt = nowIso();
          return sendJson(route, 200, serializeCourseSummary(c));
        }
        if (method === 'DELETE' && /^\d+$/.test(slugOrId)) {
          const admin = requireAdmin();
          if (!admin) return;
          const c = db.courses.find(
            (item) => item.id === Number(slugOrId) && item.deletedAt === null,
          );
          if (!c) {
            return sendError(route, 404, 'Kursus tidak ditemukan', 'Not Found');
          }
          c.deletedAt = nowIso();
          return sendJson(route, 200, serializeCourseSummary(c));
        }
      }
    }

    // ==================== G. LESSONS, BLOCKS & PROGRESS ====================
    const findLessonById = (lessonId: number): MockCourseLesson | null => {
      for (const c of db.courses) {
        if (c.deletedAt !== null) continue;
        for (const mod of c.modules) {
          if (mod.deletedAt !== null) continue;
          const lesson = mod.lessons.find(
            (l) => l.id === lessonId && l.deletedAt === null,
          );
          if (lesson) return lesson;
        }
      }
      return null;
    };

    {
      const m = /^\/modules\/(\d+)\/lessons$/.exec(pathname);
      if (method === 'POST' && m) {
        const admin = requireAdmin();
        if (!admin) return;
        const moduleId = Number(m[1]);
        let foundMod: MockCourseModule | null = null;
        for (const c of db.courses) {
          const mod = c.modules.find((x) => x.id === moduleId && x.deletedAt === null);
          if (mod) {
            foundMod = mod;
            break;
          }
        }
        if (!foundMod) {
          return sendError(
            route,
            404,
            `Course module with ID ${moduleId} not found`,
            'Not Found',
          );
        }
        const title = String(body.title ?? '').trim();
        if (!title) {
          return sendError(route, 400, 'Title is required', 'Bad Request');
        }
        const id = allocId();
        const ts = nowIso();
        const lesson: MockCourseLesson = {
          id,
          uuid: `lesson-${id}`,
          moduleId,
          title,
          slug: body.slug ? String(body.slug) : slugify(title),
          estimatedReadMinutes: Number(body.estimatedReadMinutes ?? 5),
          orderIndex:
            body.orderIndex !== undefined
              ? Number(body.orderIndex)
              : foundMod.lessons.length,
          isPreviewFree:
            body.isPreviewFree !== undefined ? Boolean(body.isPreviewFree) : false,
          createdAt: ts,
          updatedAt: ts,
          deletedAt: null,
          blocks: [],
        };
        foundMod.lessons.push(lesson);
        return sendJson(route, 201, lesson);
      }
    }

    {
      const m = /^\/lessons\/(\d+)$/.exec(pathname);
      if (m) {
        const lessonId = Number(m[1]);
        const lesson = findLessonById(lessonId);
        if (method === 'GET') {
          if (!lesson) {
            return sendError(
              route,
              404,
              `Lesson with ID ${lessonId} not found`,
              'Not Found',
            );
          }
          return sendJson(route, 200, {
            ...lesson,
            blocks: [...lesson.blocks].sort((a, b) => a.orderIndex - b.orderIndex),
          });
        }
        if (method === 'PATCH') {
          const admin = requireAdmin();
          if (!admin) return;
          if (!lesson) {
            return sendError(
              route,
              404,
              `Lesson with ID ${lessonId} not found`,
              'Not Found',
            );
          }
          if (typeof body.title === 'string') lesson.title = body.title;
          if (typeof body.slug === 'string') lesson.slug = body.slug;
          if (body.estimatedReadMinutes !== undefined)
            lesson.estimatedReadMinutes = Number(body.estimatedReadMinutes);
          if (body.orderIndex !== undefined)
            lesson.orderIndex = Number(body.orderIndex);
          if (body.isPreviewFree !== undefined)
            lesson.isPreviewFree = Boolean(body.isPreviewFree);
          lesson.updatedAt = nowIso();
          return sendJson(route, 200, lesson);
        }
        if (method === 'DELETE') {
          const admin = requireAdmin();
          if (!admin) return;
          if (!lesson) {
            return sendError(
              route,
              404,
              `Lesson with ID ${lessonId} not found`,
              'Not Found',
            );
          }
          lesson.deletedAt = nowIso();
          return sendJson(route, 200, lesson);
        }
      }
    }

    {
      const m = /^\/lessons\/(\d+)\/blocks$/.exec(pathname);
      if (method === 'POST' && m) {
        const admin = requireAdmin();
        if (!admin) return;
        const lessonId = Number(m[1]);
        const lesson = findLessonById(lessonId);
        if (!lesson) {
          return sendError(
            route,
            404,
            `Lesson with ID ${lessonId} not found`,
            'Not Found',
          );
        }
        const blockType = String(body.blockType ?? '');
        if (!['TEXT', 'IMAGE', 'VIDEO', 'CODE', 'CALLOUT'].includes(blockType)) {
          return sendError(route, 400, 'Invalid blockType enum', 'Bad Request');
        }
        if (
          ['TEXT', 'CODE', 'CALLOUT'].includes(blockType) &&
          !String(body.textContent ?? '').trim()
        ) {
          return sendError(
            route,
            400,
            'textContent is required for TEXT, CODE, and CALLOUT blocks',
            'Bad Request',
          );
        }
        if (
          ['IMAGE', 'VIDEO'].includes(blockType) &&
          !String(body.mediaUrl ?? '').trim()
        ) {
          return sendError(
            route,
            400,
            'mediaUrl is required for IMAGE and VIDEO blocks',
            'Bad Request',
          );
        }
        const id = allocId();
        const ts = nowIso();
        const block: MockCourseBlock = {
          id,
          uuid: `blk-${id}`,
          lessonId,
          blockType: blockType as MockCourseBlock['blockType'],
          textContent: body.textContent ? String(body.textContent) : null,
          mediaUrl: body.mediaUrl ? String(body.mediaUrl) : null,
          caption: body.caption ? String(body.caption) : null,
          orderIndex:
            body.orderIndex !== undefined
              ? Number(body.orderIndex)
              : lesson.blocks.length,
          createdAt: ts,
          updatedAt: ts,
        };
        lesson.blocks.push(block);
        return sendJson(route, 201, block);
      }
    }

    {
      const m = /^\/lessons\/(\d+)\/blocks\/reorder$/.exec(pathname);
      if (method === 'POST' && m) {
        const admin = requireAdmin();
        if (!admin) return;
        const lessonId = Number(m[1]);
        const lesson = findLessonById(lessonId);
        if (!lesson) {
          return sendError(
            route,
            404,
            `Lesson with ID ${lessonId} not found`,
            'Not Found',
          );
        }
        const orderedIds = Array.isArray(body.orderedIds)
          ? body.orderedIds.map((id) => Number(id))
          : [];
        if (orderedIds.length === 0) {
          return sendError(
            route,
            400,
            'orderedIds cannot be empty',
            'Bad Request',
          );
        }
        if (new Set(orderedIds).size !== orderedIds.length) {
          return sendError(
            route,
            400,
            'orderedIds cannot contain duplicate IDs',
            'Bad Request',
          );
        }
        const validBlockIds = new Set(lesson.blocks.map((x) => x.id));
        const invalidId = orderedIds.find(
          (bId) => !Number.isInteger(bId) || !validBlockIds.has(bId),
        );
        if (invalidId !== undefined) {
          return sendError(
            route,
            400,
            `Block with ID ${invalidId} does not belong to lesson ${lessonId}`,
            'Bad Request',
          );
        }
        orderedIds.forEach((bId, idx) => {
          const blk = lesson.blocks.find((x) => x.id === bId);
          if (blk) blk.orderIndex = idx;
        });
        return sendJson(route, 200, { success: true });
      }
    }

    {
      const m = /^\/lessons\/(\d+)\/blocks\/(\d+)$/.exec(pathname);
      if (m) {
        const admin = requireAdmin();
        if (!admin) return;
        const lessonId = Number(m[1]);
        const blockId = Number(m[2]);
        const lesson = findLessonById(lessonId);
        const blockIdx = lesson
          ? lesson.blocks.findIndex((b) => b.id === blockId)
          : -1;
        if (!lesson || blockIdx < 0) {
          return sendError(
            route,
            404,
            `Block with ID ${blockId} not found under lesson ${lessonId}`,
            'Not Found',
          );
        }
        if (method === 'PATCH') {
          const blk = lesson.blocks[blockIdx];
          if (body.textContent !== undefined)
            blk.textContent = body.textContent ? String(body.textContent) : null;
          if (body.mediaUrl !== undefined)
            blk.mediaUrl = body.mediaUrl ? String(body.mediaUrl) : null;
          if (body.caption !== undefined)
            blk.caption = body.caption ? String(body.caption) : null;
          if (body.orderIndex !== undefined)
            blk.orderIndex = Number(body.orderIndex);
          blk.updatedAt = nowIso();
          return sendJson(route, 200, blk);
        }
        if (method === 'DELETE') {
          lesson.blocks.splice(blockIdx, 1);
          return sendJson(route, 200, { success: true });
        }
      }
    }

    {
      const m = /^\/lessons\/(\d+)\/progress$/.exec(pathname);
      if ((method === 'POST' || method === 'PATCH') && m) {
        const user = requireAuth();
        if (!user) return;
        const lessonId = Number(m[1]);
        const lesson = findLessonById(lessonId);
        if (!lesson) {
          return sendError(
            route,
            404,
            `Lesson with ID ${lessonId} not found`,
            'Not Found',
          );
        }
        const lastWatchedSecond = Number(body.lastWatchedSecond ?? 0);
        if (!Number.isInteger(lastWatchedSecond) || lastWatchedSecond < 0) {
          return sendError(
            route,
            400,
            'lastWatchedSecond must be non-negative',
            'Bad Request',
          );
        }
        const ts = nowIso();
        let lp = db.lessonProgress.find(
          (x) => x.userId === user.id && x.lessonId === lessonId,
        );
        if (!lp) {
          lp = {
            id: allocId(),
            uuid: `lp-${db.nextId}`,
            userId: user.id,
            lessonId,
            isCompleted: false,
            lastWatchedSecond,
            completedAt: null,
            createdAt: ts,
            updatedAt: ts,
          };
          db.lessonProgress.push(lp);
        } else {
          lp.lastWatchedSecond = lastWatchedSecond;
          lp.updatedAt = ts;
        }
        return sendJson(route, 200, lp);
      }
    }

    {
      const m = /^\/lessons\/(\d+)\/complete$/.exec(pathname);
      if (method === 'POST' && m) {
        const user = requireAuth();
        if (!user) return;
        const lessonId = Number(m[1]);
        const lesson = findLessonById(lessonId);
        if (!lesson) {
          return sendError(
            route,
            404,
            `Lesson with ID ${lessonId} not found`,
            'Not Found',
          );
        }
        const ts = nowIso();
        let lp = db.lessonProgress.find(
          (x) => x.userId === user.id && x.lessonId === lessonId,
        );
        if (!lp) {
          lp = {
            id: allocId(),
            uuid: `lp-${db.nextId}`,
            userId: user.id,
            lessonId,
            isCompleted: true,
            lastWatchedSecond: 0,
            completedAt: ts,
            createdAt: ts,
            updatedAt: ts,
          };
          db.lessonProgress.push(lp);
        } else {
          lp.isCompleted = true;
          lp.completedAt = lp.completedAt ?? ts;
          lp.updatedAt = ts;
        }
        return sendJson(route, 200, lp);
      }
    }

    // ==================== H. TRYOUT & CBT ====================
    if (method === 'GET' && pathname === '/tryouts/programs') {
      const page = Math.max(1, Number(url.searchParams.get('page') ?? 1));
      const limit = Math.max(1, Number(url.searchParams.get('limit') ?? 20));
      const list = db.programs.filter((p) => p.deletedAt === null);
      const start = (page - 1) * limit;
      return sendJson(route, 200, {
        data: list.slice(start, start + limit),
        total: list.length,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(list.length / limit)),
      });
    }

    if (method === 'POST' && pathname === '/tryouts/programs') {
      const admin = requireAdmin();
      if (!admin) return;
      const name = String(body.name ?? '').trim();
      const slug = body.slug ? String(body.slug).trim() : slugify(name);
      if (db.programs.some((p) => p.slug === slug)) {
        return sendError(route, 409, 'Slug program sudah digunakan', 'Conflict');
      }
      const id = allocId();
      const ts = nowIso();
      const prog = {
        id,
        uuid: `prog-${id}`,
        name,
        slug,
        description: body.description ? String(body.description) : null,
        isActive: body.isActive !== undefined ? Boolean(body.isActive) : true,
        createdAt: ts,
        updatedAt: ts,
        deletedAt: null,
      };
      db.programs.push(prog);
      return sendJson(route, 201, prog);
    }

    {
      const m = /^\/tryouts\/programs\/(\d+)$/.exec(pathname);
      if (method === 'PATCH' && m) {
        const admin = requireAdmin();
        if (!admin) return;
        const id = Number(m[1]);
        const prog = db.programs.find((p) => p.id === id && p.deletedAt === null);
        if (!prog) {
          return sendError(
            route,
            404,
            `Program belajar dengan ID ${id} tidak ditemukan`,
            'Not Found',
          );
        }
        if (typeof body.name === 'string') prog.name = body.name;
        if (typeof body.slug === 'string') prog.slug = body.slug;
        if (body.description !== undefined)
          prog.description = body.description ? String(body.description) : null;
        if (body.isActive !== undefined) prog.isActive = Boolean(body.isActive);
        prog.updatedAt = nowIso();
        return sendJson(route, 200, prog);
      }
    }

    const serializePackageSummary = (p: MockTryoutPackage) => ({
      id: p.id,
      uuid: p.uuid,
      programId: p.programId,
      title: p.title,
      description: p.description,
      totalDurationMinutes: p.totalDurationMinutes,
      isFree: p.isFree,
      startTime: p.startTime,
      endTime: p.endTime,
      isActive: p.isActive,
      createdAt: p.createdAt,
      updatedAt: p.updatedAt,
      deletedAt: p.deletedAt,
    });

    if (method === 'GET' && pathname === '/tryouts/packages') {
      const page = Math.max(1, Number(url.searchParams.get('page') ?? 1));
      const limit = Math.max(1, Number(url.searchParams.get('limit') ?? 10));
      const programIdParam = url.searchParams.get('programId');
      const programSlug = url.searchParams.get('programSlug');
      const isFreeParam = url.searchParams.get('isFree');
      const isActiveParam = url.searchParams.get('isActive');

      const filtered = db.packages
        .filter((p) => {
          if (p.deletedAt !== null) return false;
          if (programIdParam && p.programId !== Number(programIdParam))
            return false;
          if (programSlug) {
            const prog = db.programs.find((pr) => pr.id === p.programId);
            if (!prog || prog.slug !== programSlug) return false;
          }
          if (isFreeParam !== null && isFreeParam !== '') {
            if (p.isFree !== (isFreeParam === 'true')) return false;
          }
          if (isActiveParam !== null && isActiveParam !== '') {
            if (p.isActive !== (isActiveParam === 'true')) return false;
          }
          return true;
        })
        .map(serializePackageSummary);

      const start = (page - 1) * limit;
      return sendJson(route, 200, {
        data: filtered.slice(start, start + limit),
        total: filtered.length,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(filtered.length / limit)),
      });
    }

    if (method === 'POST' && pathname === '/tryouts/packages') {
      const admin = requireAdmin();
      if (!admin) return;
      const startTime =
        body.startTime !== undefined &&
        body.startTime !== null &&
        body.startTime !== ''
          ? String(body.startTime)
          : null;
      const endTime =
        body.endTime !== undefined &&
        body.endTime !== null &&
        body.endTime !== ''
          ? String(body.endTime)
          : null;
      if (startTime !== null && Number.isNaN(new Date(startTime).getTime())) {
        return sendError(
          route,
          400,
          'Format startTime tidak valid',
          'Bad Request',
        );
      }
      if (endTime !== null && Number.isNaN(new Date(endTime).getTime())) {
        return sendError(
          route,
          400,
          'Format endTime tidak valid',
          'Bad Request',
        );
      }
      if (
        startTime !== null &&
        endTime !== null &&
        new Date(endTime).getTime() <= new Date(startTime).getTime()
      ) {
        return sendError(
          route,
          400,
          'Waktu berakhir (endTime) tidak boleh lebih awal dari startTime',
          'Bad Request',
        );
      }
      const programId = Number(body.programId ?? 1);
      const id = allocId();
      const ts = nowIso();
      const pkg: MockTryoutPackage = {
        id,
        uuid: `tp-${id}`,
        programId,
        title: String(body.title ?? 'Paket Tryout Baru'),
        description: String(body.description ?? ''),
        totalDurationMinutes: Number(body.totalDurationMinutes ?? 60),
        isFree: body.isFree !== undefined ? Boolean(body.isFree) : true,
        startTime,
        endTime,
        isActive: body.isActive !== undefined ? Boolean(body.isActive) : true,
        createdAt: ts,
        updatedAt: ts,
        deletedAt: null,
        subtests: [],
      };
      db.packages.push(pkg);
      return sendJson(route, 201, serializePackageSummary(pkg));
    }

    {
      const m = /^\/tryouts\/packages\/(\d+)$/.exec(pathname);
      if (m) {
        const id = Number(m[1]);
        const pkg = db.packages.find((p) => p.id === id && p.deletedAt === null);
        if (method === 'GET') {
          if (!pkg) {
            return sendError(
              route,
              404,
              `Paket tryout dengan ID ${id} tidak ditemukan`,
              'Not Found',
            );
          }
          const program =
            db.programs.find((pr) => pr.id === pkg.programId) ?? db.programs[0];
          return sendJson(route, 200, {
            ...serializePackageSummary(pkg),
            program,
            subtests: pkg.subtests
              .filter((s) => s.deletedAt === null)
              .sort((a, b) => a.orderIndex - b.orderIndex)
              .map((s) => ({
                id: s.id,
                uuid: s.uuid,
                packageId: s.packageId,
                subtestName: s.subtestName,
                durationMinutes: s.durationMinutes,
                questionCount:
                  s.questions.length > 0
                    ? s.questions.filter((q) => q.deletedAt === null).length
                    : s.questionCount,
                orderIndex: s.orderIndex,
                createdAt: s.createdAt,
                updatedAt: s.updatedAt,
                deletedAt: s.deletedAt,
              })),
          });
        }
        if (method === 'PATCH') {
          const admin = requireAdmin();
          if (!admin) return;
          if (!pkg) {
            return sendError(
              route,
              404,
              `Paket tryout dengan ID ${id} tidak ditemukan`,
              'Not Found',
            );
          }
          const nextStartTime =
            body.startTime !== undefined
              ? body.startTime !== null && body.startTime !== ''
                ? String(body.startTime)
                : null
              : pkg.startTime;
          const nextEndTime =
            body.endTime !== undefined
              ? body.endTime !== null && body.endTime !== ''
                ? String(body.endTime)
                : null
              : pkg.endTime;
          if (
            nextStartTime !== null &&
            Number.isNaN(new Date(nextStartTime).getTime())
          ) {
            return sendError(
              route,
              400,
              'Format startTime tidak valid',
              'Bad Request',
            );
          }
          if (
            nextEndTime !== null &&
            Number.isNaN(new Date(nextEndTime).getTime())
          ) {
            return sendError(
              route,
              400,
              'Format endTime tidak valid',
              'Bad Request',
            );
          }
          if (
            nextStartTime !== null &&
            nextEndTime !== null &&
            new Date(nextEndTime).getTime() <= new Date(nextStartTime).getTime()
          ) {
            return sendError(
              route,
              400,
              'Waktu berakhir (endTime) tidak boleh lebih awal dari startTime',
              'Bad Request',
            );
          }
          if (typeof body.title === 'string') pkg.title = body.title;
          if (typeof body.description === 'string')
            pkg.description = body.description;
          if (body.totalDurationMinutes !== undefined)
            pkg.totalDurationMinutes = Number(body.totalDurationMinutes);
          if (body.isFree !== undefined) pkg.isFree = Boolean(body.isFree);
          if (body.isActive !== undefined) pkg.isActive = Boolean(body.isActive);
          if (body.startTime !== undefined) pkg.startTime = nextStartTime;
          if (body.endTime !== undefined) pkg.endTime = nextEndTime;
          pkg.updatedAt = nowIso();
          return sendJson(route, 200, serializePackageSummary(pkg));
        }
        if (method === 'DELETE') {
          const admin = requireAdmin();
          if (!admin) return;
          if (!pkg) {
            return sendError(
              route,
              404,
              `Paket tryout dengan ID ${id} tidak ditemukan`,
              'Not Found',
            );
          }
          pkg.deletedAt = nowIso();
          return sendJson(route, 200, { message: 'Paket tryout berhasil dihapus' });
        }
      }
    }

    const startOrReuseAttempt = (user: MockUserRecord, packageId: number) => {
      const pkg = db.packages.find(
        (p) => p.id === packageId && p.deletedAt === null,
      );
      if (!pkg) {
        return sendError(
          route,
          404,
          `Paket tryout dengan ID ${packageId} tidak ditemukan`,
          'Not Found',
        );
      }
      if (!pkg.isActive) {
        return sendError(
          route,
          400,
          'Paket tryout sedang tidak aktif',
          'Bad Request',
        );
      }
      const existing = db.attempts.find(
        (a) =>
          a.userId === user.id &&
          a.packageId === packageId &&
          a.status === 'ONGOING',
      );
      if (existing) {
        return sendJson(route, 201, {
          id: existing.id,
          uuid: existing.uuid,
          userId: existing.userId,
          packageId: existing.packageId,
          status: existing.status,
          totalScore: existing.totalScore,
          totalCorrect: existing.totalCorrect,
          totalWrong: existing.totalWrong,
          startedAt: existing.startedAt,
          finishedAt: existing.finishedAt,
          createdAt: existing.createdAt,
          updatedAt: existing.updatedAt,
        });
      }
      const id = allocId();
      const ts = nowIso();
      const created: MockAttempt = {
        id,
        uuid: `att-${id}`,
        userId: user.id,
        packageId,
        status: 'ONGOING',
        totalScore: 0,
        totalCorrect: 0,
        totalWrong: 0,
        startedAt: ts,
        finishedAt: null,
        createdAt: ts,
        updatedAt: ts,
        answers: [],
      };
      db.attempts.unshift(created);
      return sendJson(route, 201, {
        id: created.id,
        uuid: created.uuid,
        userId: created.userId,
        packageId: created.packageId,
        status: created.status,
        totalScore: created.totalScore,
        totalCorrect: created.totalCorrect,
        totalWrong: created.totalWrong,
        startedAt: created.startedAt,
        finishedAt: created.finishedAt,
        createdAt: created.createdAt,
        updatedAt: created.updatedAt,
      });
    };

    {
      const m = /^\/tryouts\/packages\/(\d+)\/start$/.exec(pathname);
      if (method === 'POST' && m) {
        const user = requireAuth();
        if (!user) return;
        return startOrReuseAttempt(user, Number(m[1]));
      }
    }

    if (method === 'POST' && pathname === '/attempts/start') {
      const user = requireAuth();
      if (!user) return;
      return startOrReuseAttempt(user, Number(body.packageId ?? 0));
    }

    {
      const m = /^\/tryouts\/packages\/(\d+)\/leaderboard$/.exec(pathname);
      if (method === 'GET' && m) {
        const packageId = Number(m[1]);
        const pkg = db.packages.find((p) => p.id === packageId && p.deletedAt === null);
        if (!pkg) {
          return sendError(route, 404, 'Paket tryout tidak ditemukan', 'Not Found');
        }
        const page = Math.max(1, Number(url.searchParams.get('page') ?? 1));
        const limit = Math.max(1, Number(url.searchParams.get('limit') ?? 10));
        const evaluated = db.attempts
          .filter((a) => a.packageId === packageId && a.status === 'EVALUATED')
          .sort((a, b) => b.totalScore - a.totalScore);
        const rankings = evaluated.map((a, idx) => {
          const u = db.users.find((x) => x.id === a.userId);
          const durationMs = a.finishedAt
            ? Math.max(
                1000,
                new Date(a.finishedAt).getTime() - new Date(a.startedAt).getTime(),
              )
            : 60000;
          return {
            rank: idx + 1,
            attemptId: a.id,
            userId: a.userId,
            username: u?.username ?? `user-${a.userId}`,
            totalScore: a.totalScore,
            totalCorrect: a.totalCorrect,
            totalWrong: a.totalWrong,
            durationSeconds: Math.round(durationMs / 1000),
            durationMs,
            startedAt: a.startedAt,
            finishedAt: a.finishedAt,
          };
        });
        const start = (page - 1) * limit;
        const slice = rankings.slice(start, start + limit);
        return sendJson(route, 200, {
          data: slice,
          rankings: slice,
          total: rankings.length,
          page,
          limit,
          totalPages: Math.max(1, Math.ceil(rankings.length / limit)),
        });
      }
    }

    {
      const m = /^\/tryouts\/packages\/(\d+)\/subtests$/.exec(pathname);
      if (m) {
        const packageId = Number(m[1]);
        const pkg = db.packages.find((p) => p.id === packageId && p.deletedAt === null);
        if (!pkg) {
          return sendError(route, 404, 'Paket tryout tidak ditemukan', 'Not Found');
        }
        if (method === 'GET') {
          return sendJson(
            route,
            200,
            pkg.subtests
              .filter((s) => s.deletedAt === null)
              .sort((a, b) => a.orderIndex - b.orderIndex),
          );
        }
        if (method === 'POST') {
          const admin = requireAdmin();
          if (!admin) return;
          const id = allocId();
          const ts = nowIso();
          const st: MockTryoutSubtest = {
            id,
            uuid: `st-${id}`,
            packageId,
            subtestName: String(body.subtestName ?? 'Subtes Baru'),
            durationMinutes: Number(body.durationMinutes ?? 20),
            questionCount: Number(body.questionCount ?? 0),
            orderIndex:
              body.orderIndex !== undefined
                ? Number(body.orderIndex)
                : pkg.subtests.length,
            createdAt: ts,
            updatedAt: ts,
            deletedAt: null,
            questions: [],
          };
          pkg.subtests.push(st);
          return sendJson(route, 201, st);
        }
      }
    }

    const findSubtestById = (subtestId: number): MockTryoutSubtest | null => {
      for (const pkg of db.packages) {
        const st = pkg.subtests.find(
          (s) => s.id === subtestId && s.deletedAt === null,
        );
        if (st) return st;
      }
      return null;
    };

    {
      const m = /^\/tryouts\/subtests\/(\d+)$/.exec(pathname);
      if (m) {
        const admin = requireAdmin();
        if (!admin) return;
        const id = Number(m[1]);
        const st = findSubtestById(id);
        if (!st) {
          return sendError(
            route,
            404,
            `Subtes tryout dengan ID ${id} tidak ditemukan`,
            'Not Found',
          );
        }
        if (method === 'PATCH') {
          if (typeof body.subtestName === 'string')
            st.subtestName = body.subtestName;
          if (body.durationMinutes !== undefined)
            st.durationMinutes = Number(body.durationMinutes);
          if (body.questionCount !== undefined)
            st.questionCount = Number(body.questionCount);
          if (body.orderIndex !== undefined)
            st.orderIndex = Number(body.orderIndex);
          st.updatedAt = nowIso();
          return sendJson(route, 200, st);
        }
        if (method === 'DELETE') {
          st.deletedAt = nowIso();
          return sendJson(route, 200, { message: 'Subtes berhasil dihapus' });
        }
      }
    }

    {
      const m = /^\/tryouts\/subtests\/(\d+)\/questions$/.exec(pathname);
      if (m) {
        const subtestId = Number(m[1]);
        const st = findSubtestById(subtestId);
        if (!st) {
          return sendError(route, 404, 'Subtes tidak ditemukan', 'Not Found');
        }
        if (method === 'GET') {
          return sendJson(
            route,
            200,
            st.questions
              .filter((q) => q.deletedAt === null)
              .sort((a, b) => a.orderIndex - b.orderIndex)
              .map(sanitizeQuestion),
          );
        }
        if (method === 'POST') {
          const admin = requireAdmin();
          if (!admin) return;
          const optionsInput = Array.isArray(body.options)
            ? (body.options as Array<Record<string, unknown>>)
            : [];
          if (optionsInput.length === 0) {
            return sendError(
              route,
              400,
              'Soal harus memiliki minimal satu pilihan jawaban',
              'Bad Request',
            );
          }
          const qType = (body.questionType as MockTryoutQuestion['questionType']) || 'MULTIPLE_CHOICE';
          const correctCount = optionsInput.filter((o) => Boolean(o.isCorrect)).length;
          if (qType === 'MULTIPLE_CHOICE' && correctCount !== 1) {
            return sendError(
              route,
              400,
              'Soal MULTIPLE_CHOICE harus memiliki tepat satu pilihan jawaban yang benar',
              'Bad Request',
            );
          }
          if (qType === 'COMPLEX_MULTIPLE_CHOICE' && correctCount < 1) {
            return sendError(
              route,
              400,
              'Soal COMPLEX_MULTIPLE_CHOICE harus memiliki minimal satu pilihan jawaban yang benar',
              'Bad Request',
            );
          }
          const qId = allocId();
          const ts = nowIso();
          const question: MockTryoutQuestion = {
            id: qId,
            uuid: `q-${qId}`,
            subtestId,
            questionText: String(body.questionText ?? ''),
            imageUrl: body.imageUrl ? String(body.imageUrl) : null,
            questionType: qType,
            explanationText: body.explanationText
              ? String(body.explanationText)
              : null,
            difficultyWeight: Number(body.difficultyWeight ?? 1.0),
            orderIndex:
              body.orderIndex !== undefined
                ? Number(body.orderIndex)
                : st.questions.length,
            createdAt: ts,
            updatedAt: ts,
            deletedAt: null,
            options: optionsInput.map((o) => {
              const oId = allocId();
              return {
                id: oId,
                uuid: `opt-${oId}`,
                questionId: qId,
                optionLabel: String(o.optionLabel ?? 'A'),
                optionText: String(o.optionText ?? ''),
                imageUrl: o.imageUrl ? String(o.imageUrl) : null,
                isCorrect: Boolean(o.isCorrect),
                createdAt: ts,
                updatedAt: ts,
                deletedAt: null,
              };
            }),
          };
          st.questions.push(question);
          st.questionCount = st.questions.filter((q) => q.deletedAt === null).length;
          return sendJson(route, 201, question);
        }
      }
    }

    const findQuestionById = (questionId: number): MockTryoutQuestion | null => {
      for (const pkg of db.packages) {
        for (const st of pkg.subtests) {
          const q = st.questions.find(
            (x) => x.id === questionId && x.deletedAt === null,
          );
          if (q) return q;
        }
      }
      return null;
    };

    {
      const m = /^\/tryouts\/questions\/(\d+)$/.exec(pathname);
      if (m) {
        const admin = requireAdmin();
        if (!admin) return;
        const id = Number(m[1]);
        const q = findQuestionById(id);
        if (!q) {
          return sendError(
            route,
            404,
            `Soal tryout dengan ID ${id} tidak ditemukan`,
            'Not Found',
          );
        }
        if (method === 'PATCH') {
          if (typeof body.questionText === 'string')
            q.questionText = body.questionText;
          if (body.imageUrl !== undefined)
            q.imageUrl = body.imageUrl ? String(body.imageUrl) : null;
          if (typeof body.questionType === 'string')
            q.questionType = body.questionType as MockTryoutQuestion['questionType'];
          if (body.explanationText !== undefined)
            q.explanationText = body.explanationText
              ? String(body.explanationText)
              : null;
          if (body.difficultyWeight !== undefined)
            q.difficultyWeight = Number(body.difficultyWeight);
          if (body.orderIndex !== undefined)
            q.orderIndex = Number(body.orderIndex);
          q.updatedAt = nowIso();
          return sendJson(route, 200, q);
        }
        if (method === 'DELETE') {
          q.deletedAt = nowIso();
          const parentSubtest = findSubtestById(q.subtestId);
          if (parentSubtest) {
            parentSubtest.questionCount = parentSubtest.questions.filter(
              (item) => item.deletedAt === null,
            ).length;
          }
          return sendJson(route, 200, { message: 'Soal tryout berhasil dihapus' });
        }
      }
    }

    {
      const m = /^\/tryouts\/options\/(\d+)$/.exec(pathname);
      if (method === 'PATCH' && m) {
        const admin = requireAdmin();
        if (!admin) return;
        const id = Number(m[1]);
        let foundOpt: MockTryoutOption | null = null;
        for (const pkg of db.packages) {
          for (const st of pkg.subtests) {
            for (const q of st.questions) {
              const o = q.options.find((x) => x.id === id && x.deletedAt === null);
              if (o) foundOpt = o;
            }
          }
        }
        if (!foundOpt) {
          return sendError(
            route,
            404,
            `Opsi jawaban dengan ID ${id} tidak ditemukan`,
            'Not Found',
          );
        }
        if (typeof body.optionLabel === 'string')
          foundOpt.optionLabel = body.optionLabel;
        if (typeof body.optionText === 'string')
          foundOpt.optionText = body.optionText;
        if (body.imageUrl !== undefined)
          foundOpt.imageUrl = body.imageUrl ? String(body.imageUrl) : null;
        if (body.isCorrect !== undefined)
          foundOpt.isCorrect = Boolean(body.isCorrect);
        foundOpt.updatedAt = nowIso();
        return sendJson(route, 200, foundOpt);
      }
    }

    // ==================== I. TRYOUT ATTEMPTS ====================
    if (method === 'GET' && pathname === '/attempts/my-attempts') {
      const user = requireAuth();
      if (!user) return;
      const page = Math.max(1, Number(url.searchParams.get('page') ?? 1));
      const limit = Math.max(1, Number(url.searchParams.get('limit') ?? 10));
      const mine = db.attempts
        .filter((a) => a.userId === user.id)
        .map((a) => {
          const pkg =
            db.packages.find((p) => p.id === a.packageId) ?? db.packages[0];
          return {
            id: a.id,
            uuid: a.uuid,
            userId: a.userId,
            packageId: a.packageId,
            status: a.status,
            totalScore: a.totalScore,
            totalCorrect: a.totalCorrect,
            totalWrong: a.totalWrong,
            startedAt: a.startedAt,
            finishedAt: a.finishedAt,
            createdAt: a.createdAt,
            updatedAt: a.updatedAt,
            tryoutPackage: {
              id: pkg.id,
              uuid: pkg.uuid,
              title: pkg.title,
              totalDurationMinutes: pkg.totalDurationMinutes,
            },
          };
        });
      const start = (page - 1) * limit;
      return sendJson(route, 200, {
        data: mine.slice(start, start + limit),
        total: mine.length,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(mine.length / limit)),
      });
    }

    const computeRemainingSeconds = (a: MockAttempt, pkg: MockTryoutPackage) => {
      const elapsedSec = Math.floor(
        (Date.now() - new Date(a.startedAt).getTime()) / 1000,
      );
      return Math.max(0, pkg.totalDurationMinutes * 60 - Math.max(0, elapsedSec));
    };

    {
      const m = /^\/attempts\/(\d+)$/.exec(pathname);
      if (method === 'GET' && m) {
        const user = requireAuth();
        if (!user) return;
        const id = Number(m[1]);
        const att = db.attempts.find((a) => a.id === id);
        if (!att) {
          return sendError(
            route,
            404,
            `Attempt dengan ID ${id} tidak ditemukan`,
            'Not Found',
          );
        }
        if (att.userId !== user.id && user.role !== 'ADMIN') {
          return sendError(
            route,
            403,
            'Anda tidak memiliki akses ke attempt ini',
            'Forbidden',
          );
        }
        const pkg =
          db.packages.find((p) => p.id === att.packageId) ?? db.packages[0];
        const subtests = pkg.subtests
          .filter((s) => s.deletedAt === null)
          .sort((a, b) => a.orderIndex - b.orderIndex)
          .map((s) => ({
            ...s,
            questions: s.questions
              .filter((q) => q.deletedAt === null)
              .sort((a, b) => a.orderIndex - b.orderIndex)
              .map((q) => (att.status === 'ONGOING' ? sanitizeQuestion(q) : q)),
          }));
        return sendJson(route, 200, {
          ...att,
          ...(att.status === 'ONGOING'
            ? { remainingSeconds: computeRemainingSeconds(att, pkg) }
            : {}),
          tryoutPackage: {
            ...serializePackageSummary(pkg),
            subtests,
          },
        });
      }
    }

    {
      const m = /^\/attempts\/(\d+)\/exam$/.exec(pathname);
      if (method === 'GET' && m) {
        const user = requireAuth();
        if (!user) return;
        const id = Number(m[1]);
        const att = db.attempts.find((a) => a.id === id);
        if (!att) {
          return sendError(
            route,
            404,
            `Attempt dengan ID ${id} tidak ditemukan`,
            'Not Found',
          );
        }
        if (att.userId !== user.id) {
          return sendError(
            route,
            403,
            'Anda tidak memiliki akses ke ujian ini',
            'Forbidden',
          );
        }
        const pkg =
          db.packages.find((p) => p.id === att.packageId) ?? db.packages[0];
        const subtests = pkg.subtests
          .filter((s) => s.deletedAt === null)
          .sort((a, b) => a.orderIndex - b.orderIndex)
          .map((s) => ({
            ...s,
            questions: s.questions
              .filter((q) => q.deletedAt === null)
              .sort((a, b) => a.orderIndex - b.orderIndex)
              .map(sanitizeQuestion),
          }));
        return sendJson(route, 200, {
          id: att.id,
          uuid: att.uuid,
          userId: att.userId,
          packageId: att.packageId,
          status: att.status,
          startedAt: att.startedAt,
          remainingSeconds: computeRemainingSeconds(att, pkg),
          tryoutPackage: {
            ...serializePackageSummary(pkg),
            subtests,
          },
          subtests,
        });
      }
    }

    {
      const m = /^\/attempts\/(\d+)\/answers$/.exec(pathname);
      if (m) {
        const user = requireAuth();
        if (!user) return;
        const id = Number(m[1]);
        const att = db.attempts.find((a) => a.id === id);
        if (!att) {
          return sendError(
            route,
            404,
            `Attempt dengan ID ${id} tidak ditemukan`,
            'Not Found',
          );
        }
        if (att.userId !== user.id) {
          return sendError(
            route,
            403,
            'Anda tidak memiliki akses ke attempt ini',
            'Forbidden',
          );
        }
        if (method === 'GET') {
          return sendJson(route, 200, att.answers);
        }
        if (method === 'POST') {
          if (att.status !== 'ONGOING') {
            return sendError(
              route,
              400,
              'Attempt sudah disubmit atau dievaluasi',
              'Bad Request',
            );
          }
          const rawQuestionId = body.questionId;
          const questionId =
            typeof rawQuestionId === 'number' ||
            (typeof rawQuestionId === 'string' && rawQuestionId.trim() !== '')
              ? Number(rawQuestionId)
              : NaN;
          if (!Number.isInteger(questionId) || questionId <= 0) {
            return sendError(
              route,
              400,
              'questionId harus berupa bilangan bulat positif',
              'Bad Request',
            );
          }
          const q = findQuestionById(questionId);
          if (!q) {
            return sendError(
              route,
              404,
              `Soal dengan ID ${questionId} tidak ditemukan`,
              'Not Found',
            );
          }
          const attemptPkg = db.packages.find((p) => p.id === att.packageId);
          const belongsToAttempt = Boolean(
            attemptPkg?.subtests.some(
              (s) =>
                s.deletedAt === null &&
                s.questions.some(
                  (sq) => sq.id === q.id && sq.deletedAt === null,
                ),
            ),
          );
          if (!belongsToAttempt) {
            return sendError(
              route,
              400,
              'Soal tidak termasuk dalam paket tryout ini',
              'Bad Request',
            );
          }
          let selectedOptionId: number | null | undefined;
          if (body.selectedOptionId === null) {
            selectedOptionId = null;
          } else if (body.selectedOptionId !== undefined) {
            const parsedOptId =
              typeof body.selectedOptionId === 'number' ||
              (typeof body.selectedOptionId === 'string' &&
                body.selectedOptionId.trim() !== '')
                ? Number(body.selectedOptionId)
                : NaN;
            if (
              !Number.isInteger(parsedOptId) ||
              parsedOptId <= 0 ||
              !q.options.some(
                (opt) => opt.id === parsedOptId && opt.deletedAt === null,
              )
            ) {
              return sendError(
                route,
                400,
                'Opsi tidak sesuai dengan soal',
                'Bad Request',
              );
            }
            selectedOptionId = parsedOptId;
          }
          const ts = nowIso();
          let ans = att.answers.find((a) => a.questionId === questionId);
          if (!ans) {
            ans = {
              id: allocId(),
              uuid: `ans-${db.nextId}`,
              attemptId: att.id,
              questionId,
              selectedOptionId:
                selectedOptionId === undefined ? null : selectedOptionId,
              isDoubtful: Boolean(body.isDoubtful),
              isCorrect: false,
              answeredAt: ts,
              createdAt: ts,
              updatedAt: ts,
            };
            att.answers.push(ans);
          } else {
            if (selectedOptionId !== undefined) {
              ans.selectedOptionId = selectedOptionId;
            }
            if (body.isDoubtful !== undefined) {
              ans.isDoubtful = Boolean(body.isDoubtful);
            }
            ans.answeredAt = ts;
            ans.updatedAt = ts;
          }
          return sendJson(route, 200, ans);
        }
      }
    }

    {
      const m = /^\/attempts\/(\d+)\/submit$/.exec(pathname);
      if (method === 'POST' && m) {
        const user = requireAuth();
        if (!user) return;
        const id = Number(m[1]);
        const att = db.attempts.find((a) => a.id === id);
        if (!att) {
          return sendError(
            route,
            404,
            `Attempt dengan ID ${id} tidak ditemukan`,
            'Not Found',
          );
        }
        if (att.userId !== user.id) {
          return sendError(
            route,
            403,
            'Anda tidak memiliki akses untuk mensubmit attempt ini',
            'Forbidden',
          );
        }
        if (att.status !== 'ONGOING') {
          return sendError(
            route,
            400,
            'Attempt sudah disubmit atau dievaluasi',
            'Bad Request',
          );
        }
        const pkg =
          db.packages.find((p) => p.id === att.packageId) ?? db.packages[0];
        const allQuestions = pkg.subtests.flatMap((s) =>
          s.questions.filter((q) => q.deletedAt === null),
        );
        let correctCount = 0;
        let wrongCount = 0;
        let totalWeight = 0;
        let earnedWeight = 0;

        for (const q of allQuestions) {
          totalWeight += q.difficultyWeight;
          const ans = att.answers.find((a) => a.questionId === q.id);
          if (ans && ans.selectedOptionId !== null) {
            const opt = q.options.find((o) => o.id === ans.selectedOptionId);
            if (opt?.isCorrect) {
              ans.isCorrect = true;
              correctCount += 1;
              earnedWeight += q.difficultyWeight;
            } else {
              ans.isCorrect = false;
              wrongCount += 1;
            }
          }
        }

        att.status = 'EVALUATED';
        att.totalCorrect = correctCount;
        att.totalWrong = wrongCount;
        att.totalScore =
          totalWeight > 0
            ? Number(((earnedWeight / totalWeight) * 1000).toFixed(3))
            : 0;
        att.finishedAt = nowIso();
        att.updatedAt = att.finishedAt;

        return sendJson(route, 200, {
          id: att.id,
          uuid: att.uuid,
          userId: att.userId,
          packageId: att.packageId,
          status: att.status,
          totalScore: att.totalScore,
          totalCorrect: att.totalCorrect,
          totalWrong: att.totalWrong,
          startedAt: att.startedAt,
          finishedAt: att.finishedAt,
          createdAt: att.createdAt,
          updatedAt: att.updatedAt,
        });
      }
    }

    {
      const m = /^\/attempts\/(\d+)\/review$/.exec(pathname);
      if (method === 'GET' && m) {
        const user = requireAuth();
        if (!user) return;
        const id = Number(m[1]);
        const att = db.attempts.find((a) => a.id === id);
        if (!att) {
          return sendError(
            route,
            404,
            `Attempt dengan ID ${id} tidak ditemukan`,
            'Not Found',
          );
        }
        if (att.userId !== user.id) {
          return sendError(
            route,
            403,
            'Anda tidak memiliki akses ke review attempt ini',
            'Forbidden',
          );
        }
        if (att.status === 'ONGOING') {
          return sendError(
            route,
            403,
            'Attempt masih berlangsung; review dan kunci jawaban belum dapat diakses',
            'Forbidden',
          );
        }
        const pkg =
          db.packages.find((p) => p.id === att.packageId) ?? db.packages[0];
        const allQuestions = pkg.subtests.flatMap((s) =>
          s.questions.filter((q) => q.deletedAt === null),
        );
        const reviewAnswers = allQuestions.map((q) => {
          const ans = att.answers.find((a) => a.questionId === q.id);
          const selectedOption = ans?.selectedOptionId
            ? q.options.find((o) => o.id === ans.selectedOptionId) ?? null
            : null;
          return {
            id: ans?.id ?? allocId(),
            uuid: ans?.uuid ?? `ans-empty-${q.id}`,
            attemptId: att.id,
            questionId: q.id,
            selectedOptionId: ans?.selectedOptionId ?? null,
            isDoubtful: ans?.isDoubtful ?? false,
            isCorrect: ans?.isCorrect ?? false,
            answeredAt: ans?.answeredAt ?? att.finishedAt ?? att.startedAt,
            createdAt: ans?.createdAt ?? att.startedAt,
            updatedAt: ans?.updatedAt ?? att.startedAt,
            selectedOption,
            question: q,
          };
        });
        return sendJson(route, 200, {
          ...att,
          tryoutPackage: serializePackageSummary(pkg),
          answers: reviewAnswers,
        });
      }
    }

    // ==================== J. NOTIFICATIONS ====================
    if (method === 'GET' && pathname === '/notifications/unread-count') {
      const user = requireAuth();
      if (!user) return;
      const unreadCount = db.notifications.filter(
        (n) => n.recipientId === user.id && !n.isRead,
      ).length;
      return sendJson(route, 200, { unreadCount });
    }

    if (method === 'PATCH' && pathname === '/notifications/read-all') {
      const user = requireAuth();
      if (!user) return;
      let updatedCount = 0;
      const ts = nowIso();
      for (const n of db.notifications) {
        if (n.recipientId === user.id && !n.isRead) {
          n.isRead = true;
          n.readAt = ts;
          updatedCount += 1;
        }
      }
      return sendJson(route, 200, {
        message: 'Semua notifikasi ditandai sudah dibaca',
        updatedCount,
      });
    }

    {
      const m = /^\/notifications\/(\d+)\/read$/.exec(pathname);
      if (method === 'PATCH' && m) {
        const user = requireAuth();
        if (!user) return;
        const id = Number(m[1]);
        const notif = db.notifications.find((n) => n.id === id);
        if (!notif) {
          return sendError(route, 404, 'Notifikasi tidak ditemukan', 'Not Found');
        }
        if (notif.recipientId !== user.id) {
          return sendError(
            route,
            403,
            'Anda tidak memiliki akses ke notifikasi ini',
            'Forbidden',
          );
        }
        notif.isRead = true;
        notif.readAt = notif.readAt ?? nowIso();
        return sendJson(route, 200, notif);
      }
    }

    if (method === 'GET' && pathname === '/notifications') {
      const user = requireAuth();
      if (!user) return;
      const page = Math.max(1, Number(url.searchParams.get('page') ?? 1));
      const limit = Math.min(
        100,
        Math.max(1, Number(url.searchParams.get('limit') ?? 20)),
      );
      const unreadOnly = url.searchParams.get('unreadOnly') === 'true';
      const mine = db.notifications.filter(
        (n) => n.recipientId === user.id && (!unreadOnly || !n.isRead),
      );
      const start = (page - 1) * limit;
      return sendJson(route, 200, {
        data: mine.slice(start, start + limit),
        total: mine.length,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(mine.length / limit)),
      });
    }

    // ==================== K. DISCUSSION Q&A ====================
    const buildReplyTree = (replies: MockReply[]) => {
      const byParent = new Map<number | null, MockReply[]>();
      for (const r of replies) {
        const key = r.parentReplyId ?? null;
        const list = byParent.get(key) ?? [];
        list.push(r);
        byParent.set(key, list);
      }
      const mapNode = (r: MockReply): Record<string, unknown> => {
        const author =
          db.users.find((u) => u.id === r.authorId) ?? db.users[0];
        return {
          id: r.id,
          uuid: r.uuid,
          threadId: r.threadId,
          authorId: r.authorId,
          parentReplyId: r.parentReplyId,
          content: r.content,
          isBestAnswer: r.isBestAnswer,
          upvoteCount: r.upvoteCount,
          createdAt: r.createdAt,
          updatedAt: r.updatedAt,
          author: toAuthorSummary(author),
          childReplies: (byParent.get(r.id) ?? []).map(mapNode),
        };
      };
      return (byParent.get(null) ?? []).map(mapNode);
    };

    const serializeDiscussionSummary = (d: MockDiscussion) => {
      const author = db.users.find((u) => u.id === d.authorId) ?? db.users[0];
      return {
        id: d.id,
        uuid: d.uuid,
        authorId: d.authorId,
        title: d.title,
        content: d.content,
        category: d.category,
        tryoutQuestionId: d.tryoutQuestionId,
        lessonId: d.lessonId,
        bountyCoins: d.bountyCoins,
        isResolved: d.isResolved,
        bestReplyId: d.bestReplyId,
        viewCount: d.viewCount,
        createdAt: d.createdAt,
        updatedAt: d.updatedAt,
        author: toAuthorSummary(author),
        _count: { replies: d.replies.length },
      };
    };

    if (method === 'GET' && pathname === '/discussions') {
      const page = Math.max(1, Number(url.searchParams.get('page') ?? 1));
      const limit = Math.min(
        100,
        Math.max(1, Number(url.searchParams.get('limit') ?? 20)),
      );
      const category = url.searchParams.get('category');
      const tryoutQuestionId = url.searchParams.get('tryoutQuestionId');
      const lessonId = url.searchParams.get('lessonId');
      const search = (url.searchParams.get('search') ?? '').toLowerCase();
      const isResolvedParam = url.searchParams.get('isResolved');

      const filtered = db.discussions
        .filter((d) => {
          if (d.deletedAt !== null) return false;
          if (category && d.category !== category) return false;
          if (tryoutQuestionId && d.tryoutQuestionId !== Number(tryoutQuestionId))
            return false;
          if (lessonId && d.lessonId !== Number(lessonId)) return false;
          if (
            search &&
            !d.title.toLowerCase().includes(search) &&
            !d.content.toLowerCase().includes(search)
          )
            return false;
          if (isResolvedParam !== null && isResolvedParam !== '') {
            if (d.isResolved !== (isResolvedParam === 'true')) return false;
          }
          return true;
        })
        .map(serializeDiscussionSummary);

      const start = (page - 1) * limit;
      return sendJson(route, 200, {
        data: filtered.slice(start, start + limit),
        total: filtered.length,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(filtered.length / limit)),
      });
    }

    if (method === 'POST' && pathname === '/discussions') {
      const user = requireAuth();
      if (!user) return;

      const title = String(body.title ?? '').trim();
      const content = String(body.content ?? '').trim();
      const category = (body.category || 'GENERAL') as MockDiscussion['category'];
      const tryoutQuestionId =
        body.tryoutQuestionId !== undefined && body.tryoutQuestionId !== null
          ? Number(body.tryoutQuestionId)
          : null;
      const lessonId =
        body.lessonId !== undefined && body.lessonId !== null
          ? Number(body.lessonId)
          : null;
      const bountyCoins = Number(body.bountyCoins ?? 0);

      if (!title || !content) {
        return sendError(
          route,
          400,
          ['title dan content wajib diisi'],
          'Bad Request',
        );
      }

      // 12 (category, tryoutQuestionId, lessonId) rules
      if (category === 'GENERAL') {
        if (tryoutQuestionId !== null) {
          return sendError(
            route,
            400,
            'Diskusi GENERAL tidak boleh menyertakan tryoutQuestionId',
            'Bad Request',
          );
        }
        if (lessonId !== null) {
          return sendError(
            route,
            400,
            'Diskusi GENERAL tidak boleh menyertakan lessonId',
            'Bad Request',
          );
        }
      } else if (category === 'TRYOUT_QUESTION') {
        if (lessonId !== null) {
          return sendError(
            route,
            400,
            'Diskusi TRYOUT_QUESTION tidak boleh menyertakan lessonId',
            'Bad Request',
          );
        }
        if (tryoutQuestionId === null || tryoutQuestionId < 1) {
          return sendError(
            route,
            400,
            'tryoutQuestionId wajib diisi untuk kategori TRYOUT_QUESTION',
            'Bad Request',
          );
        }
        if (!findQuestionById(tryoutQuestionId)) {
          return sendError(
            route,
            404,
            'Soal tryout tidak ditemukan',
            'Not Found',
          );
        }
      } else if (category === 'COURSE_LESSON') {
        if (tryoutQuestionId !== null) {
          return sendError(
            route,
            400,
            'Diskusi COURSE_LESSON tidak boleh menyertakan tryoutQuestionId',
            'Bad Request',
          );
        }
        if (lessonId === null || lessonId < 1) {
          return sendError(
            route,
            400,
            'lessonId wajib diisi untuk kategori COURSE_LESSON',
            'Bad Request',
          );
        }
        if (!findLessonById(lessonId)) {
          return sendError(
            route,
            404,
            'Materi pelajaran tidak ditemukan',
            'Not Found',
          );
        }
      } else {
        return sendError(
          route,
          400,
          ['category tidak valid'],
          'Bad Request',
        );
      }

      if (bountyCoins < 0 || !Number.isInteger(bountyCoins)) {
        return sendError(
          route,
          400,
          'bountyCoins harus bilangan bulat >= 0',
          'Bad Request',
        );
      }
      if (bountyCoins > 0) {
        const bal = Number(user.wallet.balance);
        if (bal < bountyCoins) {
          return sendError(
            route,
            400,
            'Saldo koin tidak mencukupi untuk dikunci sebagai bounty',
            'Bad Request',
          );
        }
        user.wallet.balance = (bal - bountyCoins).toFixed(2);
        user.wallet.lockedBalance += bountyCoins;
      }

      const id = allocId();
      const ts = nowIso();
      const created: MockDiscussion = {
        id,
        uuid: `disc-${id}`,
        authorId: user.id,
        title,
        content,
        category,
        tryoutQuestionId,
        lessonId,
        bountyCoins,
        isResolved: false,
        bestReplyId: null,
        viewCount: 0,
        createdAt: ts,
        updatedAt: ts,
        deletedAt: null,
        replies: [],
      };
      db.discussions.unshift(created);
      return sendJson(route, 201, {
        ...serializeDiscussionSummary(created),
      });
    }

    {
      const m = /^\/discussions\/replies\/(\d+)\/vote$/.exec(pathname);
      if (method === 'POST' && m) {
        const user = requireAuth();
        if (!user) return;
        const replyId = Number(m[1]);
        let targetReply: MockReply | null = null;
        for (const d of db.discussions) {
          const r = d.replies.find((x) => x.id === replyId);
          if (r) {
            targetReply = r;
            break;
          }
        }
        if (!targetReply) {
          return sendError(
            route,
            404,
            'Balasan diskusi tidak ditemukan',
            'Not Found',
          );
        }
        if (targetReply.authorId === user.id) {
          return sendError(
            route,
            400,
            'Tidak dapat memberikan vote pada balasan sendiri',
            'Bad Request',
          );
        }
        const idx = targetReply.votedByUserIds.indexOf(user.id);
        let voted: boolean;
        if (idx >= 0) {
          targetReply.votedByUserIds.splice(idx, 1);
          targetReply.upvoteCount = Math.max(0, targetReply.upvoteCount - 1);
          voted = false;
        } else {
          targetReply.votedByUserIds.push(user.id);
          targetReply.upvoteCount += 1;
          voted = true;
        }
        return sendJson(route, 200, {
          voted,
          upvoteCount: targetReply.upvoteCount,
        });
      }
    }

    {
      const m = /^\/discussions\/(\d+)\/replies$/.exec(pathname);
      if (method === 'POST' && m) {
        const user = requireAuth();
        if (!user) return;
        const threadId = Number(m[1]);
        const d = db.discussions.find(
          (x) => x.id === threadId && x.deletedAt === null,
        );
        if (!d) {
          return sendError(route, 404, 'Diskusi tidak ditemukan', 'Not Found');
        }
        const content = String(body.content ?? '').trim();
        if (!content) {
          return sendError(
            route,
            400,
            'Isi balasan tidak boleh kosong',
            'Bad Request',
          );
        }
        const parentReplyId =
          body.parentReplyId !== undefined && body.parentReplyId !== null
            ? Number(body.parentReplyId)
            : null;
        if (
          parentReplyId !== null &&
          !d.replies.some((r) => r.id === parentReplyId)
        ) {
          return sendError(
            route,
            400,
            'Balasan induk tidak berasal dari diskusi ini',
            'Bad Request',
          );
        }
        const id = allocId();
        const ts = nowIso();
        const reply: MockReply = {
          id,
          uuid: `rep-${id}`,
          threadId,
          authorId: user.id,
          parentReplyId,
          content,
          isBestAnswer: false,
          upvoteCount: 0,
          votedByUserIds: [],
          createdAt: ts,
          updatedAt: ts,
        };
        d.replies.push(reply);
        return sendJson(route, 201, {
          id: reply.id,
          uuid: reply.uuid,
          threadId: reply.threadId,
          authorId: reply.authorId,
          parentReplyId: reply.parentReplyId,
          content: reply.content,
          isBestAnswer: reply.isBestAnswer,
          upvoteCount: reply.upvoteCount,
          createdAt: reply.createdAt,
          updatedAt: reply.updatedAt,
          author: toAuthorSummary(user),
        });
      }
    }

    {
      const m = /^\/discussions\/(\d+)\/best-answer\/(\d+)$/.exec(pathname);
      if (method === 'POST' && m) {
        const user = requireAuth();
        if (!user) return;
        const threadId = Number(m[1]);
        const replyId = Number(m[2]);
        const d = db.discussions.find(
          (x) => x.id === threadId && x.deletedAt === null,
        );
        if (!d) {
          return sendError(route, 404, 'Diskusi tidak ditemukan', 'Not Found');
        }
        if (d.authorId !== user.id) {
          return sendError(
            route,
            403,
            'Hanya pemilik diskusi yang dapat memilih jawaban terbaik',
            'Forbidden',
          );
        }
        if (d.isResolved) {
          return sendError(
            route,
            400,
            'Diskusi sudah memiliki jawaban terbaik atau telah dihapus',
            'Bad Request',
          );
        }
        const reply = d.replies.find((r) => r.id === replyId);
        if (!reply) {
          return sendError(
            route,
            400,
            'Balasan tidak berasal dari diskusi ini',
            'Bad Request',
          );
        }
        if (reply.authorId === d.authorId) {
          return sendError(
            route,
            400,
            'Tidak dapat memilih balasan sendiri sebagai jawaban terbaik',
            'Bad Request',
          );
        }
        d.isResolved = true;
        d.bestReplyId = reply.id;
        reply.isBestAnswer = true;
        const replyAuthor = db.users.find((u) => u.id === reply.authorId);
        if (replyAuthor) {
          replyAuthor.profile.reputationPoints += 15;
          if (d.bountyCoins > 0) {
            user.wallet.lockedBalance = Math.max(
              0,
              user.wallet.lockedBalance - d.bountyCoins,
            );
            replyAuthor.wallet.balance = (
              Number(replyAuthor.wallet.balance) + d.bountyCoins
            ).toFixed(2);
          }
        }
        return sendJson(route, 200, {
          message: 'Jawaban terbaik berhasil dipilih',
          threadId: d.id,
          bestReplyId: reply.id,
          bountyCoinsAwarded: d.bountyCoins,
          reputationAwarded: 15,
        });
      }
    }

    {
      const m = /^\/discussions\/(\d+)$/.exec(pathname);
      if (m) {
        const id = Number(m[1]);
        const d = db.discussions.find(
          (x) => x.id === id && x.deletedAt === null,
        );
        if (method === 'GET') {
          if (!d) {
            return sendError(
              route,
              404,
              'Diskusi tidak ditemukan',
              'Not Found',
            );
          }
          d.viewCount += 1;
          const q = d.tryoutQuestionId
            ? findQuestionById(d.tryoutQuestionId)
            : null;
          const l = d.lessonId ? findLessonById(d.lessonId) : null;
          return sendJson(route, 200, {
            ...serializeDiscussionSummary(d),
            tryoutQuestion: q
              ? {
                  id: q.id,
                  uuid: q.uuid,
                  subtestId: q.subtestId,
                  questionText: q.questionText,
                  imageUrl: q.imageUrl,
                  questionType: q.questionType,
                }
              : null,
            lesson: l
              ? {
                  id: l.id,
                  uuid: l.uuid,
                  moduleId: l.moduleId,
                  title: l.title,
                  slug: l.slug,
                  estimatedReadMinutes: l.estimatedReadMinutes,
                  isPreviewFree: l.isPreviewFree,
                }
              : null,
            replies: buildReplyTree(d.replies),
          });
        }
        if (method === 'DELETE') {
          const user = requireAuth();
          if (!user) return;
          if (!d) {
            return sendError(
              route,
              404,
              'Diskusi tidak ditemukan',
              'Not Found',
            );
          }
          if (d.authorId !== user.id && user.role !== 'ADMIN') {
            return sendError(
              route,
              403,
              'Anda tidak memiliki akses untuk menghapus diskusi ini',
              'Forbidden',
            );
          }
          d.deletedAt = nowIso();
          let unlockedBountyCoins = 0;
          if (!d.isResolved && d.bountyCoins > 0) {
            const owner = db.users.find((u) => u.id === d.authorId);
            if (owner) {
              owner.wallet.lockedBalance = Math.max(
                0,
                owner.wallet.lockedBalance - d.bountyCoins,
              );
              owner.wallet.balance = (
                Number(owner.wallet.balance) + d.bountyCoins
              ).toFixed(2);
            }
            unlockedBountyCoins = d.bountyCoins;
          }
          return sendJson(route, 200, {
            message: 'Diskusi berhasil dihapus',
            id: d.id,
            unlockedBountyCoins,
          });
        }
      }
    }

    // ==================== L. GLOBAL CHAT (REST) ====================
    if (method === 'GET' && pathname === '/chat/messages') {
      const user = requireAuth();
      if (!user) return;
      const room = (url.searchParams.get('room') ?? 'GLOBAL').slice(0, 191);
      const limit = Number(url.searchParams.get('limit') ?? 50);
      if (limit > 100 || limit < 1) {
        return sendError(
          route,
          400,
          ['limit must not be greater than 100'],
          'Bad Request',
        );
      }
      const beforeIdParam = url.searchParams.get('beforeId');
      const beforeId = beforeIdParam ? Number(beforeIdParam) : null;
      const roomMessages = db.chatMessages
        .filter(
          (m) =>
            m.room === room &&
            m.deletedAt === null &&
            (beforeId === null || m.id < beforeId),
        )
        .sort((a, b) => a.id - b.id);
      const hasMore = roomMessages.length > limit;
      const slice = hasMore
        ? roomMessages.slice(roomMessages.length - limit)
        : roomMessages;
      return sendJson(route, 200, {
        room,
        data: slice.map(formatChatMessage),
        hasMore,
      });
    }

    if (method === 'POST' && pathname === '/chat/messages') {
      const user = requireAuth();
      if (!user) return;
      const room = String(body.room ?? 'GLOBAL').trim().slice(0, 191) || 'GLOBAL';
      const text = String(body.message ?? '').trim();
      if (!text) {
        return sendError(
          route,
          400,
          'Pesan chat tidak boleh kosong',
          'Bad Request',
        );
      }
      const replyToId =
        body.replyToId !== undefined && body.replyToId !== null
          ? Number(body.replyToId)
          : null;
      if (replyToId !== null) {
        const parent = db.chatMessages.find(
          (m) => m.id === replyToId && m.deletedAt === null,
        );
        if (!parent) {
          return sendError(
            route,
            404,
            'Pesan yang dibalas tidak ditemukan',
            'Not Found',
          );
        }
        if (parent.room !== room) {
          return sendError(
            route,
            400,
            'Pesan yang dibalas tidak berada di room yang sama',
            'Bad Request',
          );
        }
      }
      const created: MockChatMessage = {
        id: allocId(),
        uuid: `chat-${db.nextId}`,
        room,
        message: text,
        senderId: user.id,
        replyToId,
        createdAt: nowIso(),
        deletedAt: null,
      };
      db.chatMessages.push(created);
      const formatted = formatChatMessage(created);
      emitToRoom(room, 'newMessage', formatted);
      return sendJson(route, 201, formatted);
    }

    {
      const m = /^\/chat\/messages\/(\d+)$/.exec(pathname);
      if (method === 'DELETE' && m) {
        const user = requireAuth();
        if (!user) return;
        const id = Number(m[1]);
        const msg = db.chatMessages.find(
          (x) => x.id === id && x.deletedAt === null,
        );
        if (!msg) {
          return sendError(
            route,
            404,
            'Pesan chat tidak ditemukan',
            'Not Found',
          );
        }
        if (msg.senderId !== user.id && user.role !== 'ADMIN') {
          return sendError(
            route,
            403,
            'Anda tidak memiliki akses untuk menghapus pesan ini',
            'Forbidden',
          );
        }
        msg.deletedAt = nowIso();
        emitToRoom(msg.room, 'messageDeleted', {
          id: msg.id,
          uuid: msg.uuid,
          room: msg.room,
        });
        return sendJson(route, 200, {
          message: 'Pesan chat berhasil dihapus',
          id: msg.id,
          uuid: msg.uuid,
          room: msg.room,
        });
      }
    }

    if (method === 'GET' && pathname === '/') {
      await route.fulfill({
        status: 200,
        headers: {
          'Content-Type': 'text/plain',
          ...buildCorsHeaders(route),
        },
        body: 'BelajarKita API',
      });
      return;
    }

    return sendError(
      route,
      404,
      `Mock endpoint tidak ditemukan: ${method} ${pathname}`,
      'Not Found',
    );
  };

  await page.route('http://localhost:3000/**', handleApiRoute);
  await page.route('http://127.0.0.1:3000/**', handleApiRoute);

  const configuredApi = E2E_CONFIG.apiUrl.replace(/\/$/, '');
  if (
    configuredApi !== 'http://localhost:3000' &&
    configuredApi !== 'http://127.0.0.1:3000'
  ) {
    await page.route(`${configuredApi}/**`, handleApiRoute);
  }

  return {
    active: true,
    state: db,
    reset: () => {
      db = createInitialMockDb();
      overrides.seedMutator?.(db);
    },
    broadcastMessage: (input) => {
      const room = (input.room ?? 'GLOBAL').slice(0, 191) || 'GLOBAL';
      const senderId = input.senderId ?? 2;
      const created: MockChatMessage = {
        id: allocId(),
        uuid: `chat-${db.nextId}`,
        room,
        message: input.message,
        senderId,
        replyToId: input.replyToId ?? null,
        createdAt: nowIso(),
        deletedAt: null,
      };
      db.chatMessages.push(created);
      emitToRoom(room, 'newMessage', formatChatMessage(created));
    },
  };
}
