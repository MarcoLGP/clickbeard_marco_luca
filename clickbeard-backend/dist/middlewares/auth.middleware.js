"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authMiddleware = authMiddleware;
exports.adminMiddleware = adminMiddleware;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const error_middleware_1 = require("./error.middleware");
function authMiddleware(req, res, next) {
    const token = req.cookies.accessToken;
    if (!token) {
        throw new error_middleware_1.AppError('Token JWT ausente nos cookies', 401);
    }
    try {
        const decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET || 'secret');
        req.user = decoded;
        next();
    }
    catch {
        throw new error_middleware_1.AppError('Token JWT inválido', 401);
    }
}
function adminMiddleware(req, res, next) {
    if (!req.user || req.user.role !== 'ADMIN') {
        throw new error_middleware_1.AppError('Acesso negado. Apenas administradores.', 403);
    }
    next();
}
//# sourceMappingURL=auth.middleware.js.map