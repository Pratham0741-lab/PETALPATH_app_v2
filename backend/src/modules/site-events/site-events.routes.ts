import { Router } from 'express';
import { siteEventsController } from './site-events.controller.js';

const router = Router();

router.post('/', siteEventsController.record as any);

export { router as siteEventsRoutes };
