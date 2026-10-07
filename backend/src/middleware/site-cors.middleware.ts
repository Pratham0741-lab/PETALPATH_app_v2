import cors from 'cors';
import { env } from '../config/env.js';

/**
 * CORS for the public endpoints the marketing site calls cross-origin
 * (petalpath.co.in -> this API). Mounted on those paths only, BEFORE the
 * app-wide CORS middleware, so it answers their preflights; the site's origins
 * never appear in the app-wide list and so cannot call any other endpoint.
 *
 * No credentials: the site sends no cookies or auth headers.
 */
const siteOrigins = env.SITE_ORIGINS.split(',').map((s) => s.trim()).filter(Boolean);
if (env.NODE_ENV === 'development') {
  // Vite dev server and `vite preview`.
  siteOrigins.push('http://localhost:5173', 'http://localhost:4173');
}

export const siteCors = cors({
  origin: siteOrigins,
  methods: ['POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type'],
  credentials: false,
  maxAge: 600,
});

/** Every path the marketing site posts to. */
export const SITE_PUBLIC_PATHS = ['/api/waitlist', '/api/v1/waitlist', '/waitlist', '/api/site-events'];
