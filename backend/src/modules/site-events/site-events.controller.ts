import { Request, Response, NextFunction } from 'express';
import { siteEventsService, SiteEventsService } from './site-events.service.js';
import { SiteEventSchema } from './site-events.validators.js';
import { ValidationError } from '../../utils/errors.js';

export class SiteEventsController {
  constructor(private readonly service: SiteEventsService = siteEventsService) {}

  record = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = SiteEventSchema.safeParse(req.body);
      if (!parsed.success) {
        throw new ValidationError(parsed.error.issues[0]?.message || 'Validation failed');
      }

      await this.service.record(parsed.data);
      return res.status(201).json({ success: true, ok: true });
    } catch (error) {
      next(error);
    }
  };
}

export const siteEventsController = new SiteEventsController();
