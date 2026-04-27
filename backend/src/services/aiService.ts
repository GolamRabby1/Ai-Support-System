import OpenAI from 'openai';
import { FAQ } from '../models/FAQ';
import { IMessage } from '../models/Conversation';
import logger from '../utils/logger';

export interface AIResponse {
  content: string;
  confidenceScore: number;
  shouldCreateTicket: boolean;
  usedFAQ: boolean;
}

const FALLBACK_MESSAGE = "I'm not sure about this. I will create a support ticket for you so our team can assist you properly.";

const SYSTEM_PROMPT = `You are a professional AI customer support assistant.
Your job is to help users by answering their questions clearly and accurately.

RULES:
1. Only answer based on the provided FAQ data and context
2. Be concise, clear, and polite
3. Use bullet points for multi-step answers
4. If you cannot find the answer in the FAQ data, respond EXACTLY with this JSON:
   {"fallback": true, "message": "${FALLBACK_MESSAGE}"}
5. For answerable questions, respond with this JSON:
   {"fallback": false, "message": "your answer here", "confidence": 0.0-1.0}
6. Confidence score: 0.9+ = very confident, 0.6-0.9 = moderately confident, below 0.6 = uncertain
7. Do NOT hallucinate or make up information
8. Always maintain a helpful and professional tone`;

class AIService {
  private client: OpenAI | null = null;

  private getClient(): OpenAI {
    if (!this.client) {
      const apiKey = process.env.OPENAI_API_KEY;
      if (!apiKey || apiKey === 'sk-your-openai-api-key-here') {
        throw new Error('OpenAI API key not configured');
      }
      this.client = new OpenAI({ apiKey });
    }
    return this.client;
  }

  private async getFAQContext(): Promise<string> {
    const faqs = await FAQ.find({ isActive: true }).limit(50).lean();
    
    if (faqs.length === 0) return 'No FAQ data available.';

    return faqs
      .map(faq => `Q: ${faq.question}\nA: ${faq.answer}`)
      .join('\n\n---\n\n');
  }

  private parseAIResponse(content: string): { fallback: boolean; message: string; confidence: number } {
    try {
      // Try to extract JSON from response
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          fallback: parsed.fallback === true,
          message: parsed.message || FALLBACK_MESSAGE,
          confidence: parsed.confidence || (parsed.fallback ? 0 : 0.85),
        };
      }
    } catch {
      // If parsing fails, treat as a valid answer
    }

    // If no JSON, treat the entire content as the answer
    return {
      fallback: false,
      message: content,
      confidence: 0.75,
    };
  }

  async generateResponse(
    userMessage: string,
    conversationHistory: IMessage[]
  ): Promise<AIResponse> {
    try {
      const client = this.getClient();
      const faqContext = await this.getFAQContext();
      const model = process.env.OPENAI_MODEL || 'gpt-3.5-turbo';

      // Build messages array
      const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
        {
          role: 'system',
          content: `${SYSTEM_PROMPT}\n\n--- FAQ KNOWLEDGE BASE ---\n${faqContext}`,
        },
      ];

      // Add conversation history (last 10 messages for context)
      const recentHistory = conversationHistory
        .filter(m => m.role !== 'system')
        .slice(-10);

      for (const msg of recentHistory) {
        messages.push({
          role: msg.role as 'user' | 'assistant',
          content: msg.content,
        });
      }

      // Add current user message
      messages.push({ role: 'user', content: userMessage });

      const response = await client.chat.completions.create({
        model,
        messages,
        max_tokens: 800,
        temperature: 0.3, // Lower temperature for more consistent answers
        response_format: { type: 'json_object' },
      });

      const rawContent = response.choices[0]?.message?.content || '';
      const parsed = this.parseAIResponse(rawContent);

      logger.debug(`AI Response - Fallback: ${parsed.fallback}, Confidence: ${parsed.confidence}`);

      return {
        content: parsed.message,
        confidenceScore: parsed.confidence,
        shouldCreateTicket: parsed.fallback,
        usedFAQ: !parsed.fallback,
      };
    } catch (error) {
      logger.error('AI Service Error:', error);
      
      // Return fallback on any error
      return {
        content: FALLBACK_MESSAGE,
        confidenceScore: 0,
        shouldCreateTicket: true,
        usedFAQ: false,
      };
    }
  }

  async summarizeConversation(messages: IMessage[]): Promise<string> {
    try {
      const client = this.getClient();
      
      const conversationText = messages
        .filter(m => m.role !== 'system')
        .map(m => `${m.role.toUpperCase()}: ${m.content}`)
        .join('\n');

      const response = await client.chat.completions.create({
        model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'Summarize the following customer support conversation in 2-3 sentences. Focus on the main issue and resolution.',
          },
          { role: 'user', content: conversationText },
        ],
        max_tokens: 150,
        temperature: 0.3,
      });

      return response.choices[0]?.message?.content || 'No summary available.';
    } catch (error) {
      logger.error('Summarization error:', error);
      return 'Summary generation failed.';
    }
  }
}

export const aiService = new AIService();
