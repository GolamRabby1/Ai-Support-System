import { Request, Response, NextFunction } from 'express';
import { faqService } from '../services/faqService';
import { AuthRequest } from '../middleware/auth';
import { sendSuccess, sendCreated } from '../utils/apiResponse';

export class FAQController {
  async createFAQ(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const faq = await faqService.createFAQ({
        ...req.body,
        createdBy: String(req.user!._id),
      });
      sendCreated(res, 'FAQ created', faq);
    } catch (err) { next(err); }
  }

  async getFAQ(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const faq = await faqService.getFAQById(req.params.id);
      sendSuccess(res, 'FAQ retrieved', faq);
    } catch (err) { next(err); }
  }

  async getAllFAQs(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const result = await faqService.getAllFAQs(
        page, limit,
        req.query.category as string,
        req.query.search as string,
        req.query.activeOnly === 'true'
      );
      sendSuccess(res, 'FAQs retrieved', result.faqs, 200, {
        page: result.page, total: result.total, totalPages: result.totalPages,
      });
    } catch (err) { next(err); }
  }

  async updateFAQ(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const faq = await faqService.updateFAQ(req.params.id, req.body);
      sendSuccess(res, 'FAQ updated', faq);
    } catch (err) { next(err); }
  }

  async deleteFAQ(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      await faqService.deleteFAQ(req.params.id);
      sendSuccess(res, 'FAQ deleted');
    } catch (err) { next(err); }
  }

  async markHelpful(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await faqService.markHelpful(req.params.id);
      sendSuccess(res, 'Marked as helpful');
    } catch (err) { next(err); }
  }

  async getCategories(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const categories = await faqService.getCategories();
      sendSuccess(res, 'Categories retrieved', categories);
    } catch (err) { next(err); }
  }
}

export const faqController = new FAQController();
