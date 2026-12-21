"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ApiCommonErrors = ApiCommonErrors;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
function ApiCommonErrors() {
    return (0, common_1.applyDecorators)((0, swagger_1.ApiResponse)({
        status: 400,
        description: 'Bad request or validation failure',
    }), (0, swagger_1.ApiResponse)({
        status: 401,
        description: 'Authentication required',
    }), (0, swagger_1.ApiResponse)({
        status: 403,
        description: 'Insufficient permissions',
    }), (0, swagger_1.ApiResponse)({
        status: 404,
        description: 'Resource not found',
    }), (0, swagger_1.ApiResponse)({
        status: 409,
        description: 'Database or business-rule conflict',
    }), (0, swagger_1.ApiResponse)({
        status: 500,
        description: 'Unexpected server error',
    }));
}
//# sourceMappingURL=api-error-responses.decorator.js.map