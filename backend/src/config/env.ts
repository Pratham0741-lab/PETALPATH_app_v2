import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const isProduction = process.env.NODE_ENV === 'production';

const envSchema = z.object({
  PORT: z.coerce.number().default(5000),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),

  // Database — always required
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),

  // Auth secrets — required in production, defaults for local dev
  JWT_SECRET: isProduction
    ? z.string()
    : z.string().default('super-secret-jwt-key'),
  JWT_REFRESH_SECRET: isProduction
    ? z.string()
    : z.string().default('super-secret-refresh-jwt-key'),
  ACCESS_TOKEN_EXPIRY: z.string().default('15m'),
  REFRESH_TOKEN_EXPIRY: z.string().default('7d'),

  // Google OAuth — required in production
  GOOGLE_CLIENT_ID: isProduction
    ? z.string().min(1, 'GOOGLE_CLIENT_ID is required in production')
    : z.string().default('placeholder-google-client-id'),
  GOOGLE_CLIENT_SECRET: isProduction
    ? z.string().min(1, 'GOOGLE_CLIENT_SECRET is required in production')
    : z.string().default('placeholder-google-client-secret'),

  // CORS — comma-separated allowed origins
  CORS_ORIGINS: z.string().default('http://localhost:8081,http://localhost:19006'),

  // CDN
  CDN_BASE_URL: z.string().default('https://dy3um9dzarz6y.cloudfront.net'),

  // Rate limiting overrides (100 requests per minute)
  RATE_LIMIT_GLOBAL_MAX: z.coerce.number().default(100),
  RATE_LIMIT_AUTH_MAX: z.coerce.number().default(100),
  RATE_LIMIT_STRICT_MAX: z.coerce.number().default(100),
  RATE_LIMIT_MODERATE_MAX: z.coerce.number().default(100),
  // Lesson feedback, per signed-in parent per 10 minutes. A lesson costs at
  // most a few requests (rating, a changed star, reasons/comment), plus any
  // backlog an offline device replays on reconnect.
  RATE_LIMIT_FEEDBACK_MAX: z.coerce.number().default(30),
  // Public waitlist signups, per IP per minute, in every environment.
  RATE_LIMIT_WAITLIST_MAX: z.coerce.number().default(10),
  // Marketing-site analytics events, per IP per minute, in every environment.
  RATE_LIMIT_SITE_EVENTS_MAX: z.coerce.number().default(60),

  // Marketing site (petalpath.co.in) origins allowed to call the public site
  // endpoints only (waitlist, site events). Kept separate from CORS_ORIGINS so
  // the site is not granted access to the rest of the API.
  SITE_ORIGINS: z.string().default('https://petalpath.co.in,https://www.petalpath.co.in'),

  // Number of reverse-proxy hops in front of this process (nginx, ALB, ...).
  // Unset = Express default (no proxy trusted). Must be set when deployed
  // behind a proxy, or every visitor shares the proxy's IP and therefore one
  // rate-limit bucket. Never set it when NOT behind a proxy: clients could
  // then spoof X-Forwarded-For to dodge the limit.
  TRUST_PROXY: z.coerce.number().int().min(1).optional(),

  // Jobs
  JOBS_CLEANUP_INTERVAL_MINUTES: z.coerce.number().default(60),
  NOTIFICATION_RETENTION_DAYS: z.coerce.number().default(30),
  SESSION_RETENTION_DAYS: z.coerce.number().default(90),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const errors = parsed.error.issues
    .map((issue) => `  ✗ ${issue.path.join('.')}: ${issue.message}`)
    .join('\n');
  console.error(`\n❌ Environment validation failed:\n${errors}\n`);
  process.exit(1);
}

export const env = parsed.data;

// Fail-fast: production deployments must use secure, non-default JWT secrets.
// The application must never start with known/weak secrets in production.
if (isProduction) {
  const secretErrors: string[] = [];
  if (!env.JWT_SECRET || env.JWT_SECRET.length < 32) {
    secretErrors.push(
      'Missing required environment variable JWT_SECRET.\n' +
      'Production deployments require secure secrets (minimum 32 characters).'
    );
  }
  if (!env.JWT_REFRESH_SECRET || env.JWT_REFRESH_SECRET.length < 32) {
    secretErrors.push(
      'Missing required environment variable JWT_REFRESH_SECRET.\n' +
      'Production deployments require secure secrets (minimum 32 characters).'
    );
  }
  if (secretErrors.length > 0) {
    console.error(`\n❌ ${secretErrors.join('\n')}\n`);
    process.exit(1);
  }
}

