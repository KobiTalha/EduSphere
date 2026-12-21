import { MigrationInterface, QueryRunner } from 'typeorm';
export declare class AuditChangeValues1794233421571 implements MigrationInterface {
    name: string;
    up(queryRunner: QueryRunner): Promise<void>;
    down(queryRunner: QueryRunner): Promise<void>;
}
