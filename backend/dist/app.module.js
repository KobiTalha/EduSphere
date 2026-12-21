"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const core_2 = require("@nestjs/core");
const http_exception_filter_1 = require("./common/filters/http-exception.filter");
const request_id_middleware_1 = require("./common/middleware/request-id.middleware");
const request_logger_middleware_1 = require("./common/middleware/request-logger.middleware");
const response_transform_interceptor_1 = require("./common/interceptors/response-transform.interceptor");
const timing_interceptor_1 = require("./common/interceptors/timing.interceptor");
const audit_interceptor_1 = require("./common/interceptors/audit.interceptor");
const core_3 = require("@nestjs/core");
const jwt_auth_guard_1 = require("./common/guards/jwt-auth.guard");
const roles_guard_1 = require("./common/guards/roles.guard");
const config_1 = require("@nestjs/config");
const typeorm_1 = require("@nestjs/typeorm");
const env_validation_1 = require("./config/env.validation");
const users_module_1 = require("./users/users.module");
const auth_module_1 = require("./auth/auth.module");
const test_access_controller_1 = require("./common/test-access.controller");
const categories_module_1 = require("./categories/categories.module");
const courses_module_1 = require("./courses/courses.module");
const lessons_module_1 = require("./lessons/lessons.module");
const notifications_module_1 = require("./notifications/notifications.module");
const enrollments_module_1 = require("./enrollments/enrollments.module");
const assignments_module_1 = require("./assignments/assignments.module");
const mail_module_1 = require("./mail/mail.module");
const submissions_module_1 = require("./submissions/submissions.module");
const audit_logs_module_1 = require("./audit-logs/audit-logs.module");
const admin_module_1 = require("./admin/admin.module");
const instructor_module_1 = require("./instructor/instructor.module");
const teaching_assistant_module_1 = require("./teaching-assistant/teaching-assistant.module");
let AppModule = class AppModule {
    configure(consumer) {
        consumer
            .apply(request_id_middleware_1.RequestIdMiddleware, request_logger_middleware_1.RequestLoggerMiddleware)
            .forRoutes({
            path: '*',
            method: common_1.RequestMethod.ALL,
        });
    }
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                envFilePath: '.env',
                validationSchema: env_validation_1.envValidationSchema,
            }),
            typeorm_1.TypeOrmModule.forRootAsync({
                imports: [config_1.ConfigModule],
                inject: [config_1.ConfigService],
                useFactory: (configService) => ({
                    type: 'postgres',
                    host: configService.get('DB_HOST'),
                    port: configService.get('DB_PORT'),
                    username: configService.get('DB_USERNAME'),
                    password: configService.get('DB_PASSWORD'),
                    database: configService.get('DB_NAME'),
                    autoLoadEntities: true,
                    synchronize: false,
                    migrationsRun: false,
                }),
            }),
            users_module_1.UsersModule,
            auth_module_1.AuthModule,
            categories_module_1.CategoriesModule,
            courses_module_1.CoursesModule,
            lessons_module_1.LessonsModule,
            notifications_module_1.NotificationsModule,
            enrollments_module_1.EnrollmentsModule,
            assignments_module_1.AssignmentsModule,
            mail_module_1.MailModule,
            submissions_module_1.SubmissionsModule,
            audit_logs_module_1.AuditLogsModule,
            admin_module_1.AdminModule,
            instructor_module_1.InstructorModule,
            teaching_assistant_module_1.TeachingAssistantModule,
        ],
        providers: [
            {
                provide: core_2.APP_FILTER,
                useClass: http_exception_filter_1.HttpExceptionFilter,
            },
            {
                provide: core_3.APP_GUARD,
                useClass: jwt_auth_guard_1.JwtAuthGuard,
            },
            {
                provide: core_3.APP_GUARD,
                useClass: roles_guard_1.RolesGuard,
            },
            {
                provide: core_1.APP_INTERCEPTOR,
                useClass: timing_interceptor_1.TimingInterceptor,
            },
            {
                provide: core_1.APP_INTERCEPTOR,
                useClass: audit_interceptor_1.AuditInterceptor,
            },
            {
                provide: core_1.APP_INTERCEPTOR,
                useClass: response_transform_interceptor_1.ResponseTransformInterceptor,
            },
        ],
        controllers: [test_access_controller_1.TestAccessController],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map