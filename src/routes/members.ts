import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middleware/validate';
import { authenticate, AuthRequest } from '../middleware/auth';
import { getDb } from '../db/client';
import { Member } from '../types';
import { v4 as uuid } from 'uuid';
import { NotFoundError } from '../middleware/errorHandler';

const router = Router();

const createMemberSchema = z.object({
  name: z.string().min(1).max(200),
  email: z.string().email(),
  role: z.enum(['admin', 'member', 'viewer']).default('member'),
});

router.get('/', authenticate, (_req: AuthRequest, res) => {
  const db = getDb();
  const members = db.prepare('SELECT * FROM members ORDER BY name ASC').all() as Member[];
  res.json({ data: members });
});

router.get('/:id', authenticate, (req: AuthRequest, res, next) => {
  try {
    const db = getDb();
    const id = req.params.id as string;
    const member = db.prepare('SELECT * FROM members WHERE id = ?').get(id) as Member | undefined;
    if (!member) throw new NotFoundError('Member', id);
    res.json({ data: member });
  } catch (err) {
    next(err);
  }
});

router.post('/', authenticate, validate(createMemberSchema), (req: AuthRequest, res) => {
  const db = getDb();
  const id = uuid();
  const now = new Date().toISOString();

  db.prepare(
    'INSERT INTO members (id, name, email, role, created_at) VALUES (?, ?, ?, ?, ?)'
  ).run(id, req.body.name, req.body.email, req.body.role, now);

  const member = db.prepare('SELECT * FROM members WHERE id = ?').get(id) as Member;
  res.status(201).json({ data: member });
});

export default router;
