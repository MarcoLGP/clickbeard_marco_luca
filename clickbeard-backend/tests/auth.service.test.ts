import { describe, it, expect, beforeEach } from 'vitest';
import bcrypt from 'bcrypt';
import { AuthService } from '../src/services/auth.service';
import { mockPrisma } from './setup';

const authService = new AuthService();

beforeEach(() => {
  Object.values(mockPrisma).forEach(model => {
    if (typeof model === 'object' && model !== null) {
      Object.values(model).forEach(fn => {
        if (fn && typeof fn.mockReset === 'function') fn.mockReset();
      });
    }
  });
});

describe('AuthService', () => {
  describe('register', () => {
    it('creates a new user when email is not taken', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);
      mockPrisma.user.create.mockResolvedValue({
        id: 1, name: 'Test', email: 'test@test.com',
        password: 'hashed', role: 'CLIENT',
        createdAt: new Date(), updatedAt: new Date(),
      });

      const result = await authService.register('Test', 'test@test.com', '123456');

      expect(result).not.toHaveProperty('password');
      expect(result.email).toBe('test@test.com');
    });

    it('throws if email is already in use', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({ id: 1 } as any);

      await expect(authService.register('Test', 'test@test.com', '123456'))
        .rejects.toThrow('E-mail já está em uso');
    });
  });

  describe('login', () => {
    it('returns user and tokens on valid credentials', async () => {
      const hashedPassword = await bcrypt.hash('123456', 10);
      mockPrisma.user.findUnique.mockResolvedValue({
        id: 1, name: 'Test', email: 'test@test.com',
        password: hashedPassword, role: 'ADMIN',
        createdAt: new Date(), updatedAt: new Date(),
      });
      mockPrisma.refreshToken.create.mockResolvedValue({});

      const result = await authService.login('test@test.com', '123456');

      expect(result).not.toHaveProperty('password');
      expect(result.accessToken).toBeTruthy();
      expect(result.refreshToken).toBeTruthy();
    });

    it('throws on invalid email', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);

      await expect(authService.login('wrong@test.com', '123456'))
        .rejects.toThrow('E-mail ou senha inválidos');
    });

    it('throws on wrong password', async () => {
      const hashedPassword = await bcrypt.hash('correct', 10);
      mockPrisma.user.findUnique.mockResolvedValue({
        id: 1, name: 'Test', email: 'test@test.com',
        password: hashedPassword, role: 'CLIENT',
        createdAt: new Date(), updatedAt: new Date(),
      });

      await expect(authService.login('test@test.com', 'wrong'))
        .rejects.toThrow('E-mail ou senha inválidos');
    });
  });

  describe('refresh', () => {
    it('returns new tokens when refresh token is valid', async () => {
      const future = new Date();
      future.setDate(future.getDate() + 1);
      mockPrisma.refreshToken.findUnique.mockResolvedValue({
        token: 'old-token',
        userId: 1,
        expiresAt: future,
        user: { id: 1, role: 'CLIENT' },
      });
      mockPrisma.refreshToken.delete.mockResolvedValue({});
      mockPrisma.refreshToken.create.mockResolvedValue({});

      const result = await authService.refresh('valid-token');

      expect(result.accessToken).toBeTruthy();
      expect(result.newRefreshToken).toBeTruthy();
    });

    it('throws when token is invalid', async () => {
      mockPrisma.refreshToken.findUnique.mockResolvedValue(null);

      await expect(authService.refresh('invalid-token'))
        .rejects.toThrow('Token de atualização inválido');
    });

    it('throws when token is expired and deletes it', async () => {
      const past = new Date();
      past.setDate(past.getDate() - 1);
      mockPrisma.refreshToken.findUnique.mockResolvedValue({
        token: 'expired-token',
        userId: 1,
        expiresAt: past,
        user: { id: 1, role: 'CLIENT' },
      });

      await expect(authService.refresh('expired-token'))
        .rejects.toThrow('Token de atualização expirado');

      expect(mockPrisma.refreshToken.delete).toHaveBeenCalledWith({ where: { token: 'expired-token' } });
    });
  });

  describe('changePassword', () => {
    it('changes password when current password is correct', async () => {
      const hashedPassword = await bcrypt.hash('old123', 10);
      mockPrisma.user.findUnique.mockResolvedValue({
        id: 1, name: 'Test', email: 'test@test.com',
        password: hashedPassword, role: 'CLIENT',
        createdAt: new Date(), updatedAt: new Date(),
      });
      mockPrisma.user.update.mockResolvedValue({} as any);

      await authService.changePassword(1, 'old123', 'new456');

      expect(mockPrisma.user.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { password: expect.any(String) },
      });
    });

    it('throws 404 when user is not found', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);

      await expect(authService.changePassword(999, 'old', 'new'))
        .rejects.toThrow('Usuário não encontrado');
    });

    it('throws 401 when current password is wrong', async () => {
      const hashedPassword = await bcrypt.hash('correct', 10);
      mockPrisma.user.findUnique.mockResolvedValue({
        id: 1, name: 'Test', email: 'test@test.com',
        password: hashedPassword, role: 'CLIENT',
        createdAt: new Date(), updatedAt: new Date(),
      });

      await expect(authService.changePassword(1, 'wrong', 'new456'))
        .rejects.toThrow('Senha atual incorreta');
    });
  });

  describe('forgotPassword', () => {
    it('logs reset link when user exists', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({ id: 1, email: 'test@test.com' } as any);
      mockPrisma.resetToken.create.mockResolvedValue({} as any);

      await authService.forgotPassword('test@test.com');

      expect(mockPrisma.resetToken.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ userId: 1 })
        })
      );
    });

    it('does nothing when user does not exist', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);

      await authService.forgotPassword('ghost@test.com');

      expect(mockPrisma.resetToken.create).not.toHaveBeenCalled();
    });
  });

  describe('resetPassword', () => {
    it('resets password with valid token', async () => {
      const future = new Date(Date.now() + 60 * 60 * 1000);
      mockPrisma.resetToken.findUnique.mockResolvedValue({
        id: 1, token: 'valid-token', userId: 1, expiresAt: future, used: false,
      } as any);
      mockPrisma.user.update.mockResolvedValue({} as any);
      mockPrisma.resetToken.update.mockResolvedValue({} as any);

      await authService.resetPassword('valid-token', 'newPass123');

      expect(mockPrisma.user.update).toHaveBeenCalledWith(
        expect.objectContaining({ where: { id: 1 } })
      );
      expect(mockPrisma.resetToken.update).toHaveBeenCalledWith(
        expect.objectContaining({ where: { id: 1 }, data: { used: true } })
      );
    });

    it('throws when token is invalid', async () => {
      mockPrisma.resetToken.findUnique.mockResolvedValue(null);

      await expect(authService.resetPassword('invalid', 'newPass'))
        .rejects.toThrow('Token de recuperação inválido');
    });

    it('throws when token is already used', async () => {
      mockPrisma.resetToken.findUnique.mockResolvedValue({
        id: 1, token: 'used-token', userId: 1, expiresAt: new Date(), used: true,
      } as any);

      await expect(authService.resetPassword('used-token', 'newPass'))
        .rejects.toThrow('Token de recuperação já foi utilizado');
    });

    it('throws when token is expired and marks it used', async () => {
      const past = new Date(Date.now() - 60 * 60 * 1000);
      mockPrisma.resetToken.findUnique.mockResolvedValue({
        id: 1, token: 'expired-token', userId: 1, expiresAt: past, used: false,
      } as any);
      mockPrisma.resetToken.update.mockResolvedValue({} as any);

      await expect(authService.resetPassword('expired-token', 'newPass'))
        .rejects.toThrow('Token de recuperação expirado');

      expect(mockPrisma.resetToken.update).toHaveBeenCalledWith(
        expect.objectContaining({ where: { id: 1 }, data: { used: true } })
      );
    });
  });

  describe('logout', () => {
    it('deletes the refresh token', async () => {
      mockPrisma.refreshToken.delete.mockResolvedValue({});

      await authService.logout('some-token');
      expect(mockPrisma.refreshToken.delete).toHaveBeenCalledWith({ where: { token: 'some-token' } });
    });

    it('does not throw when token does not exist', async () => {
      mockPrisma.refreshToken.delete.mockRejectedValue(new Error('Not found'));

      await expect(authService.logout('ghost-token')).resolves.not.toThrow();
    });
  });
});
