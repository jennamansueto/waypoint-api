import { getDb } from '../db/client';
import { Task } from '../types';
import { v4 as uuid } from 'uuid';
import { NotFoundError } from '../middleware/errorHandler';
import { publishEvent } from './eventPublisher';

export function listTasks(projectId: string): Task[] {
  const db = getDb();
  return db.prepare('SELECT * FROM tasks WHERE project_id = ? ORDER BY created_at DESC').all(projectId) as Task[];
}

export function getTask(id: string): Task {
  const db = getDb();
  const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id) as Task | undefined;
  if (!task) throw new NotFoundError('Task', id);
  return task;
}

export function createTask(data: {
  project_id: string;
  title: string;
  description?: string;
  priority?: string;
  assignee_id?: string;
}): Task {
  const db = getDb();
  const id = uuid();
  const now = new Date().toISOString();

  db.prepare(
    `INSERT INTO tasks (id, project_id, title, description, status, priority, assignee_id, created_at, updated_at)
     VALUES (?, ?, ?, ?, 'todo', ?, ?, ?, ?)`
  ).run(id, data.project_id, data.title, data.description || '', data.priority || 'medium', data.assignee_id || null, now, now);

  const task = getTask(id);

  publishEvent({
    event: 'task.created',
    timestamp: now,
    payload: { task },
  });

  return task;
}

export function updateTask(id: string, data: Partial<Pick<Task, 'title' | 'description' | 'status' | 'priority' | 'assignee_id'>>): Task {
  const task = getTask(id);
  const db = getDb();
  const now = new Date().toISOString();
  const previousAssignee = task.assignee_id;

  db.prepare(
    `UPDATE tasks SET title = ?, description = ?, status = ?, priority = ?, assignee_id = ?, updated_at = ? WHERE id = ?`
  ).run(
    data.title ?? task.title,
    data.description ?? task.description,
    data.status ?? task.status,
    data.priority ?? task.priority,
    data.assignee_id !== undefined ? data.assignee_id : task.assignee_id,
    now,
    id
  );

  const updated = getTask(id);

  if (data.assignee_id && data.assignee_id !== previousAssignee) {
    publishEvent({
      event: 'task.assigned',
      timestamp: now,
      payload: { task: updated, previous_assignee_id: previousAssignee },
    });
  }

  publishEvent({
    event: 'task.updated',
    timestamp: now,
    payload: { task: updated, changes: data },
  });

  return updated;
}

export function deleteTask(id: string): void {
  const db = getDb();
  getTask(id); // throws if not found
  db.prepare('DELETE FROM tasks WHERE id = ?').run(id);
}
