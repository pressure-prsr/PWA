import { UserRole } from './common';

export type AccessTier = 'free' | 'premium';
export type ContentStatus = 'draft' | 'pending_review' | 'approved' | 'published' | 'archived';

export interface Profile {
  id: string;
  display_name: string;
  avatar_url: string | null;
  preferred_language: string;
  daily_goal_minutes: number;
  is_disabled: boolean;
  disabled_reason: string | null;
  created_at: string;
  updated_at: string;
}

export interface UserRoleRecord {
  id: string;
  user_id: string;
  role: UserRole;
  created_at: string;
}

export interface Category {
  id: string;
  parent_id: string | null;
  name: string;
  slug: string;
  description: string;
  icon: string;
  cover_image: string | null;
  sort_order: number;
  is_featured: boolean;
  is_active: boolean;
  archived_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Course {
  id: string;
  category_id: string;
  title: string;
  slug: string;
  description: string;
  thumbnail_url: string | null;
  difficulty: string;
  language: string;
  target_audience: string;
  access_tier: AccessTier;
  estimated_minutes: number;
  status: ContentStatus;
  is_featured: boolean;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface CourseLevel {
  id: string;
  course_id: string;
  title: string;
  description: string;
  sort_order: number;
  created_at: string;
}

export interface Chapter {
  id: string;
  level_id: string;
  title: string;
  description: string;
  sort_order: number;
  created_at: string;
}

export interface Lesson {
  id: string;
  chapter_id: string;
  title: string;
  slug: string;
  description: string;
  content_json: unknown[];
  content_schema_version: number;
  estimated_minutes: number;
  access_tier: AccessTier;
  status: ContentStatus;
  sort_order: number;
  created_at: string;
  updated_at: string;
}
