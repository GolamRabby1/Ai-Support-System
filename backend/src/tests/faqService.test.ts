import { FAQService } from '../services/faqService';
import { FAQ } from '../models/FAQ';
import { AppError } from '../middleware/errorHandler';

jest.mock('../models/FAQ');

const mockFAQ = {
  _id: '507f1f77bcf86cd799439011',
  question: 'How do I reset my password?',
  answer: 'Click on Forgot Password on the login page.',
  category: 'Account',
  keywords: ['password', 'reset', 'login'],
  isActive: true,
  viewCount: 5,
  helpfulCount: 3,
  save: jest.fn().mockResolvedValue(true),
};

describe('FAQService', () => {
  let faqService: FAQService;

  beforeEach(() => {
    faqService = new FAQService();
    jest.clearAllMocks();
  });

  describe('createFAQ', () => {
    it('should create a new FAQ', async () => {
      (FAQ.findOne as jest.Mock).mockResolvedValue(null);
      (FAQ.create as jest.Mock).mockResolvedValue(mockFAQ);

      const faq = await faqService.createFAQ({
        question: 'How do I reset my password?',
        answer: 'Click on Forgot Password on the login page.',
        category: 'Account',
        createdBy: 'admin123',
      });

      expect(faq.question).toBe('How do I reset my password?');
      expect(FAQ.create).toHaveBeenCalled();
    });

    it('should throw 409 for duplicate question', async () => {
      (FAQ.findOne as jest.Mock).mockResolvedValue(mockFAQ);

      await expect(faqService.createFAQ({
        question: 'How do I reset my password?',
        answer: 'Some answer',
        category: 'Account',
        createdBy: 'admin123',
      })).rejects.toMatchObject({ statusCode: 409 });
    });
  });

  describe('getFAQById', () => {
    it('should return FAQ and increment viewCount', async () => {
      const faqWithSave = { ...mockFAQ, viewCount: 5, save: jest.fn().mockResolvedValue(true) };
      (FAQ.findById as jest.Mock).mockResolvedValue(faqWithSave);

      const faq = await faqService.getFAQById('507f1f77bcf86cd799439011');

      expect(faq).toBeTruthy();
      expect(faqWithSave.viewCount).toBe(6);
      expect(faqWithSave.save).toHaveBeenCalled();
    });

    it('should throw 404 for non-existent FAQ', async () => {
      (FAQ.findById as jest.Mock).mockResolvedValue(null);
      await expect(faqService.getFAQById('bad-id')).rejects.toMatchObject({ statusCode: 404 });
    });
  });

  describe('updateFAQ', () => {
    it('should update FAQ fields', async () => {
      const updated = { ...mockFAQ, answer: 'Updated answer' };
      (FAQ.findByIdAndUpdate as jest.Mock).mockResolvedValue(updated);

      const faq = await faqService.updateFAQ('507f1f77bcf86cd799439011', {
        answer: 'Updated answer',
      });

      expect(faq.answer).toBe('Updated answer');
    });

    it('should throw 404 if FAQ not found', async () => {
      (FAQ.findByIdAndUpdate as jest.Mock).mockResolvedValue(null);
      await expect(faqService.updateFAQ('bad-id', { answer: 'x' })).rejects.toMatchObject({ statusCode: 404 });
    });
  });

  describe('deleteFAQ', () => {
    it('should delete FAQ successfully', async () => {
      (FAQ.findByIdAndDelete as jest.Mock).mockResolvedValue(mockFAQ);
      await expect(faqService.deleteFAQ('507f1f77bcf86cd799439011')).resolves.toBeUndefined();
    });

    it('should throw 404 if not found', async () => {
      (FAQ.findByIdAndDelete as jest.Mock).mockResolvedValue(null);
      await expect(faqService.deleteFAQ('bad-id')).rejects.toMatchObject({ statusCode: 404 });
    });
  });

  describe('getAllFAQs', () => {
    it('should return paginated FAQs', async () => {
      (FAQ.find as jest.Mock).mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        lean: jest.fn().mockResolvedValue([mockFAQ]),
      });
      (FAQ.countDocuments as jest.Mock).mockResolvedValue(1);
      (FAQ.distinct as jest.Mock).mockResolvedValue(['Account', 'Billing']);

      const result = await faqService.getAllFAQs(1, 20);
      expect(result.faqs).toHaveLength(1);
      expect(result.categories).toContain('Account');
    });
  });
});
