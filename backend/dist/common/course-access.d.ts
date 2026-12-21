import { EntityManager } from 'typeorm';
export declare function assertTaAssigned(manager: EntityManager, courseId: string, userId: string): Promise<void>;
