export type UserRole = 'STUDENT' | 'INSTRUCTOR' | 'TA' | 'ADMIN';

export type User = {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
  is_active?: boolean;
};

export type Course = {
  id: string;
  title: string;
  description: string;
  status: string;
  capacity: number;
  enrolled_count: number;
  category_id?: string;
  instructor_id?: string;
  category?: { id?: string; name: string };
  instructor?: { id?: string; full_name: string };
  created_at?: string;
  updated_at?: string;
};

export type Enrollment = {
  id: string;
  course_id: string;
  status: string;
  course?: Course;
  enrolled_at?: string;
};

export type ApiEnvelope<T> = {
  success: boolean;
  message?: string;
  data: T;
  meta?: Record<string, unknown>;
};
