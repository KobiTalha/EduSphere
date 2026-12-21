import { CallHandler, ExecutionContext, NestInterceptor } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Observable } from 'rxjs';
export declare class AuditInterceptor implements NestInterceptor {
    private readonly dataSource;
    constructor(dataSource: DataSource);
    intercept(context: ExecutionContext, next: CallHandler): Observable<unknown>;
    private actionFor;
    private unwrap;
    private readId;
    private safeJson;
}
