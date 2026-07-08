import { describe, it, expect, beforeEach } from 'vitest';
import bcrypt from 'bcrypt';
import { AuthService } from '../src/services/auth.service';
import { mockPrisma } from './setup';

const authService = new AuthService();

beforeEach(() => {
  Object.values(mockPrisma).forEach(model =>
    Object.values(model).forEach(fn => fn.mockReset())
  );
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
        .rejects.toThrow('Email already in use');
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
        .rejects.toThrow('Invalid email or password');
    });

    it('throws on wrong password', async () => {
      const hashedPassword = await bcrypt.hash('correct', 10);
      mockPrisma.user.findUnique.mockResolvedValue({
        id: 1, name: 'Test', email: 'test@test.com',
        password: hashedPassword, role: 'CLIENT',
        createdAt: new Date(), updatedAt: new Date(),
      });

      await expect(authService.login('test@test.com', 'wrong'))
        .rejects.toThrow('Invalid email or password');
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
        .rejects.toThrow('Invalid refresh token');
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
