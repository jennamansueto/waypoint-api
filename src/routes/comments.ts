import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middleware/validate';
import { authenticate, AuthRequest } from '../middleware/auth';
import * as commentService from '../services/commentService';

const router = Router();

const createCommentSchema = z.object({
  body: z.string().min(1).max(10000),
});

router.get('/tasks/:taskId/comments', authenticate, (req: AuthRequest, res) => {
  const cursor = req.query.cursor as string | undefined;
  const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 20;
  const result = commentService.listComments(req.params.taskId as string, cursor, limit);
  res.json({ data: result.comments, next_cursor: result.next_cursor });
});

router.post('/tasks/:taskId/comments', authenticate, validate(createCommentSchema), (req: AuthRequest, res, next) => {
  try {
    const comment = commentService.createComment({
      task_id: req.params.taskId as string,
      author_id: req.userId!,
      body: req.body.body,
    });
    res.status(201).json({ data: comment });
  } catch (err) {
    next(err);
  }
});

router.patch('/comments/:id', authenticate, validate(createCommentSchema), (req: AuthRequest, res, next) => {
  try {
    const comment = commentService.updateComment(req.params.id as string, req.userId!, req.body.body);
    res.json({ data: comment });
  } catch (err) {
    next(err);
  }
});

router.get('/tasks/:taskId/comments/count', authenticate, (req: AuthRequest, res) => {
  const count = commentService.getCommentCount(req.params.taskId as string);
  res.json({ data: { count } });
});

export default router;
