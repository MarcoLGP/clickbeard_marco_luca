import prisma from '../utils/prisma';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { AppError } from '../middlewares/error.middleware';

export class AuthService {
  private generateTokens(userId: number, role: string) {
    const secret = process.env.JWT_SECRET || 'secret';
    const accessToken = jwt.sign(
      { id: userId, role },
      secret,
      { expiresIn: '15m' }
    );
    
    // Generate secure random string for refresh token
    const refreshToken = crypto.randomBytes(40).toString('hex');
    
    return { accessToken, refreshToken };
  }

  async register(name: string, email: string, password: string, role: 'CLIENT' | 'ADMIN' = 'CLIENT') {
    const userExists = await prisma.user.findUnique({ where: { email } });

    if (userExists) {
      throw new AppError('Email already in use');
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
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

  async login(email: string, password: string) {
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      throw new AppError('Invalid email or password', 401);
    }

    const passwordMatch = await bcrypt.compare(password, user.password);

    if (!passwordMatch) {
      throw new AppError('Invalid email or password', 401);
    }

    const { accessToken, refreshToken } = this.generateTokens(user.id, user.role);

    // Save refresh token in DB
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days

    await prisma.refreshToken.create({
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

  async refresh(token: string) {
    const refreshTokenRecord = await prisma.refreshToken.findUnique({
      where: { token },
      include: { user: true }
    });

    if (!refreshTokenRecord) {
      throw new AppError('Invalid refresh token', 401);
    }

    if (new Date() > refreshTokenRecord.expiresAt) {
      await prisma.refreshToken.delete({ where: { token } });
      throw new AppError('Refresh token expired', 401);
    }

    // Generate new tokens
    const { accessToken, refreshToken: newRefreshToken } = this.generateTokens(
      refreshTokenRecord.user.id, 
      refreshTokenRecord.user.role
    );

    // Delete old and save new
    await prisma.refreshToken.delete({ where: { token } });
    
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await prisma.refreshToken.create({
      data: {
        token: newRefreshToken,
        userId: refreshTokenRecord.user.id,
        expiresAt,
      }
    });

    return { accessToken, newRefreshToken };
  }

  async logout(token: string) {
    try {
      await prisma.refreshToken.delete({ where: { token } });
    } catch (err) {
      // If token doesn't exist, we don't care during logout
    }
  }
}
