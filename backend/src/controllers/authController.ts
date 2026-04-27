import { Request, Response, NextFunction } from 'express';
import { authService } from '../services/authService';
import { AuthRequest } from '../middleware/auth';
import { sendSuccess, sendCreated, sendError } from '../utils/apiResponse';

export class AuthController {
  async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await authService.register(req.body);
      sendCreated(res, 'Registration successful', result);
    } catch (err) { next(err); }
  }

  async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await authService.login(req.body);
      sendSuccess(res, 'Login successful', result);
    } catch (err) { next(err); }
  }

  async refreshToken(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { refreshToken } = req.body;
      if (!refreshToken) { sendError(res, 'Refresh token required', 400); return; }
      const tokens = await authService.refreshToken(refreshToken);
      sendSuccess(res, 'Token refreshed', tokens);
    } catch (err) { next(err); }
  }

  async getMe(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = await authService.getUserById(String(req.user!._id));
      sendSuccess(res, 'User profile', user);
    } catch (err) { next(err); }
  }

  async getAllUsers(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const result = await authService.getAllUsers(page, limit);
      sendSuccess(res, 'Users retrieved', result.users, 200, {
        page: result.page, total: result.total, totalPages: result.totalPages,
      });
    } catch (err) { next(err); }
  }
}

export const authController = new AuthController();
