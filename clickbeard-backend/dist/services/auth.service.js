"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const prisma_1 = __importDefault(require("../utils/prisma"));
const bcrypt_1 = __importDefault(require("bcrypt"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const crypto_1 = __importDefault(require("crypto"));
const error_middleware_1 = require("../middlewares/error.middleware");
class AuthService {
    generateTokens(userId, role) {
        const secret = process.env.JWT_SECRET || 'secret';
        const accessToken = jsonwebtoken_1.default.sign({ id: userId, role }, secret, { expiresIn: '15m' });
        // Generate secure random string for refresh token
        const refreshToken = crypto_1.default.randomBytes(40).toString('hex');
        return { accessToken, refreshToken };
    }
    async register(name, email, password, role = 'CLIENT') {
        const userExists = await prisma_1.default.user.findUnique({ where: { email } });
        if (userExists) {
            throw new error_middleware_1.AppError('E-mail já está em uso');
        }
        const hashedPassword = await bcrypt_1.default.hash(password, 10);
        const user = await prisma_1.default.user.create({
            data: {
                name,
                email,
                password: hashedPassword,
                role,
            },
        });
        const { password: _, ...userWithoutPassword } = user;
        return userWithoutPassword;
    }
    async login(email, password) {
        const user = await prisma_1.default.user.findUnique({ where: { email } });
        if (!user) {
            throw new error_middleware_1.AppError('E-mail ou senha inválidos', 401);
        }
        const passwordMatch = await bcrypt_1.default.compare(password, user.password);
        if (!passwordMatch) {
            throw new error_middleware_1.AppError('E-mail ou senha inválidos', 401);
        }
        const { accessToken, refreshToken } = this.generateTokens(user.id, user.role);
        // Save refresh token in DB
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7); // 7 days
        await prisma_1.default.refreshToken.create({
            data: {
                token: refreshToken,
                userId: user.id,
                expiresAt,
            }
        });
        const { password: _, ...userWithoutPassword } = user;
        return {
            user: userWithoutPassword,
            accessToken,
            refreshToken
        };
    }
    async refresh(token) {
        const refreshTokenRecord = await prisma_1.default.refreshToken.findUnique({
            where: { token },
            include: { user: true }
        });
        if (!refreshTokenRecord) {
            throw new error_middleware_1.AppError('Token de atualização inválido', 401);
        }
        if (new Date() > refreshTokenRecord.expiresAt) {
            await prisma_1.default.refreshToken.delete({ where: { token } });
            throw new error_middleware_1.AppError('Token de atualização expirado', 401);
        }
        // Generate new tokens
        const { accessToken, refreshToken: newRefreshToken } = this.generateTokens(refreshTokenRecord.user.id, refreshTokenRecord.user.role);
        // Delete old and save new
        await prisma_1.default.refreshToken.delete({ where: { token } });
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7);
        await prisma_1.default.refreshToken.create({
            data: {
                token: newRefreshToken,
                userId: refreshTokenRecord.user.id,
                expiresAt,
            }
        });
        return { accessToken, newRefreshToken };
    }
    async logout(token) {
        try {
            await prisma_1.default.refreshToken.delete({ where: { token } });
        }
        catch (err) {
            // If token doesn't exist, we don't care during logout
        }
    }
}
exports.AuthService = AuthService;
//# sourceMappingURL=auth.service.js.map