import { siteEventsRepository, SiteEventsRepository } from './site-events.repository.js';
import { SiteEventInput } from './site-events.validators.js';

export class SiteEventsService {
  constructor(private readonly repo: SiteEventsRepository = siteEventsRepository) {}

  /** Stores the event as given. Nothing about the requester is recorded. */
  async record(input: SiteEventInput): Promise<void> {
    await this.repo.create({
      name: input.event,
      section: input.section,
      path: input.path,
      outcome: input.outcome,
    });
  }
}

export const siteEventsService = new SiteEventsService();
