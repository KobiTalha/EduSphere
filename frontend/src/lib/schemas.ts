import { z } from 'zod';

const utf8ByteLength = (val: string) => new TextEncoder().encode(val).length;

const httpUrlSchema = z
  .string()
  .trim()
  .max(2048, 'URL must be at most 2048 characters.')
  .refine(
    (value) => {
      try {
        const parsed = new URL(value);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
      } catch {
        return false;
      }
    },
    { message: 'Enter a valid URL starting with http:// or https://.' },
  );

const optionalHttpUrlSchema = z
  .string()
  .trim()
  .max(2048, 'URL must be at most 2048 characters.')
  .refine(
    (value) => {
      if (!value) return true;
      try {
        const parsed = new URL(value);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
      } catch {
        return false;
      }
    },
    { message: 'Enter a valid URL starting with http:// or https://.' },
  )
  .optional()
  .or(z.literal(''));

const maxTwoDecimals = (val: number) =>
  Math.abs(Math.round(val * 100) - val * 100) < 1e-6;

// --- Auth Schemas (match LoginDto, RegisterDto, ForgotPasswordDto, ResetPasswordDto) ---

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, 'Email address is required.')
    .max(254, 'Email must be at most 254 characters.')
    .email('Enter a valid email address.'),
  password: z.string().min(1, 'Password is required.'),
});
export type LoginFormValues = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(1, 'Full name is required.')
    .max(100, 'Full name must be at most 100 characters.'),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, 'Email address is required.')
    .max(254, 'Email must be at most 254 characters.')
    .email('Enter a valid email address.'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters.')
    .max(72, 'Password must be at most 72 characters.')
    .refine((v) => utf8ByteLength(v) <= 72, {
      message: 'Password must be at most 72 bytes.',
    }),
});
export type RegisterFormValues = z.infer<typeof registerSchema>;

export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, 'Email address is required.')
    .max(150, 'Email must be at most 150 characters.')
    .email('Enter a valid email address.'),
});
export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({
    token: z
      .string()
      .trim()
      .regex(/^[a-f0-9]{64}$/, 'Reset token must be a 64-character lowercase hex string.'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters.')
      .max(72, 'Password must be at most 72 characters.')
      .refine((v) => utf8ByteLength(v) >= 8 && utf8ByteLength(v) <= 72, {
        message: 'Password must be between 8 and 72 bytes.',
      }),
    confirm: z.string().min(1, 'Please confirm your new password.'),
  })
  .refine((data) => data.password === data.confirm, {
    path: ['confirm'],
    message: 'Passwords do not match.',
  });
export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;

// --- Profile Schema (matches UpdateProfileDto) ---

export const updateProfileSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(2, 'Full name must be at least 2 characters.')
    .max(120, 'Full name must be at most 120 characters.'),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(254, 'Email must be at most 254 characters.')
    .email('Enter a valid email address.'),
});
export type UpdateProfileFormValues = z.infer<typeof updateProfileSchema>;

// --- Course Schemas (match CreateCourseDto, UpdateCourseDto, TransferCourseDto) ---

export const courseSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, 'Course title must be at least 3 characters.')
    .max(200, 'Course title must be at most 200 characters.'),
  description: z
    .string()
    .trim()
    .min(1, 'Course description is required.')
    .max(5000, 'Description must be at most 5000 characters.'),
  category_id: z.string().uuid('Select a valid category.'),
  capacity: z.coerce
    .number({ invalid_type_error: 'Capacity must be a whole number.' })
    .int('Capacity must be a whole number.')
    .positive('Capacity must be at least 1.'),
});
export type CourseFormValues = z.infer<typeof courseSchema>;

export const transferCourseSchema = z.object({
  instructor_id: z.string().uuid('Select an active instructor.'),
});
export type TransferCourseFormValues = z.infer<typeof transferCourseSchema>;

// --- Category Schema (matches CreateCategoryDto / UpdateCategoryDto) ---

export const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Category name is required.')
    .max(100, 'Category name must be at most 100 characters.'),
  description: z
    .string()
    .trim()
    .max(1000, 'Description must be at most 1000 characters.')
    .optional()
    .or(z.literal('')),
});
export type CategoryFormValues = z.infer<typeof categorySchema>;

// --- Lesson Schema (matches CreateLessonDto / UpdateLessonDto) ---

export const lessonSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Lesson title is required.')
    .max(200, 'Lesson title must be at most 200 characters.'),
  description: z
    .string()
    .trim()
    .max(3000, 'Description must be at most 3000 characters.')
    .optional()
    .or(z.literal('')),
  content_url: optionalHttpUrlSchema,
  sequence_number: z.coerce
    .number({ invalid_type_error: 'Sequence number must be a whole number.' })
    .int('Sequence number must be a whole number.')
    .positive('Sequence number must be at least 1.'),
});
export type LessonFormValues = z.infer<typeof lessonSchema>;

// --- Assignment Schema (matches CreateAssignmentDto / UpdateAssignmentDto) ---

export const assignmentSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Assignment title is required.')
    .max(200, 'Assignment title must be at most 200 characters.'),
  instructions: z
    .string()
    .trim()
    .min(1, 'Instructions are required.')
    .max(5000, 'Instructions must be at most 5000 characters.'),
  deadline: z
    .string()
    .min(1, 'Deadline is required.')
    .refine((v) => !Number.isNaN(new Date(v).getTime()), {
      message: 'Enter a valid date and time.',
    }),
  max_marks: z.coerce
    .number({ invalid_type_error: 'Maximum marks must be a number.' })
    .positive('Maximum marks must be greater than 0.')
    .refine(maxTwoDecimals, {
      message: 'Maximum marks can have at most 2 decimal places.',
    }),
});
export type AssignmentFormValues = z.infer<typeof assignmentSchema>;

export const assignmentUpdateNoMarksSchema = assignmentSchema.omit({
  max_marks: true,
});
export type AssignmentUpdateNoMarksFormValues = z.infer<
  typeof assignmentUpdateNoMarksSchema
>;

// --- Submission, Grading, Recommendation Schemas ---

export const submissionSchema = z.object({
  submission_url: httpUrlSchema,
});
export type SubmissionFormValues = z.infer<typeof submissionSchema>;

export function createGradeSchema(maxMarks: number) {
  return z.object({
    marks_obtained: z.coerce
      .number({ invalid_type_error: 'Marks must be a number.' })
      .min(0, 'Marks cannot be negative.')
      .max(maxMarks, `Marks cannot exceed ${maxMarks}.`)
      .refine(maxTwoDecimals, {
        message: 'Marks can have at most 2 decimal places.',
      }),
    feedback: z
      .string()
      .trim()
      .max(5000, 'Feedback must be at most 5000 characters.')
      .optional()
      .or(z.literal('')),
  });
}
export type GradeFormValues = z.infer<ReturnType<typeof createGradeSchema>>;

export function createRecommendSchema(maxMarks: number) {
  return z.object({
    marks: z.coerce
      .number({ invalid_type_error: 'Recommended marks must be a number.' })
      .min(0, 'Marks cannot be negative.')
      .max(maxMarks, `Recommended marks cannot exceed ${maxMarks}.`)
      .refine(maxTwoDecimals, {
        message: 'Marks can have at most 2 decimal places.',
      }),
    feedback: z
      .string()
      .trim()
      .max(5000, 'Feedback must be at most 5000 characters.')
      .optional()
      .or(z.literal('')),
  });
}
export type RecommendFormValues = z.infer<
  ReturnType<typeof createRecommendSchema>
>;

// --- Admin Schemas (match CreateInstructorDto, UpdateUserRoleDto, AssignTaDto) ---

export const createInstructorSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(2, 'Full name must be at least 2 characters.')
    .max(120, 'Full name must be at most 120 characters.'),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(150, 'Email must be at most 150 characters.')
    .email('Enter a valid email address.'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters.')
    .max(72, 'Password must be at most 72 characters.'),
});
export type CreateInstructorFormValues = z.infer<typeof createInstructorSchema>;

export const updateInstructorSchema = updateProfileSchema;
export type UpdateInstructorFormValues = z.infer<typeof updateInstructorSchema>;

export const updateUserRoleSchema = z.object({
  role: z.enum(['ADMIN', 'INSTRUCTOR', 'TA', 'STUDENT'], {
    errorMap: () => ({ message: 'Select a valid role.' }),
  }),
});
export type UpdateUserRoleFormValues = z.infer<typeof updateUserRoleSchema>;

export const assignTaSchema = z.object({
  teaching_assistant_id: z
    .string()
    .uuid('Select an active teaching assistant.'),
  course_id: z.string().uuid('Select a course.'),
});
export type AssignTaFormValues = z.infer<typeof assignTaSchema>;
