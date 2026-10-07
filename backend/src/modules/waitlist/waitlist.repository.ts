import { prisma } from '../../config/database.js';
import { Waitlist } from '@prisma/client';

export interface CreateWaitlistEntry {
  email: string;
  name?: string;
  sourcePage?: string;
}

export class WaitlistRepository {
  async findByEmail(email: string): Promise<Waitlist | null> {
    return prisma.waitlist.findUnique({
      where: { email },
    });
  }

  async create(entry: CreateWaitlistEntry): Promise<Waitlist> {
    return prisma.waitlist.create({
      data: {
        email: entry.email,
        name: entry.name ?? null,
        // Omitted -> the column default ('app').
        ...(entry.sourcePage ? { sourcePage: entry.sourcePage } : {}),
      },
    });
  }
}

export const waitlistRepository = new WaitlistRepository();
