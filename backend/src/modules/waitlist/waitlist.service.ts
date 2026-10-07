import { waitlistRepository, WaitlistRepository } from './waitlist.repository.js';
import { JoinWaitlistResult } from './waitlist.types.js';
import { Prisma } from '@prisma/client';

export interface JoinWaitlistParams {
  email: string;
  name?: string;
  sourcePage?: string;
}

export class WaitlistService {
  constructor(private readonly repo: WaitlistRepository = waitlistRepository) {}

  /**
   * Idempotent: joining twice with the same email succeeds both times and never
   * overwrites the original entry.
   */
  async joinWaitlist({ email, name, sourcePage }: JoinWaitlistParams): Promise<JoinWaitlistResult> {
    const normalizedEmail = email.trim().toLowerCase();
    const trimmedName = name?.trim() || undefined;

    // Check if email already exists
    const existing = await this.repo.findByEmail(normalizedEmail);
    if (existing) {
      return {
        alreadyRegistered: true,
        message: "You're already on the waitlist!",
      };
    }

    try {
      await this.repo.create({ email: normalizedEmail, name: trimmedName, sourcePage });
      return {
        alreadyRegistered: false,
        message: "You're on the waitlist!",
      };
    } catch (error) {
      // Handle unique constraint race condition gracefully
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        return {
          alreadyRegistered: true,
          message: "You're already on the waitlist!",
        };
      }
      throw error;
    }
  }
}

export const waitlistService = new WaitlistService();
