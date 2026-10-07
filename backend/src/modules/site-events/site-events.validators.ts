import { z } from 'zod';

/**
 * The only events the marketing site may record. Anything else is rejected
 * rather than stored, so the table cannot fill with free-form data.
 */
export const SITE_EVENT_NAMES = ['waitlist_submit', 'cta_click'] as const;

const slug = z
  .string()
  .trim()
  .regex(/^[a-z0-9-]{1,64}$/, 'Invalid section.');

export const SiteEventSchema = z
  .object({
    event: z.enum(SITE_EVENT_NAMES, { errorMap: () => ({ message: 'Unknown event.' }) }),
    section: slug.optional(),
    path: z
      .string({ required_error: 'Invalid path.' })
      .trim()
      .regex(/^\/[A-Za-z0-9\-/_]{0,255}$/, 'Invalid path.'),
    outcome: z.enum(['success', 'already_joined', 'error']).optional(),
  })
  .strict()
  .refine((data) => data.event === 'waitlist_submit' || data.outcome === undefined, {
    message: 'outcome is only valid for waitlist_submit.',
  });

export type SiteEventInput = z.infer<typeof SiteEventSchema>;
