import { getDb } from '../db/client';
import { Comment } from '../types';
import { v4 as uuid } from 'uuid';
import { NotFoundError } from '../middleware/errorHandler';
import { publishEvent } from './eventPublisher';
import { getTask } from './taskService';

export function listComments(taskId: string, cursor?: string, limit: number = 20): { comments: Comment[]; next_cursor: string | null } {
  const db = getDb();

  let query = 'SELECT * FROM comments WHERE task_id = ?';
  const params: (string | number)[] = [taskId];

  if (cursor) {
    query += ' AND created_at < ?';
    params.push(cursor);
  }

  query += ' ORDER BY created_at DESC LIMIT ?';
  params.push(limit + 1);

  const rows = db.prepare(query).all(...params) as Comment[];
  const hasMore = rows.length > limit;
  const comments = hasMore ? rows.slice(0, limit) : rows;

  return {
    comments,
    next_cursor: hasMore ? comments[comments.length - 1].created_at : null,
  };
}

export function createComment(data: { task_id: string; author_id: string; body: string }): Comment {
  const db = getDb();
  const id = uuid();
  const now = new Date().toISOString();

  // Verify task exists
  const task = getTask(data.task_id);

  db.prepare(
    'INSERT INTO comments (id, task_id, author_id, body, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(id, data.task_id, data.author_id, data.body, now, now);

  const comment = db.prepare('SELECT * FROM comments WHERE id = ?').get(id) as Comment;

  publishEvent({
    event: 'comment.added',
    timestamp: now,
    payload: { comment, task },
  });

  return comment;
}

export function updateComment(id: string, authorId: string, body: string): Comment {
  const db = getDb();
  const comment = db.prepare('SELECT * FROM comments WHERE id = ?').get(id) as Comment | undefined;

  if (!comment) throw new NotFoundError('Comment', id);
  if (comment.author_id !== authorId) {
    throw new NotFoundError('Comment', id); // don't reveal existence to non-authors
  }

  const now = new Date().toISOString();
  db.prepare('UPDATE comments SET body = ?, updated_at = ? WHERE id = ?').run(body, now, id);

  return db.prepare('SELECT * FROM comments WHERE id = ?').get(id) as Comment;
}

export function getCommentCount(taskId: string): number {
  const db = getDb();
  const row = db.prepare('SELECT COUNT(*) as count FROM comments WHERE task_id = ?').get(taskId) as { count: number };
  return row.count;
}
