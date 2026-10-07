import { prisma } from '../../config/database.js';
import { SiteEvent } from '@prisma/client';

export interface CreateSiteEvent {
  name: string;
  section?: string;
  path: string;
  outcome?: string;
}

export class SiteEventsRepository {
  async create(event: CreateSiteEvent): Promise<SiteEvent> {
    return prisma.siteEvent.create({
      data: {
        name: event.name,
        section: event.section ?? null,
        path: event.path,
        outcome: event.outcome ?? null,
      },
    });
  }
}

export const siteEventsRepository = new SiteEventsRepository();
