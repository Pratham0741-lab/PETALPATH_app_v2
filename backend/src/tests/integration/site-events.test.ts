import '../helpers/setup.js';
import app from '../../app.js';
import { prisma } from '../../config/database.js';
import supertest from 'supertest';

const request = supertest(app);

describe('POST /api/site-events (marketing site analytics)', () => {
  it('records a cta_click with its section and path', async () => {
    const res = await request
      .post('/api/site-events')
      .send({ event: 'cta_click', section: 'hero', path: '/' });

    expect(res.status).toBe(201);
    expect(res.body).toEqual({ success: true, ok: true });

    const rows = await prisma.siteEvent.findMany();
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ name: 'cta_click', section: 'hero', path: '/', outcome: null });
  });

  it('records a waitlist_submit with its outcome', async () => {
    const res = await request
      .post('/api/site-events')
      .send({ event: 'waitlist_submit', section: 'faq-cta', path: '/faq', outcome: 'success' });

    expect(res.status).toBe(201);
    const row = await prisma.siteEvent.findFirst();
    expect(row).toMatchObject({ name: 'waitlist_submit', section: 'faq-cta', outcome: 'success' });
  });

  it('stores nothing that identifies the requester', async () => {
    await request
      .post('/api/site-events')
      .set('X-Forwarded-For', '203.0.113.7')
      .set('User-Agent', 'test-agent')
      .send({ event: 'cta_click', section: 'nav', path: '/about' });

    const row = await prisma.siteEvent.findFirst();
    expect(Object.keys(row ?? {}).sort()).toEqual(
      ['createdAt', 'id', 'name', 'outcome', 'path', 'section'].sort()
    );
  });

  it.each<[Record<string, string>, string]>([
    [{ event: 'page_view', path: '/' }, 'unknown event'],
    [{ event: 'cta_click', section: 'Hero Button!', path: '/' }, 'section that is not a slug'],
    [{ event: 'cta_click', section: 'hero', path: 'https://evil.example' }, 'path that is not a site path'],
    [{ event: 'cta_click', section: 'hero', path: '/', outcome: 'success' }, 'outcome on a cta_click'],
    [{ event: 'cta_click', section: 'hero', path: '/', email: 'a@b.co' }, 'extra fields'],
  ])('rejects %j (%s) and stores nothing', async (body, _reason) => {
    const res = await request.post('/api/site-events').send(body);

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(await prisma.siteEvent.count()).toBe(0);
  });

  it('answers the preflight from https://petalpath.co.in', async () => {
    const res = await request
      .options('/api/site-events')
      .set('Origin', 'https://petalpath.co.in')
      .set('Access-Control-Request-Method', 'POST')
      .set('Access-Control-Request-Headers', 'content-type');

    expect(res.status).toBe(204);
    expect(res.headers['access-control-allow-origin']).toBe('https://petalpath.co.in');
  });
});
