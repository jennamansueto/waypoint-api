import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middleware/validate';
import { authenticate, AuthRequest } from '../middleware/auth';
import * as projectService from '../services/projectService';

const router = Router();

const createProjectSchema = z.object({
  name: z.string().min(1).max(200),
  description: z.string().max(2000).default(''),
});

const updateProjectSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  description: z.string().max(2000).optional(),
  status: z.enum(['active', 'archived', 'completed']).optional(),
});

router.get('/', authenticate, (_req: AuthRequest, res) => {
  const projects = projectService.listProjects();
  res.json({ data: projects });
});

router.get('/:id', authenticate, (req: AuthRequest, res, next) => {
  try {
    const project = projectService.getProject(req.params.id as string);
    res.json({ data: project });
  } catch (err) {
    next(err);
  }
});

router.post('/', authenticate, validate(createProjectSchema), (req: AuthRequest, res) => {
  const project = projectService.createProject(req.body);
  res.status(201).json({ data: project });
});

router.patch('/:id', authenticate, validate(updateProjectSchema), (req: AuthRequest, res, next) => {
  try {
    const project = projectService.updateProject(req.params.id as string, req.body);
    res.json({ data: project });
  } catch (err) {
    next(err);
  }
});

export default router;
