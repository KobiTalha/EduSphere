import type { Course, User } from './index';

export type Row = { id: string; [key: string]: unknown };

export type Category = {
  id: string;
  name: string;
  description?: string | null;
};

export type Lesson = {
  id: string;
  course_id: string;
  title: string;
  description?: string | null;
  content_url?: string | null;
  sequence_number: number;
  completed_at?: string | null;
};

export type Assignment = {
  id: string;
  course_id: string;
  title: string;
  instructions: string;
  deadline: string;
  max_marks: number | string;
};

export type Submission = {
  id: string;
  assignment_id: string;
  student_id: string;
  submission_url: string;
  submitted_at: string;
  marks_obtained?: number | string | null;
  feedback?: string | null;
  graded_at?: string | null;
  recommended_marks?: number | string | null;
  recommendation_feedback?: string | null;
  student?: User;
  assignment?: Assignment;
};

export type Enrollment = {
  id: string;
  course_id: string;
  status: string;
  course?: Course;
  enrolled_at?: string;
};

export type Progress = {
  completed_lessons: number;
  total_lessons: number;
  percentage: number;
  lessons: Lesson[];
};

export type Notification = {
  id: string;
  type: string;
  subject: string;
  status: string;
  created_at: string;
  sent_at?: string | null;
};

export type Review = {
  id: string;
  teaching_assistant_name?: string;
  recommended_marks: number | string;
  feedback?: string | null;
  created_at: string;
};
