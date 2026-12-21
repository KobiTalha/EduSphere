"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var HttpExceptionFilter_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.HttpExceptionFilter = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("typeorm");
let HttpExceptionFilter = HttpExceptionFilter_1 = class HttpExceptionFilter {
    logger = new common_1.Logger(HttpExceptionFilter_1.name);
    catch(exception, host) {
        const context = host.switchToHttp();
        const request = context.getRequest();
        const response = context.getResponse();
        let status = common_1.HttpStatus.INTERNAL_SERVER_ERROR;
        let message = 'Internal server error';
        let error = 'Internal Server Error';
        if (exception instanceof common_1.HttpException) {
            status = exception.getStatus();
            const exceptionResponse = exception.getResponse();
            if (typeof exceptionResponse === 'string') {
                message = exceptionResponse;
            }
            else if (typeof exceptionResponse === 'object' &&
                exceptionResponse !== null) {
                const body = exceptionResponse;
                message = body.message ?? message;
                error = body.error ?? error;
            }
        }
        else if (exception instanceof typeorm_1.QueryFailedError) {
            const driverError = exception.driverError;
            const code = driverError?.code;
            switch (code) {
                case '23505':
                    status = common_1.HttpStatus.CONFLICT;
                    error = 'Conflict';
                    message = 'A record with this information already exists';
                    break;
                case '23503':
                    status = common_1.HttpStatus.CONFLICT;
                    error = 'Conflict';
                    message = 'This operation conflicts with an existing relationship';
                    break;
                case '23502':
                case '23514':
                case '22P02':
                    status = common_1.HttpStatus.BAD_REQUEST;
                    error = 'Bad Request';
                    message = 'The supplied data is invalid';
                    break;
                default:
                    status = common_1.HttpStatus.INTERNAL_SERVER_ERROR;
                    error = 'Internal Server Error';
                    message = 'Internal server error';
            }
        }
        if (status >= 500) {
            this.logger.error(`Request failed: ${request.method} ${request.originalUrl}`, exception instanceof Error
                ? exception.stack
                : String(exception));
            message = 'Internal server error';
            error = 'Internal Server Error';
        }
        response.status(status).json({
            success: false,
            statusCode: status,
            error,
            message,
            meta: {
                timestamp: new Date().toISOString(),
                path: request.originalUrl,
                requestId: request.requestId ?? null,
            },
        });
    }
};
exports.HttpExceptionFilter = HttpExceptionFilter;
exports.HttpExceptionFilter = HttpExceptionFilter = HttpExceptionFilter_1 = __decorate([
    (0, common_1.Catch)()
], HttpExceptionFilter);
//# sourceMappingURL=http-exception.filter.js.map