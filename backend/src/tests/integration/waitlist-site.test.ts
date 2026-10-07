import supertest from 'supertest';

/**
 * Behaviour the marketing site (petalpath.co.in) depends on: CORS for its two
 * origins only, and a rate limit that applies in every environment.
 *
 * The limit is lowered for this file only. config/env.ts parses process.env
 * once, on first import, so everything that imports it is loaded dynamically
 * AFTER the change; a static import would be hoisted above it. Jest gives each
 * test file its own module registry, so other suites are unaffected.
 */
const LIMIT = 3;
process.env.RATE_LIMIT_WAITLIST_MAX = String(LIMIT);
await import('../helpers/setup.js');
const { default: app } = await import('../../app.js');
const request = supertest(app);

describe('Waitlist: marketing site CORS', () => {
  it.each(['https://petalpath.co.in', 'https://www.petalpath.co.in'])(
    'answers the preflight from %s',
    async (origin) => {
      const res = await request
        .options('/api/waitlist')
        .set('Origin', origin)
        .set('Access-Control-Request-Method', 'POST')
        .set('Access-Control-Request-Headers', 'content-type');

      expect(res.status).toBe(204);
      expect(res.headers['access-control-allow-origin']).toBe(origin);
      expect(res.headers['access-control-allow-credentials']).toBeUndefined();
    }
  );

  it('does not allow an unknown origin', async () => {
    const res = await request
      .options('/api/waitlist')
      .set('Origin', 'https://evil.example.com')
      .set('Access-Control-Request-Method', 'POST');

    expect(res.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('does not grant the site origin access to other endpoints', async () => {
    const res = await request
      .options('/api/children')
      .set('Origin', 'https://petalpath.co.in')
      .set('Access-Control-Request-Method', 'GET');

    expect(res.headers['access-control-allow-origin']).toBeUndefined();
  });
});

describe('Waitlist: rate limiting', () => {
  it(`returns 429 after ${LIMIT} requests in a minute, in a non-production env`, async () => {
    for (let i = 0; i < LIMIT; i++) {
      const res = await request
        .post('/api/waitlist')
        .send({ email: `limit${i}@example.com`, source_page: '/' });
      expect(res.status).toBe(201);
    }

    const blocked = await request
      .post('/api/waitlist')
      .send({ email: 'limit-over@example.com', source_page: '/' });

    expect(blocked.status).toBe(429);
    expect(blocked.body.success).toBe(false);
    expect(blocked.body.ok).toBeUndefined();
  });
});
