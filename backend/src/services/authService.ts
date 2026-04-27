import jwt from 'jsonwebtoken';
import { User, IUser, UserRole } from '../models/User';
import { AppError } from '../middleware/errorHandler';

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResult {
  user: Omit<IUser, 'password'>;
  tokens: TokenPair;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
}

export interface LoginInput {
  email: string;
  password: string;
}

const generateTokens = (userId: string, role: UserRole): TokenPair => {
  const secret = process.env.JWT_SECRET!;
  const refreshSecret = process.env.JWT_REFRESH_SECRET!;

  const accessToken = jwt.sign({ id: userId, role }, secret, {
    expiresIn: (process.env.JWT_EXPIRES_IN || '7d') as jwt.SignOptions['expiresIn'],
  });

  const refreshToken = jwt.sign({ id: userId, role }, refreshSecret, {
    expiresIn: (process.env.JWT_REFRESH_EXPIRES_IN || '30d') as jwt.SignOptions['expiresIn'],
  });

  return { accessToken, refreshToken };
};

export class AuthService {
  async register(input: RegisterInput): Promise<AuthResult> {
    const existingUser = await User.findOne({ email: input.email });
    if (existingUser) {
      throw new AppError('Email already registered', 409);
    }

    const user = await User.create({
      name: input.name,
      email: input.email,
      password: input.password,
      role: input.role || 'user',
    });

    const tokens = generateTokens(String(user._id), user.role);

    return { user: user.toJSON() as Omit<IUser, 'password'>, tokens };
  }

  async login(input: LoginInput): Promise<AuthResult> {
    const user = await User.findOne({ email: input.email }).select('+password');
    
    if (!user) {
      throw new AppError('Invalid email or password', 401);
    }

    if (!user.isActive) {
      throw new AppError('Account is deactivated', 403);
    }

    const isPasswordValid = await user.comparePassword(input.password);
    if (!isPasswordValid) {
      throw new AppError('Invalid email or password', 401);
    }

    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });

    const tokens = generateTokens(String(user._id), user.role);

    return { user: user.toJSON() as Omit<IUser, 'password'>, tokens };
  }

  async refreshToken(refreshToken: string): Promise<TokenPair> {
    try {
      const secret = process.env.JWT_REFRESH_SECRET!;
      const decoded = jwt.verify(refreshToken, secret) as { id: string; role: UserRole };
      
      const user = await User.findById(decoded.id);
      if (!user || !user.isActive) {
        throw new AppError('Invalid refresh token', 401);
      }

      return generateTokens(String(user._id), user.role);
    } catch {
      throw new AppError('Invalid or expired refresh token', 401);
    }
  }

  async getUserById(userId: string): Promise<IUser> {
    const user = await User.findById(userId);
    if (!user) throw new AppError('User not found', 404);
    return user;
  }

  async getAllUsers(page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [users, total] = await Promise.all([
      User.find().sort('-createdAt').skip(skip).limit(limit),
      User.countDocuments(),
    ]);
    return { users, total, page, totalPages: Math.ceil(total / limit) };
  }
}

export const authService = new AuthService();
