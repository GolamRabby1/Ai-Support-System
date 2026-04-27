import { FAQ, IFAQ } from '../models/FAQ';
import { AppError } from '../middleware/errorHandler';

export interface CreateFAQInput {
  question: string;
  answer: string;
  category: string;
  keywords?: string[];
  createdBy: string;
}

export interface UpdateFAQInput {
  question?: string;
  answer?: string;
  category?: string;
  keywords?: string[];
  isActive?: boolean;
}

export class FAQService {
  async createFAQ(input: CreateFAQInput): Promise<IFAQ> {
    const existing = await FAQ.findOne({ question: input.question });
    if (existing) throw new AppError('FAQ with this question already exists', 409);
    return FAQ.create(input);
  }

  async getFAQById(id: string): Promise<IFAQ> {
    const faq = await FAQ.findById(id);
    if (!faq) throw new AppError('FAQ not found', 404);
    
    // Increment view count
    faq.viewCount += 1;
    await faq.save({ validateBeforeSave: false });
    
    return faq;
  }

  async getAllFAQs(
    page = 1,
    limit = 20,
    category?: string,
    search?: string,
    activeOnly = false
  ) {
    const filter: Record<string, unknown> = {};
    if (category) filter.category = category;
    if (activeOnly) filter.isActive = true;

    let query = FAQ.find(filter);

    if (search) {
      query = FAQ.find({
        ...filter,
        $text: { $search: search },
      });
    }

    const skip = (page - 1) * limit;
    const [faqs, total] = await Promise.all([
      query.sort('-createdAt').skip(skip).limit(limit).lean(),
      FAQ.countDocuments(filter),
    ]);

    const categories = await FAQ.distinct('category');

    return {
      faqs,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      categories,
    };
  }

  async updateFAQ(id: string, input: UpdateFAQInput): Promise<IFAQ> {
    const faq = await FAQ.findByIdAndUpdate(
      id,
      { $set: input },
      { new: true, runValidators: true }
    );
    if (!faq) throw new AppError('FAQ not found', 404);
    return faq;
  }

  async deleteFAQ(id: string): Promise<void> {
    const result = await FAQ.findByIdAndDelete(id);
    if (!result) throw new AppError('FAQ not found', 404);
  }

  async markHelpful(id: string): Promise<void> {
    await FAQ.findByIdAndUpdate(id, { $inc: { helpfulCount: 1 } });
  }

  async getCategories(): Promise<string[]> {
    return FAQ.distinct('category', { isActive: true });
  }
}

export const faqService = new FAQService();
