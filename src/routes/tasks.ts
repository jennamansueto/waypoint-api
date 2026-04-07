import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middleware/validate';
import { authenticate, AuthRequest } from '../middleware/auth';
import * as taskService from '../services/taskService';

const router = Router();

const createTaskSchema = z.object({
  project_id: z.string().uuid(),
  title: z.string().min(1).max(500),
  description: z.string().max(5000).default(''),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium'),
  assignee_id: z.string().uuid().optional(),
});

const updateTaskSchema = z.object({
  title: z.string().min(1).max(500).optional(),
  description: z.string().max(5000).optional(),
  status: z.enum(['todo', 'in_progress', 'done']).optional(),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).optional(),
  assignee_id: z.string().uuid().nullable().optional(),
});

router.get('/', authenticate, (req: AuthRequest, res) => {
  const projectId = req.query.project_id as string;
  if (!projectId) {
    res.status(400).json({ error: 'project_id query parameter is required' });
    return;
  }
  const tasks = taskService.listTasks(projectId);
  res.json({ data: tasks });
});

router.get('/:id', authenticate, (req: AuthRequest, res, next) => {
  try {
    const task = taskService.getTask(req.params.id as string);
    res.json({ data: task });
  } catch (err) {
    next(err);
  }
});

router.post('/', authenticate, validate(createTaskSchema), (req: AuthRequest, res) => {
  const task = taskService.createTask(req.body);
  res.status(201).json({ data: task });
});

router.patch('/:id', authenticate, validate(updateTaskSchema), (req: AuthRequest, res, next) => {
  try {
    const task = taskService.updateTask(req.params.id as string, req.body);
    res.json({ data: task });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', authenticate, (req: AuthRequest, res, next) => {
  try {
    taskService.deleteTask(req.params.id as string);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

export default router;
