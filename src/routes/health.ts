import { Router } from 'express';
import { getDb } from '../db/client';

const router = Router();

router.get('/health', (_req, res) => {
  try {
    const db = getDb();
    db.prepare('SELECT 1').get();
    res.json({ status: 'ok', service: 'waypoint-api', timestamp: new Date().toISOString() });
  } catch {
    res.status(503).json({ status: 'error', service: 'waypoint-api' });
  }
});

export default router;
