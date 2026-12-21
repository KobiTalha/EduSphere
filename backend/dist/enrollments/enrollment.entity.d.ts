import { EnrollmentStatus } from '../common/enums/enrollment-status.enum';
import { User } from '../users/user.entity';
import { Course } from '../courses/course.entity';
export declare class Enrollment {
    id: string;
    student_id: string;
    course_id: string;
    status: EnrollmentStatus;
    enrolled_at: Date;
    completed_at: Date;
    student: User;
    course: Course;
}
