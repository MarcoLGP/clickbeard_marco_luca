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
      throw new AppError('E-mail já está em uso');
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
      throw new AppError('E-mail ou senha inválidos', 401);
    }

    const passwordMatch = await bcrypt.compare(password, user.password);

    if (!passwordMatch) {
      throw new AppError('E-mail ou senha inválidos', 401);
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
      throw new AppError('Token de atualização inválido', 401);
    }

    if (new Date() > refreshTokenRecord.expiresAt) {
      await prisma.refreshToken.delete({ where: { token } });
      throw new AppError('Token de atualização expirado', 401);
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

  async changePassword(userId: number, currentPassword: string, newPassword: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new AppError('Usuário não encontrado', 404);
    }

    const passwordMatch = await bcrypt.compare(currentPassword, user.password);
    if (!passwordMatch) {
      throw new AppError('Senha atual incorreta', 401);
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword }
    });
  }

  async forgotPassword(email: string) {
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      return;
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    await prisma.resetToken.create({
      data: { token: rawToken, userId: user.id, expiresAt }
    });

    const resetLink = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/reset-password?token=${rawToken}`;

    const border = '╔══════════════════════════════════════════════════════════╗';
    const separator = '╠══════════════════════════════════════════════════════════╣';
    const footer = '╚══════════════════════════════════════════════════════════╝';
    const userLine = `║ Usuário: ${user.email.padEnd(40)}║`;
    const linkLine = `║ Link:    ${resetLink.padEnd(40)}║`;
    const expireLine = `║ Válido até: ${expiresAt.toLocaleString('pt-BR').padEnd(38)}║`;

    process.stdout.write('\n' + border + '\n');
    process.stdout.write('║         RECUPERAÇÃO DE SENHA                            ║\n');
    process.stdout.write(separator + '\n');
    process.stdout.write(userLine + '\n');
    process.stdout.write(linkLine + '\n');
    process.stdout.write(expireLine + '\n');
    process.stdout.write(footer + '\n\n');
  }

  async validateResetToken(token: string) {
    const record = await prisma.resetToken.findUnique({ where: { token } });

    if (!record) {
      return { valid: false, reason: 'Token de recuperação inválido' };
    }

    if (record.used) {
      return { valid: false, reason: 'Token de recuperação já foi utilizado' };
    }

    if (new Date() > record.expiresAt) {
      await prisma.resetToken.update({ where: { id: record.id }, data: { used: true } });
      return { valid: false, reason: 'Token de recuperação expirado' };
    }

    return { valid: true };
  }

  async resetPassword(token: string, newPassword: string) {
    const record = await prisma.resetToken.findUnique({ where: { token } });

    if (!record) {
      throw new AppError('Token de recuperação inválido', 401);
    }

    if (record.used) {
      throw new AppError('Token de recuperação já foi utilizado', 401);
    }

    if (new Date() > record.expiresAt) {
      await prisma.resetToken.update({ where: { id: record.id }, data: { used: true } });
      throw new AppError('Token de recuperação expirado', 401);
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await prisma.$transaction([
      prisma.user.update({
        where: { id: record.userId },
        data: { password: hashedPassword }
      }),
      prisma.resetToken.update({
        where: { id: record.id },
        data: { used: true }
      }),
    ]);
  }
}
