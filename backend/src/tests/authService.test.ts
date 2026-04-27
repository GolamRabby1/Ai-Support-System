import { AuthService } from '../services/authService';
import { User } from '../models/User';
import { AppError } from '../middleware/errorHandler';

// Mock mongoose model
jest.mock('../models/User');

const mockUser = {
  _id: '507f1f77bcf86cd799439011',
  name: 'Test User',
  email: 'test@example.com',
  password: 'hashed_password',
  role: 'user' as const,
  isActive: true,
  lastLogin: null,
  comparePassword: jest.fn(),
  save: jest.fn(),
  toJSON: jest.fn().mockReturnValue({
    _id: '507f1f77bcf86cd799439011',
    name: 'Test User',
    email: 'test@example.com',
    role: 'user',
    isActive: true,
  }),
};

describe('AuthService', () => {
  let authService: AuthService;

  beforeEach(() => {
    authService = new AuthService();
    jest.clearAllMocks();
    process.env.JWT_SECRET = 'test_secret_key_for_testing';
    process.env.JWT_REFRESH_SECRET = 'test_refresh_secret';
    process.env.JWT_EXPIRES_IN = '7d';
    process.env.JWT_REFRESH_EXPIRES_IN = '30d';
  });

  describe('register', () => {
    it('should register a new user successfully', async () => {
      (User.findOne as jest.Mock).mockResolvedValue(null);
      (User.create as jest.Mock).mockResolvedValue(mockUser);

      const result = await authService.register({
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
      });

      expect(result).toHaveProperty('tokens');
      expect(result.tokens).toHaveProperty('accessToken');
      expect(result.tokens).toHaveProperty('refreshToken');
      expect(User.findOne).toHaveBeenCalledWith({ email: 'test@example.com' });
    });

    it('should throw 409 if email already exists', async () => {
      (User.findOne as jest.Mock).mockResolvedValue(mockUser);

      await expect(
        authService.register({
          name: 'Test',
          email: 'test@example.com',
          password: 'pass123',
        })
      ).rejects.toThrow(AppError);

      await expect(
        authService.register({
          name: 'Test',
          email: 'test@example.com',
          password: 'pass123',
        })
      ).rejects.toMatchObject({ statusCode: 409 });
    });
  });

  describe('login', () => {
    it('should login successfully with correct credentials', async () => {
      const userWithPassword = {
        ...mockUser,
        comparePassword: jest.fn().mockResolvedValue(true),
        save: jest.fn().mockResolvedValue(true),
      };
      (User.findOne as jest.Mock).mockReturnValue({
        select: jest.fn().mockResolvedValue(userWithPassword),
      });

      const result = await authService.login({
        email: 'test@example.com',
        password: 'password123',
      });

      expect(result).toHaveProperty('tokens');
      expect(result.tokens.accessToken).toBeTruthy();
    });

    it('should throw 401 for non-existent user', async () => {
      (User.findOne as jest.Mock).mockReturnValue({
        select: jest.fn().mockResolvedValue(null),
      });

      await expect(
        authService.login({ email: 'noone@example.com', password: 'pass' })
      ).rejects.toMatchObject({ statusCode: 401 });
    });

    it('should throw 401 for wrong password', async () => {
      const userWithBadPass = {
        ...mockUser,
        comparePassword: jest.fn().mockResolvedValue(false),
      };
      (User.findOne as jest.Mock).mockReturnValue({
        select: jest.fn().mockResolvedValue(userWithBadPass),
      });

      await expect(
        authService.login({ email: 'test@example.com', password: 'wrongpass' })
      ).rejects.toMatchObject({ statusCode: 401 });
    });

    it('should throw 403 for deactivated account', async () => {
      const inactiveUser = { ...mockUser, isActive: false };
      (User.findOne as jest.Mock).mockReturnValue({
        select: jest.fn().mockResolvedValue(inactiveUser),
      });

      await expect(
        authService.login({ email: 'test@example.com', password: 'pass' })
      ).rejects.toMatchObject({ statusCode: 403 });
    });
  });

  describe('getUserById', () => {
    it('should return user if found', async () => {
      (User.findById as jest.Mock).mockResolvedValue(mockUser);
      const user = await authService.getUserById('507f1f77bcf86cd799439011');
      expect(user).toBeTruthy();
      expect(user.email).toBe('test@example.com');
    });

    it('should throw 404 if user not found', async () => {
      (User.findById as jest.Mock).mockResolvedValue(null);
      await expect(authService.getUserById('invalid_id')).rejects.toMatchObject({ statusCode: 404 });
    });
  });
});
