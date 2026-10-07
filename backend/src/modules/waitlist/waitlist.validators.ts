import { z } from 'zod';

/**
 * Accepted from two clients: the app's JoinWaitlistForm (always sends a name)
 * and the marketing site (name optional, sends source_page). A blank name is
 * treated as absent rather than rejected.
 */
export const JoinWaitlistSchema = z.object({
  name: z
    .string({ invalid_type_error: 'Please enter your name.' })
    .trim()
    .max(100, 'Name must be 100 characters or less.')
    .optional()
    .transform((value) => (value ? value : undefined)),
  email: z
    .string({
      required_error: 'Please enter a valid email address.',
      invalid_type_error: 'Please enter a valid email address.',
    })
    .trim()
    .toLowerCase()
    .max(254, 'Please enter a valid email address.')
    .email('Please enter a valid email address.'),
  source_page: z
    .string({ invalid_type_error: 'Invalid source page.' })
    .trim()
    .min(1, 'Invalid source page.')
    .max(256, 'Invalid source page.')
    .optional(),
});

export type JoinWaitlistInput = z.infer<typeof JoinWaitlistSchema>;
