import { Request, Response, NextFunction } from 'express';
import { waitlistService, WaitlistService } from './waitlist.service.js';
import { JoinWaitlistSchema } from './waitlist.validators.js';
import { ValidationError } from '../../utils/errors.js';
import { logger } from '../../utils/logger.js';

export class WaitlistController {
  constructor(private readonly service: WaitlistService = waitlistService) {}

  join = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = JoinWaitlistSchema.safeParse(req.body);
      if (!parsed.success) {
        const firstIssue = parsed.error.issues[0];
        throw new ValidationError(
          firstIssue?.message || 'Validation failed',
          parsed.error.format()
        );
      }

      const result = await this.service.joinWaitlist({
        email: parsed.data.email,
        name: parsed.data.name,
        sourcePage: parsed.data.source_page,
      });

      logger.info(
        { alreadyRegistered: result.alreadyRegistered, sourcePage: parsed.data.source_page ?? 'app' },
        'Waitlist submission processed'
      );

      // `ok` and `alreadyJoined` are what the marketing site checks before it
      // shows success; `success` and `message` are what the app form reads.
      return res.status(result.alreadyRegistered ? 200 : 201).json({
        success: true,
        ok: true,
        alreadyJoined: result.alreadyRegistered,
        message: result.message,
      });
    } catch (error) {
      next(error);
    }
  };
}

export const waitlistController = new WaitlistController();
