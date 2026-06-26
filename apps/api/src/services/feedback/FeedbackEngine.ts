import OpenAI from 'openai';
import type { IFeedbackService } from '../../interfaces/IFeedbackService.js';
import type { SessionWithTurns, ScoreResult } from '@intervieww/shared';
import { logger } from '../../utils/logger.js';

export class FeedbackEngine implements IFeedbackService {
  private client: OpenAI;
  private defaultModel = 'deepseek-ai/deepseek-v4-flash';

  constructor() {
    const apiKey = process.env.NVIDIA_API_KEY;
    if (!apiKey) {
      logger.warn('NVIDIA_API_KEY is not set. Feedback evaluation will fail.');
    }
    
    this.client = new OpenAI({
      apiKey: apiKey || '',
      baseURL: 'https://integrate.api.nvidia.com/v1',
    });
  }

  async evaluate(session: SessionWithTurns): Promise<ScoreResult> {
    try {
      // Construct a prompt based on the session turns
      const transcript = session.turns.map(t => 
        `Interviewer: ${t.ai_response}\nCandidate: ${t.user_transcript}`
      ).join('\n\n');

      const prompt = `You are an expert technical interviewer evaluating a candidate for a ${session.difficulty} ${session.role} position.
Based on the following interview transcript, provide a comprehensive evaluation in strictly valid JSON format.
DO NOT include markdown code blocks like \`\`\`json. Return ONLY raw JSON.

Transcript:
${transcript}

Output format:
{
  "overallScore": <number 0-100>,
  "breakdown": {
    "technicalAccuracy": <number 0-100>,
    "communication": <number 0-100>,
    "problemSolving": <number 0-100>
  },
  "feedbackSummary": "<A detailed 2-3 paragraph summary of the candidate's performance, strengths, and areas for improvement>",
  "reasoningTrace": "<Your step-by-step reasoning for the scores>"
}`;

      const response = await this.client.chat.completions.create({
        model: this.defaultModel,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.2, // Low temp for more deterministic evaluation
        max_tokens: 4000,
        response_format: { type: 'json_object' },
        extra_body: {
          chat_template_kwargs: { "thinking": true, "reasoning_effort": "high" }
        }
      });

      let content = response.choices[0]?.message?.content || '{}';
      
      // Strip markdown wrapping if the model ignored our instructions
      if (content.startsWith('\`\`\`json')) {
        content = content.replace(/^\`\`\`json/g, '').replace(/\`\`\`$/g, '').trim();
      } else if (content.startsWith('\`\`\`')) {
        content = content.replace(/^\`\`\`/g, '').replace(/\`\`\`$/g, '').trim();
      }

      try {
        const parsed = JSON.parse(content);
        return {
          overallScore: parsed.overallScore || 0,
          breakdown: parsed.breakdown || { technicalAccuracy: 0, communication: 0, problemSolving: 0 },
          feedbackSummary: parsed.feedbackSummary || 'No feedback generated.',
          reasoningTrace: parsed.reasoningTrace || 'No reasoning trace generated.',
        };
      } catch (parseError) {
        logger.error({ parseError, content }, 'Failed to parse feedback JSON');
        throw new Error('Failed to parse feedback from LLM.');
      }

    } catch (err: any) {
      logger.error({ err }, 'Feedback evaluation failed');
      throw new Error(`Feedback Evaluation Failed: ${err.message}`);
    }
  }
}
