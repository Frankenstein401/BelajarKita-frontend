import { api } from '@/lib/api';
import type {
  Course,
  CourseDetail,
  CourseListResponse,
  CourseModule,
  CourseProgressSummary,
  CreateBlockDto,
  CreateCourseDto,
  CreateLessonDto,
  CreateModuleDto,
  LessonContentBlock,
  LessonDetail,
  LessonMaterial,
  QueryCourseDto,
  ReorderBlocksDto,
  ReorderModulesDto,
  SuccessResponse,
  TrackProgressDto,
  UpdateBlockDto,
  UpdateCourseDto,
  UpdateLessonDto,
  UpdateModuleDto,
  UserLessonProgress,
} from '@/types/api';

export const courseService = {
  async list(params?: QueryCourseDto): Promise<CourseListResponse> {
    const { data } = await api.get<CourseListResponse>('/courses', { params });
    return data;
  },
  async getById(id: number): Promise<CourseDetail> {
    const { data } = await api.get<CourseDetail>(`/courses/id/${id}`);
    return data;
  },
  async getBySlug(slug: string): Promise<CourseDetail> {
    const { data } = await api.get<CourseDetail>(`/courses/${slug}`);
    return data;
  },
  async create(dto: CreateCourseDto): Promise<Course> {
    const { data } = await api.post<Course>('/courses', dto);
    return data;
  },
  async update(id: number, dto: UpdateCourseDto): Promise<Course> {
    const { data } = await api.patch<Course>(`/courses/${id}`, dto);
    return data;
  },
  async remove(id: number): Promise<Course> {
    const { data } = await api.delete<Course>(`/courses/${id}`);
    return data;
  },

  // Modules
  async listModules(courseId: number): Promise<CourseModule[]> {
    const { data } = await api.get<CourseModule[]>(`/courses/${courseId}/modules`);
    return data;
  },
  async createModule(courseId: number, dto: CreateModuleDto): Promise<CourseModule> {
    const { data } = await api.post<CourseModule>(
      `/courses/${courseId}/modules`,
      dto,
    );
    return data;
  },
  async updateModule(
    courseId: number,
    moduleId: number,
    dto: UpdateModuleDto,
  ): Promise<CourseModule> {
    const { data } = await api.patch<CourseModule>(
      `/courses/${courseId}/modules/${moduleId}`,
      dto,
    );
    return data;
  },
  async removeModule(courseId: number, moduleId: number): Promise<CourseModule> {
    const { data } = await api.delete<CourseModule>(
      `/courses/${courseId}/modules/${moduleId}`,
    );
    return data;
  },
  async reorderModules(
    courseId: number,
    dto: ReorderModulesDto,
  ): Promise<SuccessResponse> {
    const { data } = await api.post<SuccessResponse>(
      `/courses/${courseId}/modules/reorder`,
      dto,
    );
    return data;
  },

  // Lessons & Content Blocks
  async createLesson(moduleId: number, dto: CreateLessonDto): Promise<LessonMaterial> {
    const { data } = await api.post<LessonMaterial>(
      `/modules/${moduleId}/lessons`,
      dto,
    );
    return data;
  },
  async getLesson(id: number): Promise<LessonDetail> {
    const { data } = await api.get<LessonDetail>(`/lessons/${id}`);
    return data;
  },
  async updateLesson(id: number, dto: UpdateLessonDto): Promise<LessonMaterial> {
    const { data } = await api.patch<LessonMaterial>(`/lessons/${id}`, dto);
    return data;
  },
  async removeLesson(id: number): Promise<LessonMaterial> {
    const { data } = await api.delete<LessonMaterial>(`/lessons/${id}`);
    return data;
  },
  async createBlock(
    lessonId: number,
    dto: CreateBlockDto,
  ): Promise<LessonContentBlock> {
    const { data } = await api.post<LessonContentBlock>(
      `/lessons/${lessonId}/blocks`,
      dto,
    );
    return data;
  },
  async updateBlock(
    lessonId: number,
    blockId: number,
    dto: UpdateBlockDto,
  ): Promise<LessonContentBlock> {
    const { data } = await api.patch<LessonContentBlock>(
      `/lessons/${lessonId}/blocks/${blockId}`,
      dto,
    );
    return data;
  },
  async removeBlock(lessonId: number, blockId: number): Promise<SuccessResponse> {
    const { data } = await api.delete<SuccessResponse>(
      `/lessons/${lessonId}/blocks/${blockId}`,
    );
    return data;
  },
  async reorderBlocks(
    lessonId: number,
    dto: ReorderBlocksDto,
  ): Promise<SuccessResponse> {
    const { data } = await api.post<SuccessResponse>(
      `/lessons/${lessonId}/blocks/reorder`,
      dto,
    );
    return data;
  },

  // Progress
  async trackProgress(
    lessonId: number,
    dto: TrackProgressDto,
  ): Promise<UserLessonProgress> {
    const { data } = await api.post<UserLessonProgress>(
      `/lessons/${lessonId}/progress`,
      dto,
    );
    return data;
  },
  async completeLesson(lessonId: number): Promise<UserLessonProgress> {
    const { data } = await api.post<UserLessonProgress>(
      `/lessons/${lessonId}/complete`,
    );
    return data;
  },
  async getCourseProgress(courseId: number): Promise<CourseProgressSummary> {
    const { data } = await api.get<CourseProgressSummary>(
      `/courses/${courseId}/progress`,
    );
    return data;
  },
  async getCourseMyProgress(courseId: number): Promise<UserLessonProgress[]> {
    const { data } = await api.get<UserLessonProgress[]>(
      `/courses/${courseId}/my-progress`,
    );
    return data;
  },
};
